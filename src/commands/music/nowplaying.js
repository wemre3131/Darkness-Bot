import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { infoEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('Show the current track.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue?.isPlaying()) return interaction.reply({ embeds: [errorEmbed('Nothing playing', 'There is no music playing.')], flags: MessageFlags.Ephemeral });
    const t = queue.currentTrack;
    const progress = queue.node.createProgressBar() || '';
    await interaction.reply({ embeds: [infoEmbed('🎵 Now Playing', `**[${t.title}](${t.url})**\nAuthor: ${t.author}\nRequested by: ${t.requestedBy}\n\n${progress}`)] });
  },
};
