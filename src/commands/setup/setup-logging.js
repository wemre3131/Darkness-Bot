import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-logging')
    .setDescription('Configure general server logging.')
    .addSubcommand(sc => sc.setName('channel').setDescription('Set the general log channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable logging').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('view').setDescription('View logging settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') return interaction.reply({ embeds: [infoEmbed('Logging Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).logging, null, 2)}\n\`\`\``)] });
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.logging.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Logging toggled', `General logging is **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'channel') {
      const ch = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.logging.channelId = ch.id; g.logging.enabled = true; });
      return interaction.reply({ embeds: [successEmbed('Log channel set', `General logs: ${ch}`)] });
    }
  },
};
