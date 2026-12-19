import { REST, Routes } from 'discord.js';
import { Player } from 'discord-player';
import { createClient } from './client.js';
import { config, assertConfig } from './config.js';
import { loadCommands, loadEvents } from './utils/loaders.js';
import { logger } from './utils/logger.js';
import { flushDb } from './database/db.js';
import { registerPlayerEvents } from './systems/musicEvents.js';

assertConfig();

const client = createClient();

// Music player
const player = new Player(client, {
  skipFFmpeg: false,
});
await player.extractors.loadDefault(); // YouTube, Spotify, SoundCloud, Apple Music, Vimeo, etc.
registerPlayerEvents(player);
client.player = player;

await loadCommands(client);
await loadEvents(client);

async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(config.token);
  const body = [...client.commands.values()].map(c => c.data.toJSON());
  if (config.guildId) {
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body });
    logger.success(`Registered ${body.length} guild commands to ${config.guildId}.`);
  } else {
    await rest.put(Routes.applicationCommands(config.clientId), { body });
    logger.success(`Registered ${body.length} global commands.`);
  }
}

process.on('unhandledRejection', (err) => logger.error('Unhandled rejection:', err));
process.on('uncaughtException', (err) => logger.error('Uncaught exception:', err));
process.on('SIGINT', () => { flushDb(); process.exit(0); });
process.on('SIGTERM', () => { flushDb(); process.exit(0); });

await registerCommands();
await client.login(config.token);
