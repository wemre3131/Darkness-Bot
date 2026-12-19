import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { useMainPlayer } from 'discord-player';
import { infoEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song or add it to the queue.')
    .addStringOption(o => o.setName('query').setDescription('Song name or URL').setRequired(true)),
  async execute(interaction) {
    const voice = interaction.member?.voice?.channel;
    if (!voice) return interaction.reply({ embeds: [errorEmbed('No voice channel', 'Join a voice channel first.')], flags: MessageFlags.Ephemeral });

    const query = interaction.options.getString('query', true);
    await interaction.deferReply();

    const player = useMainPlayer();
    try {
      const { track } = await player.play(voice, query, {
        nodeOptions: {
          metadata: { channel: interaction.channel },
          volume: 80,
          leaveOnEmpty: true,
          leaveOnEmptyCooldown: 30000,
          leaveOnEnd: true,
          leaveOnEndCooldown: 30000,
          selfDeaf: true,
        },
        requestedBy: interaction.user,
      });

      await interaction.editReply({ embeds: [infoEmbed('🎵 Queued', `**[${track.title}](${track.url})**\nAuthor: ${track.author}\nDuration: ${track.duration}`)] });
    } catch (e) {
      await interaction.editReply({ embeds: [errorEmbed('Playback error', `Could not play that track.\n\`${e.message}\``)] });
    }
  },
};
