import fs from 'node:fs';
import path from 'node:path';
import { ChannelType } from 'discord.js';

const DIR = path.resolve('backups');

function ensureDir() {
  if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });
}

function serializeOverwrites(overwrites) {
  return overwrites.cache.map(o => ({
    id: o.id,
    type: o.type,
    allow: o.allow.bitfield.toString(),
    deny: o.deny.bitfield.toString(),
  }));
}

export async function createBackup(guild) {
  ensureDir();
  await guild.roles.fetch();
  await guild.channels.fetch();

  const roles = [...guild.roles.cache.values()]
    .filter(r => r.id !== guild.id) // skip @everyone
    .sort((a, b) => a.position - b.position)
    .map(r => ({
      id: r.id,
      name: r.name,
      color: r.color,
      hoist: r.hoist,
      permissions: r.permissions.bitfield.toString(),
      position: r.position,
      mentionable: r.mentionable,
      managed: r.managed,
    }));

  const channels = [...guild.channels.cache.values()]
    .sort((a, b) => a.position - b.position)
    .map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      parentId: c.parentId || null,
      position: c.position,
      topic: c.topic || null,
      nsfw: c.nsfw || false,
      rateLimitPerUser: c.rateLimitPerUser || 0,
      bitrate: c.bitrate || null,
      userLimit: c.userLimit || null,
      rtcRegion: c.rtcRegion || null,
      permissionOverwrites: serializeOverwrites(c.permissionOverwrites),
    }));

  const backup = {
    version: 1,
    id: `${guild.id}-${Date.now()}`,
    guildId: guild.id,
    guildName: guild.name,
    createdAt: new Date().toISOString(),
    roles,
    channels,
    guildSettings: {
      name: guild.name,
      verificationLevel: guild.verificationLevel,
      explicitContentFilter: guild.explicitContentFilter,
      afkTimeout: guild.afkTimeout,
      systemChannelId: guild.systemChannelId,
    },
  };

  const file = path.join(DIR, `${backup.id}.json`);
  fs.writeFileSync(file, JSON.stringify(backup, null, 2));
  return backup;
}

export function listBackups(guildId) {
  ensureDir();
  return fs.readdirSync(DIR)
    .filter(f => f.startsWith(`${guildId}-`) && f.endsWith('.json'))
    .map(f => {
      const raw = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
      return { id: raw.id, guildName: raw.guildName, createdAt: raw.createdAt, roles: raw.roles.length, channels: raw.channels.length, file: f };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function readBackup(guildId, backupId) {
  ensureDir();
  const file = path.join(DIR, `${backupId}.json`);
  if (!fs.existsSync(file)) return null;
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (raw.guildId !== guildId) return null;
  return raw;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export async function restoreBackup(guild, backupId, options = {}) {
  const backup = readBackup(guild.id, backupId);
  if (!backup) throw new Error('Backup not found for this guild.');

  const report = { rolesCreated: 0, rolesSkipped: 0, channelsCreated: 0, channelsSkipped: 0, failed: [] };

  // Restore roles (skip managed). Create missing by name.
  const roleIdMap = new Map(); // oldId -> newId
  const existingRoles = [...guild.roles.cache.values()];

  for (const r of backup.roles) {
    if (r.managed) { report.rolesSkipped++; continue; }
    const existing = existingRoles.find(er => er.name === r.name && !er.managed);
    if (existing) {
      roleIdMap.set(r.id, existing.id);
      report.rolesSkipped++;
      continue;
    }
    try {
      const created = await guild.roles.create({
        name: r.name,
        color: r.color,
        hoist: r.hoist,
        permissions: BigInt(r.permissions),
        mentionable: r.mentionable,
        reason: `Backup restore ${backup.id}`,
      });
      roleIdMap.set(r.id, created.id);
      report.rolesCreated++;
      await sleep(350);
    } catch (e) {
      report.failed.push(`role:${r.name}:${e.message}`);
    }
  }

  // Map @everyone
  roleIdMap.set(guild.id, guild.id);
  // Also map original guild id (everyone) from backup if present
  const backupEveryone = backup.roles.find(r => r.name === '@everyone');
  if (backupEveryone) roleIdMap.set(backupEveryone.id, guild.id);

  // Restore categories first, then others
  const categories = backup.channels.filter(c => c.type === ChannelType.GuildCategory);
  const others = backup.channels.filter(c => c.type !== ChannelType.GuildCategory);
  const channelIdMap = new Map();

  const makeOverwrites = (overwrites = []) => {
    const out = [];
    for (const o of overwrites) {
      const targetId = roleIdMap.get(o.id) || o.id; // could be a user overwrite
      // only include if target exists as role or looks like a user id we can't validate; skip missing roles
      if (!targetId) continue;
      out.push({ id: targetId, allow: BigInt(o.allow), deny: BigInt(o.deny), type: o.type });
    }
    return out;
  };

  for (const c of categories) {
    const existing = guild.channels.cache.find(ch => ch.name === c.name && ch.type === ChannelType.GuildCategory);
    if (existing) { channelIdMap.set(c.id, existing.id); report.channelsSkipped++; continue; }
    try {
      const created = await guild.channels.create({
        name: c.name,
        type: ChannelType.GuildCategory,
        position: c.position,
        permissionOverwrites: makeOverwrites(c.permissionOverwrites),
        reason: `Backup restore ${backup.id}`,
      });
      channelIdMap.set(c.id, created.id);
      report.channelsCreated++;
      await sleep(350);
    } catch (e) {
      report.failed.push(`category:${c.name}:${e.message}`);
    }
  }

  for (const c of others) {
    const existing = guild.channels.cache.find(ch => ch.name === c.name && ch.type === c.type && (ch.parentId || null) === (channelIdMap.get(c.parentId) || c.parentId || null));
    if (existing) { channelIdMap.set(c.id, existing.id); report.channelsSkipped++; continue; }
    try {
      const parent = c.parentId ? (channelIdMap.get(c.parentId) || c.parentId) : null;
      const payload = {
        name: c.name,
        type: c.type,
        parent: parent || undefined,
        topic: c.topic || undefined,
        nsfw: c.nsfw || false,
        rateLimitPerUser: c.rateLimitPerUser || 0,
        permissionOverwrites: makeOverwrites(c.permissionOverwrites),
        reason: `Backup restore ${backup.id}`,
      };
      if (c.type === ChannelType.GuildVoice || c.type === ChannelType.GuildStageVoice) {
        payload.bitrate = c.bitrate || undefined;
        payload.userLimit = c.userLimit || undefined;
      }
      const created = await guild.channels.create(payload);
      channelIdMap.set(c.id, created.id);
      report.channelsCreated++;
      await sleep(350);
    } catch (e) {
      report.failed.push(`channel:${c.name}:${e.message}`);
    }
  }

  return { backup, report };
}
