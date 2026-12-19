import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the queue.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue || queue.tracks.size < 2) return interaction.reply({ embeds: [errorEmbed('Not enough tracks', 'Need at least 2 tracks in queue to shuffle.')], flags: MessageFlags.Ephemeral });
    queue.tracks.shuffle();
    await interaction.reply({ embeds: [successEmbed('Shuffled', 'Queue shuffled.')] });
  },
};
