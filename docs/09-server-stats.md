# 9. Server Stats (voice channels)

Create voice channels whose names update automatically to show member counts.

## How it works

`startStatsUpdater(client)` runs 10 seconds after startup and then every 10 minutes. For each server with stats enabled it fetches members and renames the configured voice channels:

| Type | Example name |
| --- | --- |
| `members` | `👥 Members: 1,248` |
| `humans` | `🧑 Humans: 1,190` |
| `bots` | `🤖 Bots: 58` |

The updater skips a channel if its name is already correct, which avoids unnecessary API calls.

## Commands

Require **Manage Server**.

### Enable

```text
/setup-stats toggle true
```

### Assign channels

```text
/setup-stats channel type:members channel:👥 Members: 0
```

Repeat for `humans` and `bots`:

```text
/setup-stats channel type:humans channel:🧑 Humans: 0
/setup-stats channel type:bots channel:🤖 Bots: 0
```

`channel` must be a **voice** channel.

### View

```text
/setup-stats view
```

```json
{
  "enabled": true,
  "channels": {
    "members": "123456789012345678",
    "humans": "876543210987654321",
    "bots": "111222333444555666"
  }
}
```

## Step-by-step example

1. Create category `📊 SERVER INFO` with three empty voice channels.
2. Run the three `channel` commands above, selecting each voice channel.
3. Run `/setup-stats toggle true`.
4. Wait up to 10 minutes (or restart the bot for the initial 10-second update).
5. Verify the channel names changed.

## Permissions

The bot needs **Manage Channels** and **View Channel** for each stat channel.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Names never change | Check `enabled`, channel IDs, and Manage Channels permission |
| Counts are wrong | Bot needs Server Members Intent (enabled in Developer Portal) |
| "Missing Permissions" errors | Give Manage Channels, or move bot role above the category |
| Too many API calls | Avoid setting the update interval below 10 minutes; Discord rate-limits renames |

## Customising the labels

Edit `src/systems/stats.js` and change the strings in the `mapping` array:

```js
['members', cfg.channels.members, `👥 Members: ${total}`],
```

Restart the bot afterwards.

## Related

- [Getting started](01-getting-started.md) — privileged intents
- [Configuration reference](18-configuration-reference.md#stats)
