import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { getAll, getGuild } from '../database/db.js';
import { logger } from '../utils/logger.js';

async function updateGuildStats(client, guildId, settings) {
  const guild = client.guilds.cache.get(guildId);
  if (!guild) return;
  const cfg = settings.stats;
  if (!cfg?.enabled) return;

  // fetch members for accurate counts (needs GuildMembers intent)
  await guild.members.fetch().catch(() => {});
  const total = guild.memberCount;
  const bots = guild.members.cache.filter(m => m.user.bot).size;
  const humans = total - bots;

  const mapping = [
    ['members', cfg.channels.members, `👥 Members: ${total}`],
    ['humans', cfg.channels.humans, `🧑 Humans: ${humans}`],
    ['bots', cfg.channels.bots, `🤖 Bots: ${bots}`],
  ];

  for (const [, channelId, name] of mapping) {
    if (!channelId) continue;
    const ch = guild.channels.cache.get(channelId) || await guild.channels.fetch(channelId).catch(() => null);
    if (!ch) continue;
    if (ch.name === name) continue;
    await ch.setName(name, 'Server stats update').catch(() => {});
  }
}

export function startStatsUpdater(client) {
  const run = async () => {
    const all = getAll();
    for (const [guildId, settings] of Object.entries(all.guilds || {})) {
      if (!settings?.stats?.enabled) continue;
      await updateGuildStats(client, guildId, settings).catch((e) => logger.warn(`Stats update failed for ${guildId}: ${e.message}`));
    }
  };

  // Initial delay then interval
  setTimeout(run, 10_000);
  setInterval(run, 10 * 60 * 1000); // every 10 minutes (avoid rate limits)
}
