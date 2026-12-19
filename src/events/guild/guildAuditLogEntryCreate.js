import { Events } from 'discord.js';
import { handleAntiNuke } from '../../systems/antinuke.js';

export default {
  name: Events.GuildAuditLogEntryCreate,
  async execute(entry, guild, client) {
    await handleAntiNuke(entry, guild, client).catch(() => {});
  },
};
