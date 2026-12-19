import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionFlagsBits,
  MessageFlags,
  AttachmentBuilder,
} from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { getGuild, updateGuild } from '../database/db.js';
import { infoEmbed, successEmbed, errorEmbed } from '../utils/embeds.js';

function ticketKey(guildId, userId) {
  return `${guildId}:${userId}`;
}

function findOpenTicket(guild, userId) {
  return guild.channels.cache.find(
    (c) => c.type === ChannelType.GuildText && c.topic?.includes(`TICKET_USER:${userId}`)
  );
}

export function buildTicketPanel() {
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket:create')
      .setLabel('Create Ticket')
      .setEmoji('🎫')
      .setStyle(ButtonStyle.Primary)
  );
  return row;
}

export function buildCloseRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:close').setLabel('Close Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('ticket:transcript').setLabel('Transcript').setEmoji('📝').setStyle(ButtonStyle.Secondary)
  );
}

export async function createTicketChannel(guild, user, settings, source = 'panel') {
  const existing = findOpenTicket(guild, user.id);
  if (existing) return { channel: existing, existed: true };

  const counter = (settings.tickets.counter || 0) + 1;
  updateGuild(guild.id, (g) => { g.tickets.counter = counter; });

  const name = `ticket-${String(counter).padStart(4, '0')}`;
  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
    { id: guild.members.me.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] },
  ];

  for (const roleId of settings.tickets.supportRoleIds || []) {
    overwrites.push({ id: roleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
  }

  const channel = await guild.channels.create({
    name,
    type: ChannelType.GuildText,
    parent: settings.tickets.categoryId || null,
    topic: `TICKET_USER:${user.id} | Opened by ${user.tag} via ${source}`,
    permissionOverwrites: overwrites,
    reason: `Ticket created for ${user.tag}`,
  });

  await channel.send({
    content: `<@${user.id}> ${ (settings.tickets.supportRoleIds || []).map(id => `<@&${id}>`).join(' ') }`,
    embeds: [infoEmbed('🎫 Ticket Opened', settings.tickets.welcomeMessage || 'Support will be with you shortly.').addFields(
      { name: 'User', value: `${user.tag} (${user.id})`, inline: true },
      { name: 'Source', value: source, inline: true },
    )],
    components: [buildCloseRow()],
  });

  return { channel, existed: false };
}

export async function generateTranscript(channel) {
  const messages = [];
  let lastId;
  while (true) {
    const batch = await channel.messages.fetch({ limit: 100, before: lastId }).catch(() => null);
    if (!batch || batch.size === 0) break;
    messages.push(...batch.values());
    lastId = batch.last().id;
    if (batch.size < 100) break;
    if (messages.length >= 1000) break;
  }
  messages.reverse();

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rows = messages.map(m => {
    const time = new Date(m.createdTimestamp).toISOString();
    const author = esc(m.author?.tag || 'Unknown');
    const content = esc(m.content || '');
    const attachments = [...m.attachments.values()].map(a => `<div class="att"><a href="${esc(a.url)}">${esc(a.name || a.url)}</a></div>`).join('');
    const embeds = m.embeds?.length ? `<div class="meta">[${m.embeds.length} embed(s)]</div>` : '';
    return `<div class="msg"><span class="time">${time}</span> <span class="author">${author}</span><div class="content">${content || '<em>(no text)</em>'}</div>${attachments}${embeds}</div>`;
  }).join('\n');

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Transcript - ${esc(channel.name)}</title>
<style>
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#111318;color:#e6e6e6;margin:0;padding:24px}
.header{margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid #333}
.msg{padding:10px 0;border-bottom:1px solid #222}
.time{color:#888;font-size:12px;margin-right:8px}
.author{color:#7ab4ff;font-weight:600}
.content{margin-top:4px;white-space:pre-wrap;word-wrap:break-word}
.att a{color:#8fd18f}
.meta{color:#aaa;font-size:12px;margin-top:4px}
</style></head>
<body>
<div class="header"><h2>Transcript: #${esc(channel.name)}</h2><p>Channel ID: ${esc(channel.id)}</p><p>Generated: ${new Date().toISOString()}</p><p>Messages: ${messages.length}</p></div>
${rows || '<p>No messages.</p>'}
</body></html>`;

  const dir = path.resolve('transcripts');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const fileName = `${channel.name}-${Date.now()}.html`;
  const filePath = path.join(dir, fileName);
  fs.writeFileSync(filePath, html, 'utf8');
  return { filePath, fileName, count: messages.length };
}

export async function closeTicket(channel, closer, client) {
  const guild = channel.guild;
  const settings = getGuild(guild.id);
  const match = channel.topic?.match(/TICKET_USER:(\d+)/);
  const userId = match?.[1];

  const transcript = await generateTranscript(channel);
  const attachment = new AttachmentBuilder(transcript.filePath, { name: transcript.fileName });

  const logChannelId = settings.tickets.transcriptChannelId || settings.tickets.logChannelId || settings.logging?.channelId;
  if (logChannelId) {
    const logCh = guild.channels.cache.get(logChannelId) || await guild.channels.fetch(logChannelId).catch(() => null);
    if (logCh?.isTextBased()) {
      await logCh.send({
        embeds: [infoEmbed('🎫 Ticket Closed', `Channel: #${channel.name}\nUser: ${userId ? `<@${userId}> (\`${userId}\`)` : 'Unknown'}\nClosed by: ${closer}\nMessages: ${transcript.count}`)],
        files: [attachment],
      }).catch(() => {});
    }
  }

  // DM transcript to user if possible
  if (userId) {
    const user = await client.users.fetch(userId).catch(() => null);
    if (user) {
      await user.send({
        embeds: [infoEmbed('Your ticket was closed', `Server: **${guild.name}**\nChannel: #${channel.name}\nClosed by: ${closer.tag}`)],
        files: [new AttachmentBuilder(transcript.filePath, { name: transcript.fileName })],
      }).catch(() => {});
    }
  }

  // Clean up dm mapping
  if (userId) {
    updateGuild(guild.id, (g) => {
      g.tickets.dmTickets = g.tickets.dmTickets || {};
      delete g.tickets.dmTickets[userId];
    });
  }

  await channel.send({ embeds: [infoEmbed('Closing ticket', 'This ticket will be closed in 5 seconds...')] }).catch(() => {});
  setTimeout(() => channel.delete('Ticket closed').catch(() => {}), 5000);
}

export async function handleTicketInteraction(interaction, client) {
  const settings = getGuild(interaction.guild.id);

  if (interaction.customId === 'ticket:create') {
    if (!settings.tickets.enabled) {
      return interaction.reply({ embeds: [errorEmbed('Tickets disabled', 'Ticket system is not enabled on this server.')], flags: MessageFlags.Ephemeral });
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const { channel, existed } = await createTicketChannel(interaction.guild, interaction.user, settings, 'panel');
    return interaction.editReply({ embeds: [successEmbed(existed ? 'Ticket already exists' : 'Ticket created', `${channel}`)] });
  }

  if (interaction.customId === 'ticket:close') {
    if (!interaction.channel?.topic?.includes('TICKET_USER:')) {
      return interaction.reply({ embeds: [errorEmbed('Not a ticket', 'This button can only be used in a ticket channel.')], flags: MessageFlags.Ephemeral });
    }
    // permission check
    const member = interaction.member;
    const isSupport = (settings.tickets.supportRoleIds || []).some(id => member.roles.cache.has(id));
    const isStaff = member.permissions.has(PermissionFlagsBits.ManageChannels);
    if (!isSupport && !isStaff) {
      return interaction.reply({ embeds: [errorEmbed('No permission', 'Only support staff can close tickets.')], flags: MessageFlags.Ephemeral });
    }
    await interaction.reply({ embeds: [successEmbed('Closing', 'Generating transcript and closing ticket...')] });
    await closeTicket(interaction.channel, interaction.user, client);
    return;
  }

  if (interaction.customId === 'ticket:transcript') {
    if (!interaction.channel?.topic?.includes('TICKET_USER:')) {
      return interaction.reply({ embeds: [errorEmbed('Not a ticket', 'This button can only be used in a ticket channel.')], flags: MessageFlags.Ephemeral });
    }
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const transcript = await generateTranscript(interaction.channel);
    return interaction.editReply({
      embeds: [successEmbed('Transcript generated', `Messages: ${transcript.count}`)],
      files: [new AttachmentBuilder(transcript.filePath, { name: transcript.fileName })],
    });
  }
}

// DM to Ticket
export async function handleDmToTicket(message, client) {
  // Find which guild has dm-to-ticket enabled and shares this user
  const allGuilds = [...client.guilds.cache.values()];
  const candidates = [];
  for (const guild of allGuilds) {
    const settings = getGuild(guild.id);
    if (!settings.tickets.enabled || !settings.tickets.dmToTicket) continue;
    const member = await guild.members.fetch(message.author.id).catch(() => null);
    if (member) candidates.push({ guild, settings });
  }

  if (candidates.length === 0) return; // silently ignore DMs if not configured
  const { guild, settings } = candidates[0]; // simple: first match

  let channel = findOpenTicket(guild, message.author.id);
  if (!channel) {
    const created = await createTicketChannel(guild, message.author, settings, 'dm');
    channel = created.channel;
    updateGuild(guild.id, (g) => {
      g.tickets.dmTickets = g.tickets.dmTickets || {};
      g.tickets.dmTickets[message.author.id] = { channelId: channel.id, guildId: guild.id };
    });
    await message.author.send({ embeds: [successEmbed('Ticket created', `Your message was received by **${guild.name}**. A ticket was opened: #${channel.name}. Staff replies here will be relayed to you.`)] }).catch(() => {});
  }

  const files = [...message.attachments.values()].map(a => ({ attachment: a.url, name: a.name }));
  await channel.send({
    embeds: [infoEmbed(`📩 DM from ${message.author.tag}`, message.content || '*No text content*')],
    files,
  }).catch(() => {});

  await message.react('✅').catch(() => {});
}

// Relay staff replies in DM-ticket channels back to the user
export async function handleTicketChannelMessage(message, client) {
  if (!message.guild || message.author.bot) return;
  if (!message.channel.topic?.includes('TICKET_USER:')) return;
  const match = message.channel.topic.match(/TICKET_USER:(\d+)/);
  if (!match) return;
  const userId = match[1];

  // Only relay if this is a DM-ticket (has mapping) - we detect by checking mapping
  const settings = getGuild(message.guild.id);
  const map = settings.tickets.dmTickets || {};
  if (!map[userId] || map[userId].channelId !== message.channel.id) return;

  // Don't relay commands/buttons text; just relay normal messages
  if (message.content?.startsWith('!')) return;

  const user = await client.users.fetch(userId).catch(() => null);
  if (!user) return;
  const files = [...message.attachments.values()].map(a => ({ attachment: a.url, name: a.name }));
  await user.send({
    embeds: [infoEmbed(`💬 Reply from ${message.guild.name} staff`, message.content || '*No text content*').setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL() })],
    files,
  }).catch(() => {});
}
