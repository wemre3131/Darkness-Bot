# 6. Honeypot

A hidden channel that nobody should ever see. If a compromised account, bot, or raider finds it and posts, the bot punishes them immediately.

## How it works

1. You create a channel and hide it from `@everyone`.
2. You point the honeypot at it.
3. Any non-admin who messages in it gets:
   - their message deleted
   - `ban`, `kick`, or a 24-hour `timeout` (configurable)
   - an alert in the honeypot log channel (or general log channel)

Members with **Administrator** or **Manage Guild** are ignored, so staff can inspect the channel safely.

## Set up

### 1. Create the channel in Discord

Create `#honeypot` (or a tempting name like `#secret-staff`). Then run:

```text
/setup-honeypot set channel:#honeypot action:ban
```

This command automatically applies these overwrites:

- `@everyone` → **View Channel: deny**, **Send Messages: deny**
- Bot → View / Send / Read History: allow

So you do not need to set permissions manually.

### 2. Verify

```text
/setup-honeypot view
```

```json
{
  "enabled": true,
  "channelId": "123456789012345678",
  "action": "ban",
  "logChannelId": null
}
```

### 3. Set a log channel (optional)

The honeypot logs to `honeypot.logChannelId` if set, otherwise to `logging.channelId`. To configure the general log channel:

```text
/setup-logging channel #server-logs
```

## Actions

| Action | Effect |
| --- | --- |
| `ban` | Bans and deletes 1 hour of messages (default) |
| `kick` | Kicks the member |
| `timeout` | 24-hour timeout |

## Testing safely

Create an alt account with no admin permissions, give it access to the channel temporarily, and send a test message. Check the log embed. Then remove the alt's access.

> Do not test with your main account — admins are ignored, but you will still see the message deleted.

## Best practices

- Give the channel a name that looks interesting to raiders but never mention it publicly.
- Keep it in a category that is hidden from `@everyone`.
- Use `ban` for public servers, `timeout` for communities that prefer a softer response.
- Pair with [AntiNuke](11-antinuke.md) so raiders who delete channels are also punished.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Member not punished | Check `enabled` and that `channelId` matches exactly |
| No log embed | Set either `honeypot.logChannelId` or `logging.channelId` |
| Permissions not applied | Bot needs Manage Channels; set them manually if needed |
| Staff triggered it | Only Administrator / Manage Guild are exempt; use an alt for testing |

## Related

- [AutoMod](04-automod.md) for message-content filtering
- [AntiNuke](11-antinuke.md) for destructive actions
