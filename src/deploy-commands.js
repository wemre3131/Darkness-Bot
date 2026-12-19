import { REST, Routes } from 'discord.js';
import { createClient } from './client.js';
import { config, assertConfig } from './config.js';
import { loadCommands } from './utils/loaders.js';
import { logger } from './utils/logger.js';

assertConfig();
const client = createClient();
await loadCommands(client);

const rest = new REST({ version: '10' }).setToken(config.token);
const body = [...client.commands.values()].map(c => c.data.toJSON());

if (config.guildId) {
  await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body });
  logger.success(`Registered ${body.length} guild commands to ${config.guildId}.`);
} else {
  await rest.put(Routes.applicationCommands(config.clientId), { body });
  logger.success(`Registered ${body.length} global commands.`);
}
