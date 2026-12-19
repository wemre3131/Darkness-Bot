import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set playback volume.')
    .addIntegerOption(o => o.setName('percent').setDescription('Volume 1-150').setRequired(true).setMinValue(1).setMaxValue(150)),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No queue', 'There is no active queue.')], flags: MessageFlags.Ephemeral });
    const vol = interaction.options.getInteger('percent', true);
    queue.node.setVolume(vol);
    await interaction.reply({ embeds: [successEmbed('Volume set', `Volume set to **${vol}%**.`)] });
  },
};
