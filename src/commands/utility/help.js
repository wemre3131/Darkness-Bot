import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('help').setDescription('Show available commands and features.'),
  async execute(interaction, client) {
    const byCat = new Map();
    for (const cmd of client.commands.values()) {
      const cat = cmd.category || 'other';
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(`\`/${cmd.data.name}\``);
    }

    const embed = infoEmbed('📖 Help', 'All-in-one Discord bot. Use `/setup view` to see your server configuration.')
      .addFields(
        [...byCat.entries()].map(([cat, cmds]) => ({
          name: cat.toUpperCase(),
          value: cmds.join(', ') || 'None',
          inline: false,
        }))
      );
    await interaction.reply({ embeds: [embed] });
  },
};
