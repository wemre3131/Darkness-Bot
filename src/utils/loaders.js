import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from './logger.js';

export async function loadCommands(client) {
  const base = path.resolve('src/commands');
  const folders = fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory());
  for (const folder of folders) {
    const dir = path.join(base, folder.name);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const full = path.join(dir, file);
      const mod = await import(pathToFileURL(full).href);
      const command = mod.default;
      if (!command?.data?.name || !command?.execute) {
        logger.warn(`Skipping invalid command file: ${full}`);
        continue;
      }
      command.category = folder.name;
      client.commands.set(command.data.name, command);
    }
  }
  logger.success(`Loaded ${client.commands.size} commands.`);
}

export async function loadEvents(client) {
  const base = path.resolve('src/events');
  const folders = fs.readdirSync(base, { withFileTypes: true }).filter(d => d.isDirectory());
  for (const folder of folders) {
    const dir = path.join(base, folder.name);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
    for (const file of files) {
      const full = path.join(dir, file);
      const mod = await import(pathToFileURL(full).href);
      const event = mod.default;
      if (!event?.name || !event?.execute) {
        logger.warn(`Skipping invalid event file: ${full}`);
        continue;
      }
      if (event.once) client.once(event.name, (...args) => event.execute(...args, client));
      else client.on(event.name, (...args) => event.execute(...args, client));
    }
  }
  logger.success('Events loaded.');
}
