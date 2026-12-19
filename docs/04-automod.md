# 4. AutoMod

AutoMod watches messages in real time and can delete, timeout, kick, or ban offenders. It also contains the scam/word filter described in [Word lists & scam blockers](14-word-lists.md).

## Features

| Feature | Default | What it catches |
| --- | --- | --- |
| `antiSpam` | enabled, 5 messages / 5s → timeout | Rapid repeated messages |
| `antiCaps` | disabled, 80% caps over 10 chars → delete | SHOUTING |
| `antiInvites` | enabled → delete | `discord.gg/`, `discord.com/invite/`, `discordapp.com/invite/` |
| `antiLinks` | disabled → delete | Any `http://` or `https://` link |
| `mentionSpam` | enabled, >5 mentions → timeout | Mass pings |
| `wordFilter` | enabled, scam + hard lists → delete | Blocked words/scam patterns |

## Set up

### 1. Enable AutoMod and set a log channel

```text
/setup-automod toggle true
/setup-automod log #mod-logs
```

Every action is logged there with the user, channel, reason, and matched pattern.

### 2. Toggle a feature

```text
/setup-automod feature feature:antiCaps enabled:true
```

Valid `feature` values: `antiSpam`, `antiCaps`, `antiInvites`, `antiLinks`, `mentionSpam`, `wordFilter`.

### 3. Change the action

```text
/setup-automod action feature:antiSpam action:timeout
```

Valid actions: `delete`, `timeout` (5 minutes), `kick`, `ban`.

### 4. Toggle word-list tiers

```text
/setup-automod words list:soft enabled:true
```

Valid lists: `scamNuker`, `hard`, `medium`, `soft`. See [Word lists](14-word-lists.md) for what each contains.

### 5. Review everything

```text
/setup-automod view
```

## Who is ignored?

AutoMod skips:

- Bots
- Members with Administrator, Manage Guild, or Moderate Members
- Any channel ID listed in `automod.ignoredChannelIds`
- Any role ID listed in `automod.ignoredRoleIds`

To add ignored channels/roles, use `/setup-view` to see the current config and edit `data/db.json` directly (see [Configuration reference](18-configuration-reference.md)).

## Handling false positives

If a legitimate message is deleted:

1. Check the log for the exact matched pattern.
2. If it came from a word list, add an allowed word in `data/automod-words.json` — see [Word lists](14-word-lists.md#adding-an-allowed-word).
3. If the whole tier is too aggressive for your community, disable it:
   ```text
   /setup-automod words list:soft enabled:false
   ```

## Step-by-step example: anti-raid profile

```text
/setup-automod toggle true
/setup-automod log #mod-logs
/setup-automod feature feature:antiCaps enabled:true
/setup-automod action feature:antiCaps action:delete
/setup-automod action feature:antiSpam action:timeout
/setup-automod words list:hard enabled:true
/setup-automod words list:soft enabled:true
```

Restart is **not** required — changes take effect on the next message.

## Permissions

For `timeout` the bot needs **Moderate Members** and its role must be above the target. For `kick`/`ban` it needs Kick/Ban Members and hierarchy. Deletion needs **Manage Messages**.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| No actions happening | `automod.enabled` must be true; check ignored roles/channels |
| Timeout fails silently | Missing Moderate Members or hierarchy |
| Invites not blocked | Check `antiInvites.enabled`; allow-listed invites may be intentional |
| Log channel empty | Set `/setup-automod log` and give the bot Send Messages there |

## Related

- [Word lists & scam blockers](14-word-lists.md)
- [Honeypot](06-honeypot.md) for a proactive raider trap
- [AntiNuke](11-antinuke.md) for destructive staff/raider actions
