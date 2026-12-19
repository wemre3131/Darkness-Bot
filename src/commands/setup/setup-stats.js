import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-stats')
    .setDescription('Configure voice channel server statistics.')
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable server stats').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('channel').setDescription('Set a stat channel')
      .addStringOption(o => o.setName('type').setDescription('Stat type').setRequired(true).addChoices(
        { name: 'Members', value: 'members' }, { name: 'Humans', value: 'humans' }, { name: 'Bots', value: 'bots' }))
      .addChannelOption(o => o.setName('channel').setDescription('Voice channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('view').setDescription('View stats settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') return interaction.reply({ embeds: [infoEmbed('Server Stats', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).stats, null, 2)}\n\`\`\``)] });
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.stats.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Stats toggled', `Server stats are **${enabled ? 'enabled' : 'disabled'}**. Channels update every 10 minutes.`)] });
    }
    if (sub === 'channel') {
      const type = interaction.options.getString('type', true);
      const channel = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.stats.channels[type] = channel.id; });
      return interaction.reply({ embeds: [successEmbed('Stat channel set', `${type}: ${channel}`)] });
    }
  },
};
