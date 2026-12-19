import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('ping').setDescription('Check bot latency.'),
  async execute(interaction) {
    const sent = await interaction.reply({ embeds: [infoEmbed('Pong!', 'Measuring...')], fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    await interaction.editReply({ embeds: [infoEmbed('Pong!', `Roundtrip: **${latency}ms**\nWebSocket: **${interaction.client.ws.ping}ms**`)] });
  },
};
