import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('resume').setDescription('Resume playback.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No queue', 'There is no active queue.')], flags: MessageFlags.Ephemeral });
    queue.node.setPaused(false);
    await interaction.reply({ embeds: [successEmbed('Resumed', 'Playback resumed.')] });
  },
};
