import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { infoEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('queue').setDescription('Show the music queue.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue?.isPlaying()) return interaction.reply({ embeds: [errorEmbed('Nothing playing', 'There is no music playing.')], flags: MessageFlags.Ephemeral });
    const current = queue.currentTrack;
    const upcoming = queue.tracks.toArray().slice(0, 10).map((t, i) => `**${i + 1}.** ${t.title} (${t.duration})`).join('\n') || 'No upcoming tracks.';
    await interaction.reply({ embeds: [infoEmbed('🎶 Queue', `**Now playing:** ${current?.title} (${current?.duration})\n\n**Up next:**\n${upcoming}`)] });
  },
};
