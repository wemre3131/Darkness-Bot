import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = path.resolve('data/db.json');

const defaultGuild = () => ({
  welcome: { enabled: false, channelId: null, message: 'Welcome {user} to **{server}**! You are member #{memberCount}.', goodbyeEnabled: false, goodbyeChannelId: null, goodbyeMessage: '{user.tag} left the server. We now have {memberCount} members.' },
  autorole: { enabled: false, roleIds: [], botRoleIds: [] },
  automod: {
    enabled: false,
    logChannelId: null,
    ignoredChannelIds: [],
    ignoredRoleIds: [],
    antiSpam: { enabled: true, maxMessages: 5, intervalSeconds: 5, action: 'timeout' },
    antiCaps: { enabled: false, threshold: 0.8, minLength: 10, action: 'delete' },
    antiInvites: { enabled: true, action: 'delete' },
    antiLinks: { enabled: false, action: 'delete' },
    mentionSpam: { enabled: true, maxMentions: 5, action: 'timeout' },
    wordFilter: { enabled: true, hard: true, medium: false, soft: false, scamNuker: true, action: 'delete' },
  },
  selfRoles: { panels: [] }, // { messageId, channelId, mode, roles: [{roleId,label,emoji,style}] }
  honeypot: { enabled: false, channelId: null, action: 'ban', logChannelId: null },
  tickets: {
    enabled: false,
    panelChannelId: null,
    categoryId: null,
    supportRoleIds: [],
    logChannelId: null,
    transcriptChannelId: null,
    dmToTicket: false,
    welcomeMessage: 'Thanks for opening a ticket! A staff member will be with you shortly.',
    counter: 0
  },
  stats: { enabled: false, channels: { members: null, humans: null, bots: null } },
  antinuke: {
    enabled: false,
    logChannelId: null,
    whitelistedUserIds: [],
    actions: {
      ban: { limit: 3, windowSeconds: 10 },
      kick: { limit: 3, windowSeconds: 10 },
      channelDelete: { limit: 2, windowSeconds: 10 },
      roleDelete: { limit: 2, windowSeconds: 10 },
      webhookCreate: { limit: 2, windowSeconds: 10 }
    },
    punishment: 'ban' // ban | kick | stripRoles
  },
  logging: { enabled: false, channelId: null },
  music: { djRoleId: null, volume: 80 },
});

function ensureFile() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify({ guilds: {} }, null, 2));
}

function load() {
  ensureFile();
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { guilds: {} };
  }
}

let state = load();
let saveTimer = null;

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2));
  }, 250);
}

export function getGuild(guildId) {
  if (!state.guilds[guildId]) {
    state.guilds[guildId] = defaultGuild();
    scheduleSave();
  } else {
    // shallow-merge defaults for new fields
    state.guilds[guildId] = deepMerge(defaultGuild(), state.guilds[guildId]);
  }
  return state.guilds[guildId];
}

export function setGuild(guildId, data) {
  state.guilds[guildId] = data;
  scheduleSave();
  return data;
}

export function updateGuild(guildId, mutator) {
  const g = getGuild(guildId);
  mutator(g);
  scheduleSave();
  return g;
}

export function getAll() {
  return state;
}

function deepMerge(defaults, existing) {
  const out = Array.isArray(defaults) ? [...defaults] : { ...defaults };
  for (const [k, v] of Object.entries(existing || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && defaults[k] && typeof defaults[k] === 'object' && !Array.isArray(defaults[k])) {
      out[k] = deepMerge(defaults[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function flushDb() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  ensureFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2));
}
