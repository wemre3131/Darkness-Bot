import { PermissionFlagsBits } from 'discord.js';
import { errorEmbed } from '../utils/embeds.js';
import { buildFilter, checkMessageContent } from '../utils/wordFilter.js';

const spamBuckets = new Map(); // key -> number[]
const filterCache = new Map(); // guildId -> { key, filter }

function getFilter(guildId, cfg) {
  const key = JSON.stringify(cfg);
  const cached = filterCache.get(guildId);
  if (cached && cached.key === key) return cached.filter;
  const filter = buildFilter(cfg);
  filterCache.set(guildId, { key, filter });
  return filter;
}

function isIgnored(message, settings) {
  const cfg = settings.automod;
  if (cfg.ignoredChannelIds?.includes(message.channel.id)) return true;
  const member = message.member;
  if (!member) return true;
  if (member.permissions.has(PermissionFlagsBits.Administrator) || member.permissions.has(PermissionFlagsBits.ManageGuild) || member.permissions.has(PermissionFlagsBits.ModerateMembers)) return true;
  if (member.roles?.cache?.some(r => cfg.ignoredRoleIds?.includes(r.id))) return true;
  return false;
}

async function logAction(message, settings, reason, detail) {
  const logChannelId = settings.automod.logChannelId || settings.logging?.channelId;
  if (!logChannelId) return;
  const ch = message.guild.channels.cache.get(logChannelId) || await message.guild.channels.fetch(logChannelId).catch(() => null);
  if (!ch?.isTextBased()) return;
  await ch.send({
    embeds: [errorEmbed('🛡️ AutoMod Action', `User: ${message.author} (\`${message.author.id}\`)\nChannel: <#${message.channel.id}>\nReason: **${reason}**\n${detail ? `Detail: ${detail}` : ''}`)]
  }).catch(() => {});
}

async function applyAction(message, action, reason) {
  const member = message.member;
  if (!member) return;
  try {
    if (action === 'delete') {
      await message.delete().catch(() => {});
    } else if (action === 'timeout') {
      await message.delete().catch(() => {});
      if (member.moderatable) await member.timeout(5 * 60 * 1000, reason).catch(() => {});
    } else if (action === 'kick') {
      await message.delete().catch(() => {});
      if (member.kickable) await member.kick(reason).catch(() => {});
    } else if (action === 'ban') {
      await message.delete().catch(() => {});
      if (member.bannable) await member.ban({ reason, deleteMessageSeconds: 3600 }).catch(() => {});
    }
  } catch {
    // ignore
  }
}

export async function handleAutoMod(message, settings) {
  const cfg = settings.automod;
  if (!cfg?.enabled) return;
  if (!message.guild || !message.member) return;
  if (isIgnored(message, settings)) return;

  const content = message.content || '';
  const lower = content.toLowerCase();

  // Anti-invites
  if (cfg.antiInvites?.enabled) {
    const invite = /(discord\.gg\/|discord\.com\/invite\/|discordapp\.com\/invite\/)/i.test(content);
    if (invite) {
      await applyAction(message, cfg.antiInvites.action || 'delete', 'AutoMod: Discord invite link');
      await logAction(message, settings, 'Discord invite link blocked');
      return;
    }
  }

  // Anti-links
  if (cfg.antiLinks?.enabled) {
    if (/https?:\/\//i.test(content)) {
      await applyAction(message, cfg.antiLinks.action || 'delete', 'AutoMod: Link blocked');
      await logAction(message, settings, 'Link blocked');
      return;
    }
  }

  // Mention spam
  if (cfg.mentionSpam?.enabled) {
    const mentions = (message.mentions.users?.size || 0) + (message.mentions.roles?.size || 0);
    if (mentions > (cfg.mentionSpam.maxMentions || 5)) {
      await applyAction(message, cfg.mentionSpam.action || 'timeout', 'AutoMod: Mention spam');
      await logAction(message, settings, `Mention spam (${mentions} mentions)`);
      return;
    }
  }

  // Anti-caps
  if (cfg.antiCaps?.enabled && content.length >= (cfg.antiCaps.minLength || 10)) {
    const letters = content.replace(/[^a-zA-Z]/g, '');
    if (letters.length >= 10) {
      const upper = letters.replace(/[^A-Z]/g, '').length;
      const ratio = upper / letters.length;
      if (ratio >= (cfg.antiCaps.threshold || 0.8)) {
        await applyAction(message, cfg.antiCaps.action || 'delete', 'AutoMod: Excessive caps');
        await logAction(message, settings, `Excessive caps (${Math.round(ratio * 100)}%)`);
        return;
      }
    }
  }

  // Anti-spam
  if (cfg.antiSpam?.enabled) {
    const key = `${message.guild.id}:${message.channel.id}:${message.author.id}`;
    const now = Date.now();
    const windowMs = (cfg.antiSpam.intervalSeconds || 5) * 1000;
    const max = cfg.antiSpam.maxMessages || 5;
    const arr = (spamBuckets.get(key) || []).filter(t => now - t < windowMs);
    arr.push(now);
    spamBuckets.set(key, arr);
    if (arr.length > max) {
      spamBuckets.set(key, []);
      await applyAction(message, cfg.antiSpam.action || 'timeout', 'AutoMod: Spam detected');
      await logAction(message, settings, `Spam detected (${arr.length} msgs/${cfg.antiSpam.intervalSeconds}s)`);
      return;
    }
  }

  // Word/scam filter
  if (cfg.wordFilter?.enabled) {
    const filter = getFilter(message.guild.id, {
      scamNuker: !!cfg.wordFilter.scamNuker,
      hard: !!cfg.wordFilter.hard,
      medium: !!cfg.wordFilter.medium,
      soft: !!cfg.wordFilter.soft,
    });
    const attachmentText = [...message.attachments.values()].map(a => a.url || '').join('\n');
    const scanText = [content, attachmentText, message.embeds?.map(e => [e.url, e.title, e.description].filter(Boolean).join(' ')).join('\n')].filter(Boolean).join('\n');
    const match = checkMessageContent(scanText, filter);
    if (match) {
      await applyAction(message, cfg.wordFilter.action || 'delete', 'AutoMod: Blocked word/scam pattern');
      await logAction(message, settings, 'Blocked word/scam pattern matched', `Pattern: \`${String(match.matched).slice(0, 120)}\``);
      return;
    }
  }
}
