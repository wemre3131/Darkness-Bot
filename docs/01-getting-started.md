# 1. Getting started

This tutorial takes you from zero to a running Darkness-Bot instance.

## What you need

- A Discord account (ideally a test server you own)
- Node.js **18.17+** (20 LTS recommended)
- **ffmpeg** installed and available in `PATH` (only needed for music)
- A code editor

Check your versions:

```bash
node --version
npm --version
ffmpeg -version
```

On Ubuntu/Debian: `sudo apt install ffmpeg`. On macOS: `brew install ffmpeg`. On Windows, download from [ffmpeg.org](https://ffmpeg.org/download.html) and add it to `PATH`.

## Step 1 — Get the code

```bash
git clone <your-repo-url> Darkness-Bot
cd Darkness-Bot
npm install
```

## Step 2 — Create the Discord application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Click **New Application** → name it `Darkness-Bot` → **Create**.
3. In the left sidebar open **Bot** → click **Reset Token** → copy the token.
   - Treat this token like a password. Never commit it to GitHub.
4. Still on the **Bot** page, enable these **Privileged Gateway Intents**:
   - ✅ **SERVER MEMBERS INTENT**
   - ✅ **MESSAGE CONTENT INTENT**
5. In **OAuth2 → URL Generator** select scopes:
   - `bot`
   - `applications.commands`
6. Under **Bot Permissions** select at minimum:
   - Manage Roles, Manage Channels, Manage Messages
   - Kick Members, Ban Members, Moderate Members
   - View Channel, Send Messages, Read Message History, Add Reactions, Attach Files
   - Connect, Speak, **Use Voice Activity**
   - **View Audit Log** (AntiNuke will not work without it)
7. Copy the generated URL, open it, and invite the bot to your test server.

## Step 3 — Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here

# Optional while testing: register commands to one server instantly
GUILD_ID=your_test_server_id_here
```

Find your **Application ID** on the **General Information** page of the Developer Portal. To get a server ID, enable Developer Mode in Discord settings, then right-click the server icon → **Copy Server ID**.

Optionally create `config.json` from the example to customise embed styling:

```bash
cp config.example.json config.json
```

```json
{
  "bot": {
    "color": "#5865F2",
    "footer": "Darkness-Bot",
    "owners": ["YOUR_USER_ID"]
  }
}
```

## Step 4 — Start the bot

```bash
npm start
```

Expected output:

```text
[INFO] Registered 37 guild commands to <your GUILD_ID>.
[OK] Loaded 37 commands.
[OK] Events loaded.
[OK] Logged in as Darkness-Bot#0000 (<bot id>)
```

Slash commands register automatically at startup. Global commands can take up to an hour to appear; using `GUILD_ID` makes them appear immediately.

## Step 5 — First verification

In your server, type `/` and look for `/help` and `/ping`.

```
/ping
```

You should get an embed with roundtrip and WebSocket latency. Then:

```
/setup-view
```

This shows the default per-server configuration. If it works, the bot has the right permissions.

## Recommended first configuration

Run these in order:

```text
/setup-welcome channel #general
/setup-welcome toggle true
/setup-autorole role @Member
/setup-autorole toggle true
/setup-logging channel #server-logs
/setup-logging toggle true
/setup-tickets toggle true
/setup-tickets panel #support
```

See the individual tutorials linked in the [documentation index](README.md) for each system.

## Useful npm scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start normally |
| `npm run dev` | Restart on file changes (Node 20+) |
| `npm run deploy` | Register slash commands without starting the bot |

## Next steps

- [Hosting & deployment](15-hosting.md) to keep the bot online
- [AutoMod](04-automod.md) and [word lists](14-word-lists.md) to protect the server
- [AntiNuke](11-antinuke.md) for raid protection
