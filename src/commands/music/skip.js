import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current track.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue?.isPlaying()) return interaction.reply({ embeds: [errorEmbed('Nothing playing', 'There is no music playing.')], flags: MessageFlags.Ephemeral });
    const current = queue.currentTrack;
    queue.node.skip();
    await interaction.reply({ embeds: [successEmbed('Skipped', `Skipped **${current?.title || 'current track'}**.`)] });
  },
};
