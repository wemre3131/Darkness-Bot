# 16. Utility commands

Small helpers available to everyone in the server.

## `/help`

Lists all registered commands grouped by category (moderation, music, setup, tickets, utility). Useful for discovering what the bot can do.

```text
/help
```

## `/ping`

Measures API roundtrip and WebSocket heartbeat.

```text
/ping
```

Output example: `Roundtrip: 142ms | WebSocket: 38ms`. Values consistently above 1000 ms may indicate network or gateway issues.

## `/botinfo`

Shows bot statistics:

- Server count
- Total users across servers
- Process uptime
- Node.js and discord.js versions

## `/serverinfo`

Shows server details: ID, owner, creation date, member count, human/bot split, channel counts, role count, and boost tier.

```text
/serverinfo
```

## `/userinfo user:<optional user>`

Shows a user's ID, bot status, account creation date, server join date, and up to 20 roles. Defaults to yourself when no user is given.

```text
/userinfo user:@Member
```

## `/avatar user:<optional user>`

Posts the user's avatar at 1024px with a link to the original image.

```text
/avatar user:@Member
```

## Permissions

All utility commands are public. There are no permission requirements, but they only work in guilds where the bot is installed (except DMs, which are used for [DM-to-ticket](10-tickets.md)).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `/help` shows fewer commands | Commands registered with `GUILD_ID` only appear in that server until you remove it |
| `/serverinfo` missing member counts | Enable Server Members Intent |
| `/userinfo` shows no roles | User is not in the server, or roles are hidden by permissions |

## Related

- [Getting started](01-getting-started.md)
- [Moderation](13-moderation.md)
