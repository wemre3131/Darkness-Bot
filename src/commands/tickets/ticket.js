import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, AttachmentBuilder } from 'discord.js';
import { getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';
import { createTicketChannel, closeTicket, generateTranscript } from '../../systems/tickets.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket commands.')
    .addSubcommand(sc => sc.setName('open').setDescription('Open a ticket').addStringOption(o => o.setName('subject').setDescription('What do you need help with?')))
    .addSubcommand(sc => sc.setName('close').setDescription('Close the current ticket'))
    .addSubcommand(sc => sc.setName('transcript').setDescription('Generate a transcript of this ticket'))
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),
  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    const settings = getGuild(interaction.guild.id);

    if (sub === 'open') {
      if (!settings.tickets.enabled) return interaction.reply({ embeds: [infoEmbed('Tickets disabled', 'The ticket system is not enabled on this server.')], flags: MessageFlags.Ephemeral });
      const subject = interaction.options.getString('subject') || 'General support';
      const { channel, existed } = await createTicketChannel(interaction.guild, interaction.user, settings, 'slash command');
      await channel.send({ embeds: [infoEmbed('Subject', subject)] }).catch(() => {});
      return interaction.reply({ embeds: [successEmbed(existed ? 'Ticket already open' : 'Ticket opened', `${channel}`)], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'close') {
      if (!interaction.channel.topic?.includes('TICKET_USER:')) return interaction.reply({ embeds: [infoEmbed('Not a ticket', 'This command must be used inside a ticket channel.')], flags: MessageFlags.Ephemeral });
      const member = interaction.member;
      const isSupport = (settings.tickets.supportRoleIds || []).some(id => member.roles.cache.has(id));
      const isStaff = member.permissions.has(PermissionFlagsBits.ManageChannels);
      const isOwner = interaction.channel.topic.includes(`TICKET_USER:${interaction.user.id}`);
      if (!isSupport && !isStaff && !isOwner) return interaction.reply({ embeds: [infoEmbed('No permission', 'Only support staff or the ticket owner can close this ticket.')], flags: MessageFlags.Ephemeral });
      await interaction.reply({ embeds: [successEmbed('Closing', 'Generating transcript...')] });
      await closeTicket(interaction.channel, interaction.user, client);
      return;
    }

    if (sub === 'transcript') {
      if (!interaction.channel.topic?.includes('TICKET_USER:')) return interaction.reply({ embeds: [infoEmbed('Not a ticket', 'Use this inside a ticket channel.')], flags: MessageFlags.Ephemeral });
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
      const t = await generateTranscript(interaction.channel);
      return interaction.editReply({ embeds: [successEmbed('Transcript', `Messages: ${t.count}`)], files: [new AttachmentBuilder(t.filePath, { name: t.fileName })] });
    }
  },
};
