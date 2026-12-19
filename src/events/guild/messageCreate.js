import { Events } from 'discord.js';
import { getGuild } from '../../database/db.js';
import { handleAutoMod } from '../../systems/automod.js';
import { handleHoneypot } from '../../systems/honeypot.js';
import { handleDmToTicket, handleTicketChannelMessage } from '../../systems/tickets.js';

export default {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (message.author.bot) return;

    // DM to ticket
    if (!message.guild) {
      await handleDmToTicket(message, client);
      return;
    }

    const settings = getGuild(message.guild.id);

    // Honeypot check
    if (settings.honeypot.enabled && settings.honeypot.channelId === message.channel.id) {
      await handleHoneypot(message, settings);
      return;
    }

    // Relay staff replies in DM-ticket channels
    await handleTicketChannelMessage(message, client).catch(() => {});

    // AutoMod
    if (settings.automod.enabled) {
      await handleAutoMod(message, settings);
    }
  },
};
