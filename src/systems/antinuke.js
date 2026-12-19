import { AuditLogEvent, PermissionFlagsBits } from 'discord.js';
import { getGuild } from '../database/db.js';
import { errorEmbed } from '../utils/embeds.js';

const buckets = new Map(); // key -> timestamps[]

function key(guildId, executorId, action) {
  return `${guildId}:${executorId}:${action}`;
}

function pushAndCount(guildId, executorId, action, windowMs) {
  const k = key(guildId, executorId, action);
  const now = Date.now();
  const arr = (buckets.get(k) || []).filter(t => now - t < windowMs);
  arr.push(now);
  buckets.set(k, arr);
  return arr.length;
}

function actionFromEntry(entry) {
  switch (entry.action) {
    case AuditLogEvent.MemberBanAdd: return 'ban';
    case AuditLogEvent.MemberKick: return 'kick';
    case AuditLogEvent.ChannelDelete: return 'channelDelete';
    case AuditLogEvent.RoleDelete: return 'roleDelete';
    case AuditLogEvent.WebhookCreate: return 'webhookCreate';
    default: return null;
  }
}

async function punish(member, punishment, reason) {
  if (!member) return false;
  try {
    if (punishment === 'ban') {
      if (!member.bannable) return false;
      await member.ban({ reason });
      return true;
    }
    if (punishment === 'kick') {
      if (!member.kickable) return false;
      await member.kick(reason);
      return true;
    }
    if (punishment === 'stripRoles') {
      if (!member.manageable) return false;
      const roles = member.roles.cache.filter(r => r.id !== member.guild.id && !r.managed && r.editable);
      await member.roles.remove(roles, reason);
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function log(guild, settings, message) {
  const channelId = settings.antinuke.logChannelId || settings.logging?.channelId;
  if (!channelId) return;
  const ch = guild.channels.cache.get(channelId) || await guild.channels.fetch(channelId).catch(() => null);
  if (!ch?.isTextBased()) return;
  await ch.send({ embeds: [errorEmbed('🚨 AntiNuke', message)] }).catch(() => {});
}

export async function handleAntiNuke(entry, guild, client) {
  const settings = getGuild(guild.id);
  const cfg = settings.antinuke;
  if (!cfg?.enabled) return;

  const action = actionFromEntry(entry);
  if (!action) return;

  const executorId = entry.executorId || entry.executor?.id;
  if (!executorId) return;
  if (executorId === client.user.id) return;
  if (executorId === guild.ownerId) return;
  if (cfg.whitelistedUserIds?.includes(executorId)) return;

  const rule = cfg.actions?.[action];
  if (!rule) return;

  const count = pushAndCount(guild.id, executorId, action, (rule.windowSeconds || 10) * 1000);
  if (count < (rule.limit || 3)) return;

  // Threshold exceeded: punish executor
  const executor = await guild.members.fetch(executorId).catch(() => null);
  const reason = `AntiNuke: exceeded ${action} limit (${count}/${rule.limit} in ${rule.windowSeconds}s)`;
  const didPunish = await punish(executor, cfg.punishment || 'ban', reason);

  await log(
    guild,
    settings,
    `Executor: <@${executorId}> (\`${executorId}\`)\nAction: **${action}**\nCount: **${count}/${rule.limit}** in ${rule.windowSeconds}s\nPunishment: **${cfg.punishment}** (${didPunish ? 'applied' : 'failed / missing permissions'})\nReason: ${reason}`
  );

  // reset bucket after trigger
  buckets.delete(key(guild.id, executorId, action));
}
