import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';
import { buildTicketPanel } from '../../systems/tickets.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-tickets')
    .setDescription('Configure the ticket system.')
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable tickets').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('panel').setDescription('Send the ticket panel').addChannelOption(o => o.setName('channel').setDescription('Panel channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('category').setDescription('Set the ticket category').addChannelOption(o => o.setName('category').setDescription('Category').setRequired(true)))
    .addSubcommand(sc => sc.setName('support').setDescription('Add a support role').addRoleOption(o => o.setName('role').setDescription('Support role').setRequired(true)))
    .addSubcommand(sc => sc.setName('logs').setDescription('Set transcript/log channel')
      .addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true))
      .addBooleanOption(o => o.setName('transcript').setDescription('Use as transcript channel')))
    .addSubcommand(sc => sc.setName('dm').setDescription('Enable/disable DM-to-ticket').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('view').setDescription('View ticket settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') return interaction.reply({ embeds: [infoEmbed('Ticket Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).tickets, null, 2).slice(0, 4000)}\n\`\`\``)] });
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.tickets.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Tickets toggled', `Ticket system is **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'panel') {
      const channel = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.tickets.panelChannelId = channel.id; g.tickets.enabled = true; });
      const msg = await channel.send({
        embeds: [infoEmbed('🎫 Open a Ticket', 'Click the button below to open a support ticket.').setDescription('Click the button below to open a support ticket. A staff member will assist you shortly.')],
        components: [buildTicketPanel()],
      });
      return interaction.reply({ embeds: [successEmbed('Panel created', `Ticket panel sent to ${channel}: ${msg.url}`)] });
    }
    if (sub === 'category') {
      const cat = interaction.options.getChannel('category', true);
      updateGuild(interaction.guild.id, g => { g.tickets.categoryId = cat.id; });
      return interaction.reply({ embeds: [successEmbed('Category set', `Ticket category: ${cat.name}`)] });
    }
    if (sub === 'support') {
      const role = interaction.options.getRole('role', true);
      updateGuild(interaction.guild.id, g => {
        g.tickets.supportRoleIds = g.tickets.supportRoleIds || [];
        if (!g.tickets.supportRoleIds.includes(role.id)) g.tickets.supportRoleIds.push(role.id);
      });
      return interaction.reply({ embeds: [successEmbed('Support role added', `${role} can now see and close tickets.`)] });
    }
    if (sub === 'logs') {
      const channel = interaction.options.getChannel('channel', true);
      const transcript = interaction.options.getBoolean('transcript') || false;
      updateGuild(interaction.guild.id, g => {
        if (transcript) g.tickets.transcriptChannelId = channel.id;
        else g.tickets.logChannelId = channel.id;
      });
      return interaction.reply({ embeds: [successEmbed(transcript ? 'Transcript channel set' : 'Log channel set', `Channel: ${channel}`)] });
    }
    if (sub === 'dm') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.tickets.dmToTicket = enabled; });
      return interaction.reply({ embeds: [successEmbed('DM-to-ticket toggled', `DM-to-ticket is **${enabled ? 'enabled' : 'disabled'}**. Members of this server who DM the bot will have a ticket opened.`)] });
    }
  },
};
