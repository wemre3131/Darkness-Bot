# 17. Troubleshooting

Solutions to common Darkness-Bot problems.

## Bot does not start

| Error | Cause | Fix |
| --- | --- | --- |
| `Missing required environment variables: DISCORD_TOKEN, CLIENT_ID` | Empty `.env` | Copy `.env.example` to `.env` and fill both values |
| `TokenInvalid` / `An invalid token was provided` | Wrong or reset token | Reset the token in the Developer Portal and update `.env` |
| `Could not load youtube library` | Missing YouTube provider | `npm install @distube/ytdl-core` (already included) |
| `ENOENT: automod-words.json` | Wrong working directory | Run `npm start` from the project root |
| `EADDRINUSE` / port issues | Another process | This bot makes outbound connections only — check for a stale process manager |

## Slash commands missing

1. Confirm startup logs show `Registered 37 commands`.
2. If `GUILD_ID` is set, commands only exist in that server. Remove it for global commands.
3. Global commands can take up to an hour to propagate.
4. Run `npm run deploy` to re-register without starting the bot.
5. Make sure the OAuth invite used `applications.commands` scope.

## "Application did not respond"

The command threw before replying. Check console logs for `Interaction error:`. Common causes:

- Missing channel for a log/embed send
- Missing permissions (e.g. Manage Roles on self-role add)
- Incorrect role/channel ID in settings

## Missing Discord intents

If member counts, join events, or message content do not work:

1. Developer Portal → **Bot** → enable **Server Members Intent** and **Message Content Intent**.
2. Restart the bot.

## Permission problems

Use this quick checklist:

| Feature | Permission |
| --- | --- |
| AutoMod deletion | Manage Messages |
| AutoMod timeout | Moderate Members + hierarchy |
| AutoRole / Self-Roles | Manage Roles + bot role above target |
| Honeypot ban/kick | Ban/Kick Members + hierarchy |
| AntiNuke | View Audit Log + Ban/Kick/Manage Roles |
| Tickets | Manage Channels, Attach Files |
| Server Stats | Manage Channels |
| Music | Connect, Speak, Use Voice Activity |
| All embeds | Send Messages, Read Message History |

**Hierarchy rule:** a bot can only act on members whose highest role is below its own highest role. Drag `Darkness-Bot` up in **Server Settings → Roles**.

## AutoMod false positives

1. Find the matched pattern in the log embed.
2. Add a narrow allow word in `data/automod-words.json`.
3. Or disable that tier: `/setup-automod words list:soft enabled:false`.

See [Word lists](14-word-lists.md).

## Music problems

| Symptom | Fix |
| --- | --- |
| Bot joins but silent | Install ffmpeg, check Speak / Use Voice Activity |
| YouTube link fails | Update `@distube/ytdl-core`: `npm update @distube/ytdl-core` |
| Spotify private playlist fails | Use public playlists; credentials not configured |
| `createProgressBar` error | Update `discord-player` |

## Database issues

`data/db.json` is the settings store. To reset a server:

1. Stop the bot.
2. Edit `data/db.json` and remove the guild's entry under `guilds`.
3. Start the bot — defaults are recreated.

Corrupt JSON? Restore from a backup copy; the bot falls back to an empty state if parsing fails, but settings will be lost.

## Logs and diagnostics

- Console output is timestamped with level tags (`INFO`, `WARN`, `ERROR`, `OK`)
- With PM2: `pm2 logs darkness-bot`
- With systemd: `journalctl -u darkness-bot -f`
- With Docker: `docker logs -f darkness-bot`

## Still stuck?

Open a GitHub issue with:

1. Node.js and discord.js versions (`node --version`, `npm ls discord.js`)
2. Full console error output (redact your token!)
3. Steps to reproduce
4. Relevant settings from `/setup-view` (redact channel/role IDs if private)

## Related

- [Getting started](01-getting-started.md)
- [Configuration reference](18-configuration-reference.md)
