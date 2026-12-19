# Darkness-Bot Documentation

Step-by-step tutorials for installing, configuring, and using every feature of Darkness-Bot.

## Start here

1. [Getting started](01-getting-started.md) — create the bot, get a token, set intents, invite it, run it
2. [Hosting & deployment](15-hosting.md) — PM2, systemd, Docker, and environment variables

## Core features

| Tutorial | What you'll learn |
| --- | --- |
| [Welcome & Goodbye](02-welcome-goodbye.md) | Greeting messages, placeholders, separate goodbye channel |
| [AutoRole](03-autorole.md) | Assign roles to humans and bots on join |
| [AutoMod](04-automod.md) | Anti-spam, caps, invites, links, mentions, and actions |
| [Word lists & scam blockers](14-word-lists.md) | Edit blocked/allowed words, tiers, regex patterns, false-positive tuning |
| [Self-Roles](05-selfroles.md) | Button panels and select menus for member-assignable roles |
| [Honeypot](06-honeypot.md) | Hidden channel that catches raiders and bots |
| [Backups](07-backup.md) | Snapshot and restore roles, channels, and permissions |
| [Music](08-music.md) | Play, queue, skip, loop, volume, and now-playing messages |
| [Server Stats](09-server-stats.md) | Auto-updating member/human/bot voice channels |
| [Tickets & transcripts](10-tickets.md) | Ticket panel, close flow, HTML transcripts, DM-to-ticket |
| [AntiNuke](11-antinuke.md) | Detect mass destructive actions and punish the executor |
| [Logging](12-logging.md) | Central log channel used by multiple systems |

## Command reference

| Tutorial | Commands |
| --- | --- |
| [Moderation](13-moderation.md) | ban, kick, timeout, warn, purge, slowmode, lock, unlock |
| [Utility](16-utility.md) | help, ping, botinfo, serverinfo, userinfo, avatar |
| [Music commands](08-music.md#commands) | play, skip, pause, resume, stop, queue, nowplaying, volume, shuffle, loop |
| [Ticket commands](10-tickets.md#slash-commands) | ticket open, close, transcript |

## Helpful extras

- [Troubleshooting](17-troubleshooting.md) — common errors and fixes
- [Configuration reference](18-configuration-reference.md) — every setting in `data/db.json`
- [Contributing](19-contributing.md) — code style, adding commands, pull requests

> All settings are per-server and stored in `data/db.json`. Every setup command requires **Manage Server** unless noted otherwise.
