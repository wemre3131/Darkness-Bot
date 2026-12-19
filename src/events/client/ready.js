import { Events, ActivityType } from 'discord.js';
import { logger } from '../../utils/logger.js';
import { startStatsUpdater } from '../../systems/stats.js';

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    logger.success(`Logged in as ${client.user.tag} (${client.user.id})`);
    client.user.setActivity('/help | Darkness-Bot', { type: ActivityType.Playing });
    startStatsUpdater(client);
  },
};
