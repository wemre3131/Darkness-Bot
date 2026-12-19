import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { getGuild } from '../../database/db.js';
import { infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-view')
    .setDescription('View the full server configuration.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const cfg = getGuild(interaction.guild.id);
    const json = JSON.stringify(cfg, null, 2).slice(0, 3900);
    await interaction.reply({ embeds: [infoEmbed(`Configuration: ${interaction.guild.name}`, `\`\`\`json\n${json}\n\`\`\``)] });
  },
};
