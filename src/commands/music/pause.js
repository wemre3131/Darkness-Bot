import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('pause').setDescription('Pause playback.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue?.isPlaying()) return interaction.reply({ embeds: [errorEmbed('Nothing playing', 'There is no music playing.')], flags: MessageFlags.Ephemeral });
    queue.node.setPaused(true);
    await interaction.reply({ embeds: [successEmbed('Paused', 'Playback paused.')] });
  },
};
