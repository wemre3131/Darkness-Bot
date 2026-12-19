# Darkness-Bot

A public, self-hosted Discord bot that bundles the moderation and community features you usually have to install ten different bots for.

> **Self-hosted.** You need your own Discord application/bot token. No hosted instance is provided.

## 📚 Documentation

Full step-by-step tutorials for every feature live in **[`docs/`](docs/README.md)**. Start with [Getting started](docs/01-getting-started.md), then follow the links for each system you want to configure.

## Features

| Feature | Highlights |
| --- | --- |
| **Welcome & Goodbye** | Placeholder-rich messages (`{user}`, `{user.tag}`, `{server}`, `{memberCount}`), separate welcome/goodbye channels |
| **AutoMod** | Anti-spam, anti-caps, anti-invite, anti-link, mention spam, and a layered word/scam filter with allow-lists to reduce false positives |
| **AutoRole** | Assign roles to humans and/or bots on join |
| **Self-Roles** | Button panels and select menus; users toggle their own roles |
| **Honeypot** | Hidden channel that bans/kicks/timeouts anyone who finds and posts in it |
| **Backup System** | Snapshot roles/channels/permissions, list backups, and restore missing structure |
| **Music** | YouTube, Spotify, SoundCloud, Apple Music, Vimeo, ReverbNation, attachments — queue, skip, pause, volume, loop, shuffle, live "now playing" |
| **Server Stats** | Auto-renamed voice channels showing total members, humans, and bots |
| **Tickets** | Panel buttons, `/ticket` commands, per-ticket channels, HTML transcripts, DM-to-ticket support with staff reply relay |
| **AntiNuke** | Detects mass bans/kicks/channel deletions/role deletions/webhook spam via audit logs and punishes the executor |
| **Moderation** | ban, kick, timeout, untimeout, warn (with history), purge, slowmode, lock, unlock |
| **Utility** | help, ping, botinfo, serverinfo, userinfo, avatar |

## Requirements

- **Node.js 18.17+** (Node 20+ recommended)
- **ffmpeg** installed on the system and available in `PATH` (needed for music playback)
- A Discord bot application with its token

## Quick start

```bash
git clone <your-repo-url>
cd Darkness-Bot
npm install

cp .env.example .env
# edit .env: set DISCORD_TOKEN and CLIENT_ID

cp config.example.json config.json
# optional: set bot colour/footer and your owner user ID

npm start
```

Slash commands are registered automatically on startup. For faster iteration, set `GUILD_ID` in `.env` to register commands to a single server only.

### Invite the bot with the right permissions

Generate an invite URL with these scopes: `bot`, `applications.commands`, and these bot permissions:

- Manage Roles, Manage Channels, Manage Messages, Kick Members, Ban Members, Moderate Members
- View Channel, Send Messages, Read Message History, Add Reactions, Attach Files, Connect, Speak
- **View Audit Log** (required for AntiNuke)

Enable these **Privileged Gateway Intents** in the Discord Developer Portal:

- ✅ Server Members Intent
- ✅ Message Content Intent

## Configuration

Everything is configured per-server with slash commands:

| Area | Command |
| --- | --- |
| Welcome / goodbye | `/setup-welcome` |
| AutoRole | `/setup-autorole` |
| AutoMod | `/setup-automod` |
| Self-roles | `/setup-selfroles` |
| Honeypot | `/setup-honeypot` |
| Tickets | `/setup-tickets` |
| Server stats | `/setup-stats` |
| AntiNuke | `/setup-antinuke` |
| Backups | `/setup-backup` |
| Logging | `/setup-logging` |
| View everything | `/setup-view` |

Settings are stored in `data/db.json` (git-ignored).

### Word lists & scam blockers

All word lists from the brief live in [`data/automod-words.json`](data/automod-words.json):

- `scamNuker` — scam phrases plus allowed words
- `discordNsfwScamBlockers`, `robloxPhishing`, `steamPhishing`, `mrBeastCasinoBlocker` — regex blockers
- `hardCustomWords`, `mediumCustomWords`, `softCustomWords` — tiered lists with `blockedWords`, `allowedWords`, and `regexPatterns`

Toggle tiers per-server with `/setup-automod words` and `/setup-automod feature`.

**Before going public, customise the server-specific allow-list entries in `softCustomWords.allowedWords`:**

- Replace `820745488231301210` with **your server ID** so event links from your server are allowed.
- Replace every `ntts` occurrence with **your server's vanity URL** so your invite links work in chat.

The allow-list also protects legitimate words such as `ciggarette`, `Maine Coon`, `stardust`, and `tardigrade` from false positives. Wildcard patterns use word boundaries for spaced phrases (so the allowed `*n g*` does not accidentally allow "join **n g**irl"-style matches).

### DM to Ticket

`/setup-tickets dm true` enables it. Any member of that server who DMs the bot gets a ticket channel created in the configured guild; staff replies in that channel are relayed back to the user's DM. Staff can close with the button or `/ticket close` — an HTML transcript is posted to the transcript/log channel and DM'd to the user.

### Backups

`/setup-backup create` snapshots roles, channels, categories, and permission overwrites into `backups/*.json` (git-ignored). `/setup-backup restore <id>` creates anything that is missing. It does **not** rename or delete existing resources — restoration is additive and safe to run.

## Project layout

```
src/
  commands/        slash commands (moderation, music, tickets, setup, utility)
  events/          Discord client + guild event listeners
  systems/         automod, welcome, autorole, selfroles, honeypot, tickets,
                   stats, antinuke, backup, music events
  database/        JSON persistence layer
  utils/           embeds, permissions, loaders, word filter, logger
docs/                step-by-step tutorials for every feature
data/
  automod-words.json   editable word lists & regex blockers
  db.json              runtime settings (git-ignored)
backups/               backup snapshots (git-ignored)
transcripts/           generated HTML transcripts (git-ignored)
```

## Verification

```bash
npm install
node --check src/index.js
DISCORD_TOKEN=x CLIENT_ID=123 node --input-type=module -e "
import { Player } from 'discord-player';
import { createClient } from './src/client.js';
import { loadCommands, loadEvents } from './src/utils/loaders.js';
import { registerPlayerEvents } from './src/systems/musicEvents.js';
const c = createClient();
const p = new Player(c, { skipFFmpeg: true });
await p.extractors.loadDefault();
registerPlayerEvents(p);
await loadCommands(c);
await loadEvents(c);
console.log('OK', c.commands.size, p.extractors.size);
process.exit(0);
"
```

## License

[MIT](LICENSE) — do whatever you want, including running it on your own server. If you fork it, keep the attribution.
