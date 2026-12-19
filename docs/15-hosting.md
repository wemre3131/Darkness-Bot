# 15. Hosting & deployment

Darkness-Bot is a long-running Node process. Here are three ways to keep it online.

## Before you start

- Never commit `.env`, `config.json`, `data/db.json`, `backups/`, or `transcripts/` — they are git-ignored
- Keep `.env` readable only by your user: `chmod 600 .env`
- Use a dedicated low-privilege user, not root

## Option A — PM2 (simple VPS)

```bash
npm install -g pm2
pm2 start npm --name darkness-bot -- start
pm2 save
pm2 startup
```

Useful commands:

```bash
pm2 logs darkness-bot
pm2 restart darkness-bot
pm2 stop darkness-bot
pm2 monit
```

Update:

```bash
git pull
npm install
pm2 restart darkness-bot
```

## Option B — systemd service

Create `/etc/systemd/system/darkness-bot.service`:

```ini
[Unit]
Description=Darkness-Bot
After=network-online.target

[Service]
Type=simple
User=darkness
WorkingDirectory=/opt/Darkness-Bot
ExecStart=/usr/bin/node src/index.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

The bot reads `.env` from the working directory via `dotenv`, so make sure it is there.

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now darkness-bot
sudo journalctl -u darkness-bot -f
```

## Option C — Docker

A `Dockerfile` is included. It installs ffmpeg and production dependencies.

```bash
docker build -t darkness-bot .
docker run -d \
  --name darkness-bot \
  --restart unless-stopped \
  --env-file .env \
  -v "$PWD/data:/app/data" \
  -v "$PWD/backups:/app/backups" \
  -v "$PWD/transcripts:/app/transcripts" \
  darkness-bot
```

Mounting `data`, `backups`, and `transcripts` keeps settings, backups, and transcripts across container restarts.

Docker Compose example (`compose.yaml`):

```yaml
services:
  darkness-bot:
    build: .
    restart: unless-stopped
    env_file: .env
    volumes:
      - ./data:/app/data
      - ./backups:/app/backups
      - ./transcripts:/app/transcripts
```

Run with `docker compose up -d`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DISCORD_TOKEN` | ✅ | Bot token |
| `CLIENT_ID` | ✅ | Application ID for command registration |
| `GUILD_ID` | ❌ | Register commands to one server instantly |

## Backups of the bot itself

Back up these files:

- `.env`
- `config.json`
- `data/db.json`
- `data/automod-words.json` (your customised lists)
- `backups/`
- `transcripts/`

`node_modules` can always be regenerated with `npm ci`.

## Updating

```bash
git pull
npm ci
npm start   # or restart your process manager
```

Slash commands re-register automatically on startup.

## Resource notes

- Memory: ~150–300 MB idle, more with many guilds/music sessions
- Disk: transcripts and backups grow over time — prune periodically
- Network: outbound to Discord gateway + streaming providers; port forwarding not needed

## Related

- [Getting started](01-getting-started.md)
- [Troubleshooting](17-troubleshooting.md)
