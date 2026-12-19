import { SlashCommandBuilder, version as djsVersion } from 'discord.js';
import { infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('Show bot information.'),
  async execute(interaction, client) {
    const uptime = Math.floor(process.uptime());
    const embed = infoEmbed('Bot Info', 'Darkness-Bot')
      .addFields(
        { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: 'Users', value: `${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)}`, inline: true },
        { name: 'Uptime', value: `<t:${Math.floor(Date.now() / 1000) - uptime}:R>`, inline: true },
        { name: 'Node.js', value: process.version, inline: true },
        { name: 'discord.js', value: `v${djsVersion}`, inline: true },
      );
    await interaction.reply({ embeds: [embed] });
  },
};
