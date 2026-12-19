import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('stop').setDescription('Stop music and clear the queue.'),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('Nothing playing', 'There is no active queue.')], flags: MessageFlags.Ephemeral });
    queue.delete();
    await interaction.reply({ embeds: [successEmbed('Stopped', 'Music stopped and queue cleared.')] });
  },
};
