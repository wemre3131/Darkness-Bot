import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-honeypot')
    .setDescription('Configure the honeypot channel.')
    .addSubcommand(sc => sc.setName('set').setDescription('Set honeypot channel and action')
      .addChannelOption(o => o.setName('channel').setDescription('Honeypot channel').setRequired(true))
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices(
        { name: 'Ban', value: 'ban' }, { name: 'Kick', value: 'kick' }, { name: 'Timeout 24h', value: 'timeout' })))
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable honeypot').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('view').setDescription('View honeypot settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') return interaction.reply({ embeds: [infoEmbed('Honeypot Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).honeypot, null, 2)}\n\`\`\``)] });
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.honeypot.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Honeypot toggled', `Honeypot is **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'set') {
      const channel = interaction.options.getChannel('channel', true);
      const action = interaction.options.getString('action', true);
      updateGuild(interaction.guild.id, g => {
        g.honeypot.channelId = channel.id;
        g.honeypot.action = action;
        g.honeypot.enabled = true;
      });
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { ViewChannel: false, SendMessages: false }, { reason: 'Honeypot setup' }).catch(() => {});
      await channel.permissionOverwrites.edit(interaction.guild.members.me, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true }, { reason: 'Honeypot setup' }).catch(() => {});
      return interaction.reply({ embeds: [successEmbed('Honeypot configured', `Channel: ${channel}\nAction: **${action}**\n\nThe channel is hidden from @everyone. Bots/raiders who find it will be punished.`) ] });
    }
  },
};
