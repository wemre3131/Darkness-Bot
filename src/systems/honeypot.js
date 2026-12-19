import { PermissionFlagsBits } from 'discord.js';
import { errorEmbed, infoEmbed } from '../utils/embeds.js';

export async function handleHoneypot(message, settings) {
  const cfg = settings.honeypot;
  if (!cfg?.enabled) return;
  const member = message.member;
  if (!member) return;
  if (member.permissions.has(PermissionFlagsBits.Administrator) || member.permissions.has(PermissionFlagsBits.ManageGuild)) return;

  await message.delete().catch(() => {});

  const reason = 'Honeypot triggered: posted in honeypot channel (likely compromised/bot account).';
  const action = cfg.action || 'ban';

  try {
    if (action === 'ban') await member.ban({ reason, deleteMessageSeconds: 3600 });
    else if (action === 'kick') await member.kick(reason);
    else if (action === 'timeout') await member.timeout(24 * 60 * 60 * 1000, reason);
  } catch {
    // ignore
  }

  const logChannelId = cfg.logChannelId || settings.logging?.channelId;
  if (logChannelId) {
    const ch = message.guild.channels.cache.get(logChannelId) || await message.guild.channels.fetch(logChannelId).catch(() => null);
    if (ch?.isTextBased()) {
      await ch.send({
        embeds: [errorEmbed('🍯 Honeypot Triggered', `User: ${message.author} (\`${message.author.tag}\` / \`${message.author.id}\`)\nAction: **${action}**\nChannel: <#${message.channel.id}>\nContent: \`${(message.content || '[no text]').slice(0, 500)}\``)]
      }).catch(() => {});
    }
  }
}
