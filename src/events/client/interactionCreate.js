import { Events, MessageFlags } from 'discord.js';
import { logger } from '../../utils/logger.js';
import { errorEmbed } from '../../utils/embeds.js';
import { handleTicketInteraction } from '../../systems/tickets.js';
import { handleSelfRoleInteraction } from '../../systems/selfRoles.js';

export default {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    try {
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }

      if (interaction.isButton() || interaction.isStringSelectMenu() || interaction.isModalSubmit()) {
        const id = interaction.customId || '';
        if (id.startsWith('ticket:')) return handleTicketInteraction(interaction, client);
        if (id.startsWith('selfrole:')) return handleSelfRoleInteraction(interaction, client);
      }
    } catch (err) {
      logger.error(`Interaction error (${interaction.commandName || interaction.customId || 'unknown'}):`, err);
      const payload = { embeds: [errorEmbed('Error', 'Something went wrong while handling that interaction.')], flags: MessageFlags.Ephemeral };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  },
};
