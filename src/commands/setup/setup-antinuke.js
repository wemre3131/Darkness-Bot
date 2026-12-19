import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-antinuke')
    .setDescription('Configure AntiNuke protection.')
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable AntiNuke').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('log').setDescription('Set AntiNuke log channel').addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('punishment').setDescription('Set punishment')
      .addStringOption(o => o.setName('mode').setDescription('Punishment').setRequired(true).addChoices(
        { name: 'Ban', value: 'ban' }, { name: 'Kick', value: 'kick' }, { name: 'Strip roles', value: 'stripRoles' })))
    .addSubcommand(sc => sc.setName('whitelist').setDescription('Whitelist a user (immune to AntiNuke)')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(sc => sc.setName('rule').setDescription('Set a rule limit')
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices(
        { name: 'Ban', value: 'ban' }, { name: 'Kick', value: 'kick' }, { name: 'Channel delete', value: 'channelDelete' },
        { name: 'Role delete', value: 'roleDelete' }, { name: 'Webhook create', value: 'webhookCreate' }))
      .addIntegerOption(o => o.setName('limit').setDescription('Actions allowed before punishment').setRequired(true).setMinValue(1).setMaxValue(20))
      .addIntegerOption(o => o.setName('window').setDescription('Time window in seconds').setMinValue(1).setMaxValue(120)))
    .addSubcommand(sc => sc.setName('view').setDescription('View AntiNuke settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') return interaction.reply({ embeds: [infoEmbed('AntiNuke Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).antinuke, null, 2)}\n\`\`\``)] });
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.antinuke.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('AntiNuke toggled', `AntiNuke is **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'log') {
      const ch = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.antinuke.logChannelId = ch.id; });
      return interaction.reply({ embeds: [successEmbed('Log channel set', `AntiNuke logs: ${ch}`)] });
    }
    if (sub === 'punishment') {
      const mode = interaction.options.getString('mode', true);
      updateGuild(interaction.guild.id, g => { g.antinuke.punishment = mode; });
      return interaction.reply({ embeds: [successEmbed('Punishment set', `Punishment: **${mode}**.`)] });
    }
    if (sub === 'whitelist') {
      const user = interaction.options.getUser('user', true);
      updateGuild(interaction.guild.id, g => {
        g.antinuke.whitelistedUserIds = g.antinuke.whitelistedUserIds || [];
        if (!g.antinuke.whitelistedUserIds.includes(user.id)) g.antinuke.whitelistedUserIds.push(user.id);
      });
      return interaction.reply({ embeds: [successEmbed('User whitelisted', `${user.tag} is now immune to AntiNuke.`)] });
    }
    if (sub === 'rule') {
      const action = interaction.options.getString('action', true);
      const limit = interaction.options.getInteger('limit', true);
      const window = interaction.options.getInteger('window') || 10;
      updateGuild(interaction.guild.id, g => { g.antinuke.actions[action] = { limit, windowSeconds: window }; });
      return interaction.reply({ embeds: [successEmbed('Rule updated', `${action}: punish after **${limit}** actions in **${window}** seconds.`)] });
    }
  },
};
