import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-automod')
    .setDescription('Configure AutoMod.')
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable AutoMod').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('log').setDescription('Set the automod log channel').addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('feature').setDescription('Toggle a specific automod feature')
      .addStringOption(o => o.setName('feature').setDescription('Feature').setRequired(true).addChoices(
        { name: 'antiSpam', value: 'antiSpam' }, { name: 'antiCaps', value: 'antiCaps' },
        { name: 'antiInvites', value: 'antiInvites' }, { name: 'antiLinks', value: 'antiLinks' },
        { name: 'mentionSpam', value: 'mentionSpam' }, { name: 'wordFilter', value: 'wordFilter' }))
      .addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('words').setDescription('Toggle a word list')
      .addStringOption(o => o.setName('list').setDescription('Word list').setRequired(true).addChoices(
        { name: 'scamNuker', value: 'scamNuker' }, { name: 'hard', value: 'hard' },
        { name: 'medium', value: 'medium' }, { name: 'soft', value: 'soft' }))
      .addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('action').setDescription('Set action for a feature')
      .addStringOption(o => o.setName('feature').setDescription('Feature').setRequired(true).addChoices(
        { name: 'antiSpam', value: 'antiSpam' }, { name: 'antiCaps', value: 'antiCaps' },
        { name: 'antiInvites', value: 'antiInvites' }, { name: 'antiLinks', value: 'antiLinks' },
        { name: 'mentionSpam', value: 'mentionSpam' }, { name: 'wordFilter', value: 'wordFilter' }))
      .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices(
        { name: 'Delete', value: 'delete' }, { name: 'Timeout (5m)', value: 'timeout' },
        { name: 'Kick', value: 'kick' }, { name: 'Ban', value: 'ban' })))
    .addSubcommand(sc => sc.setName('view').setDescription('View automod settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') {
      return interaction.reply({ embeds: [infoEmbed('AutoMod Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).automod, null, 2).slice(0, 4000)}\n\`\`\``)] });
    }
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.automod.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('AutoMod toggled', `AutoMod is **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'log') {
      const ch = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.automod.logChannelId = ch.id; });
      return interaction.reply({ embeds: [successEmbed('Log channel set', `AutoMod logs: ${ch}`)] });
    }
    if (sub === 'feature') {
      const feature = interaction.options.getString('feature', true);
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { if (g.automod[feature]) g.automod[feature].enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Feature updated', `${feature} is now **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'words') {
      const list = interaction.options.getString('list', true);
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.automod.wordFilter[list] = enabled; });
      return interaction.reply({ embeds: [successEmbed('Word list updated', `${list} is now **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'action') {
      const feature = interaction.options.getString('feature', true);
      const action = interaction.options.getString('action', true);
      updateGuild(interaction.guild.id, g => { if (g.automod[feature]) g.automod[feature].action = action; });
      return interaction.reply({ embeds: [successEmbed('Action updated', `${feature} action set to **${action}**.`)] });
    }
  },
};
