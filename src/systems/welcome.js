import { infoEmbed } from '../utils/embeds.js';

function render(template, member) {
  return String(template || '')
    .replaceAll('{user}', `<@${member.id}>`)
    .replaceAll('{user.tag}', member.user?.tag || 'Unknown')
    .replaceAll('{user.name}', member.user?.username || member.user?.globalName || 'Unknown')
    .replaceAll('{server}', member.guild.name)
    .replaceAll('{memberCount}', String(member.guild.memberCount));
}

export async function handleWelcome(member, settings, type) {
  const cfg = settings.welcome;
  if (!cfg) return;

  if (type === 'welcome') {
    if (!cfg.enabled || !cfg.channelId) return;
    const channel = member.guild.channels.cache.get(cfg.channelId) || await member.guild.channels.fetch(cfg.channelId).catch(() => null);
    if (!channel?.isTextBased()) return;
    const msg = render(cfg.message, member);
    await channel.send({ embeds: [infoEmbed('Welcome!', msg)] }).catch(() => {});
  }

  if (type === 'goodbye') {
    if (!cfg.goodbyeEnabled || !cfg.goodbyeChannelId) return;
    const channel = member.guild.channels.cache.get(cfg.goodbyeChannelId) || await member.guild.channels.fetch(cfg.goodbyeChannelId).catch(() => null);
    if (!channel?.isTextBased()) return;
    const msg = render(cfg.goodbyeMessage, member);
    await channel.send({ embeds: [infoEmbed('Goodbye', msg)] }).catch(() => {});
  }
}
