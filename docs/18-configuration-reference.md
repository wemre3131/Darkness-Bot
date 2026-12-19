# 18. Configuration reference

Every setting in `data/db.json`, with defaults and meaning. Settings are per guild and created on first use. Most are edited with `/setup-*` commands; a few require direct file editing.

## Top-level structure

```json
{
  "guilds": {
    "<guildId>": {
      "welcome": {},
      "autorole": {},
      "automod": {},
      "selfRoles": {},
      "honeypot": {},
      "tickets": {},
      "stats": {},
      "antinuke": {},
      "logging": {},
      "music": {},
      "warnings": {}
    }
  }
}
```

## welcome

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-welcome toggle` |
| `channelId` | `null` | `/setup-welcome channel` |
| `message` | `Welcome {user} to **{server}**! ...` | `/setup-welcome message` |
| `goodbyeEnabled` | `false` | `/setup-welcome goodbye` |
| `goodbyeChannelId` | `null` | `/setup-welcome goodbye` |
| `goodbyeMessage` | `{user.tag} left the server...` | `/setup-welcome goodbye` |

## autorole

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-autorole toggle` |
| `roleIds` | `[]` | `/setup-autorole add` |
| `botRoleIds` | `[]` | `/setup-autorole add bots:true` |

## automod

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-automod toggle` |
| `logChannelId` | `null` | `/setup-automod log` |
| `ignoredChannelIds` | `[]` | direct edit |
| `ignoredRoleIds` | `[]` | direct edit |
| `antiSpam.enabled` | `true` | `/setup-automod feature` |
| `antiSpam.maxMessages` | `5` | direct edit |
| `antiSpam.intervalSeconds` | `5` | direct edit |
| `antiSpam.action` | `timeout` | `/setup-automod action` |
| `antiCaps.enabled` | `false` | `/setup-automod feature` |
| `antiCaps.threshold` | `0.8` | direct edit |
| `antiCaps.minLength` | `10` | direct edit |
| `antiInvites.enabled` | `true` | `/setup-automod feature` |
| `antiLinks.enabled` | `false` | `/setup-automod feature` |
| `mentionSpam.enabled` | `true` | `/setup-automod feature` |
| `mentionSpam.maxMentions` | `5` | direct edit |
| `wordFilter.enabled` | `true` | `/setup-automod feature` |
| `wordFilter.scamNuker` | `true` | `/setup-automod words` |
| `wordFilter.hard` | `true` | `/setup-automod words` |
| `wordFilter.medium` | `false` | `/setup-automod words` |
| `wordFilter.soft` | `false` | `/setup-automod words` |

## selfRoles

| Key | Default | Set with |
| --- | --- | --- |
| `panels` | `[]` | `/setup-selfroles create` |

Each panel entry: `{ messageId, channelId, mode, roles: [{ roleId, label }] }`.

## honeypot

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-honeypot toggle` |
| `channelId` | `null` | `/setup-honeypot set` |
| `action` | `ban` | `/setup-honeypot set` |
| `logChannelId` | `null` | direct edit (falls back to `logging.channelId`) |

## tickets

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-tickets toggle` |
| `panelChannelId` | `null` | `/setup-tickets panel` |
| `categoryId` | `null` | `/setup-tickets category` |
| `supportRoleIds` | `[]` | `/setup-tickets support` |
| `logChannelId` | `null` | `/setup-tickets logs transcript:false` |
| `transcriptChannelId` | `null` | `/setup-tickets logs transcript:true` |
| `dmToTicket` | `false` | `/setup-tickets dm` |
| `welcomeMessage` | `Thanks for opening a ticket! ...` | direct edit |
| `counter` | `0` | automatic |
| `dmTickets` | `{}` | automatic mapping of user → ticket channel |

## stats

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-stats toggle` |
| `channels.members` | `null` | `/setup-stats channel type:members` |
| `channels.humans` | `null` | `/setup-stats channel type:humans` |
| `channels.bots` | `null` | `/setup-stats channel type:bots` |

## antinuke

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-antinuke toggle` |
| `logChannelId` | `null` | `/setup-antinuke log` |
| `whitelistedUserIds` | `[]` | `/setup-antinuke whitelist` |
| `punishment` | `ban` | `/setup-antinuke punishment` |
| `actions.ban` | `{ limit: 3, windowSeconds: 10 }` | `/setup-antinuke rule` |
| `actions.kick` | `{ limit: 3, windowSeconds: 10 }` | `/setup-antinuke rule` |
| `actions.channelDelete` | `{ limit: 2, windowSeconds: 10 }` | `/setup-antinuke rule` |
| `actions.roleDelete` | `{ limit: 2, windowSeconds: 10 }` | `/setup-antinuke rule` |
| `actions.webhookCreate` | `{ limit: 2, windowSeconds: 10 }` | `/setup-antinuke rule` |

## logging

| Key | Default | Set with |
| --- | --- | --- |
| `enabled` | `false` | `/setup-logging toggle` |
| `channelId` | `null` | `/setup-logging channel` |

## music

| Key | Default | Set with |
| --- | --- | --- |
| `djRoleId` | `null` | direct edit (not enforced yet) |
| `volume` | `80` | direct edit (play command hardcodes 80) |

## warnings

Dynamic object keyed by user ID:

```json
"warnings": {
  "123456789012345678": [
    { "reason": "...", "by": "modUserId", "at": "2026-01-01T00:00:00.000Z" }
  ]
}
```

## Editing safely

1. Stop the bot before editing `data/db.json`.
2. Validate:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('data/db.json','utf8')); console.log('JSON OK')"
   ```
3. Restart. Missing keys are merged with defaults automatically on read.

## Related

- [Each feature tutorial](README.md)
