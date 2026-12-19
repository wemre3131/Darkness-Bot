import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

const configPath = path.resolve('config.json');
let fileConfig = {};
if (fs.existsSync(configPath)) {
  fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID || null,
  color: fileConfig?.bot?.color || '#5865F2',
  footer: fileConfig?.bot?.footer || 'Darkness-Bot',
  owners: fileConfig?.bot?.owners || [],
};

export function assertConfig() {
  const missing = [];
  if (!config.token) missing.push('DISCORD_TOKEN');
  if (!config.clientId) missing.push('CLIENT_ID');
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill it in.`);
  }
}
