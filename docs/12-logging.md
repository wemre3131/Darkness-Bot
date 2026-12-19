# 12. Logging

Darkness-Bot has a general log channel plus system-specific log channels. This tutorial explains which system writes where.

## General log channel

```text
/setup-logging channel #server-logs
/setup-logging toggle true
/setup-logging view
```

```json
{
  "enabled": true,
  "channelId": "123456789012345678"
}
```

The general channel is a **fallback**:

- AutoMod logs to `automod.logChannelId`, otherwise here
- Honeypot logs to `honeypot.logChannelId`, otherwise here
- AntiNuke logs to `antinuke.logChannelId`, otherwise here
- Tickets log to `tickets.transcriptChannelId` → `tickets.logChannelId` → here

## Dedicated channels

Set system-specific channels when you want separation:

```text
/setup-automod log #automod-logs
/setup-antinuke log #security-logs
/setup-tickets logs channel:#ticket-transcripts transcript:true
```

The honeypot log channel is not exposed by a slash command yet; set `honeypot.logChannelId` in `data/db.json` (see [Configuration reference](18-configuration-reference.md#honeypot)).

## What gets logged

| System | Log content |
| --- | --- |
| AutoMod | User, channel, reason, matched pattern/trigger count |
| Honeypot | User, action taken, channel, message content |
| AntiNuke | Executor, action, count/window, punishment result |
| Tickets | Ticket close embed + transcript attachment |

## Permissions

The bot needs **View Channel** and **Send Messages** in every log channel, plus **Attach Files** for transcripts.

## Step-by-step example: organised logging

```text
# In Discord: create #server-logs, #automod-logs, #security-logs, #ticket-transcripts
/setup-logging channel #server-logs
/setup-logging toggle true
/setup-automod toggle true
/setup-automod log #automod-logs
/setup-antinuke toggle true
/setup-antinuke log #security-logs
/setup-tickets logs channel:#ticket-transcripts transcript:true
```

Now trigger a test action (e.g. send an invite if `antiInvites` is on) and check `#automod-logs`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| No logs anywhere | Check `logging.enabled` and `channelId` |
| One system logs to the wrong place | It has a dedicated channel set; check that system's settings |
| Transcript missing | Needs Attach Files permission |

## Related

- [AutoMod](04-automod.md)
- [AntiNuke](11-antinuke.md)
- [Tickets](10-tickets.md)
