# 11. AntiNuke

Detects bursts of destructive actions via the audit log and punishes the account responsible.

## How it works

`guildAuditLogEntryCreate` fires for audit entries. The bot checks:

| Action | Audit event |
| --- | --- |
| `ban` | MemberBanAdd |
| `kick` | MemberKick |
| `channelDelete` | ChannelDelete |
| `roleDelete` | RoleDelete |
| `webhookCreate` | WebhookCreate |

Each `(guild, executor, action)` keeps a sliding-window counter. When the count reaches the configured limit, the executor is punished and an alert is logged. The counter then resets.

Ignored automatically: the bot itself, the guild owner, and whitelisted users.

## Commands

Require **Manage Server**.

### Enable and log

```text
/setup-antinuke toggle true
/setup-antinuke log #security-logs
```

### Set the punishment

```text
/setup-antinuke punishment mode:ban
```

Options: `ban`, `kick`, `stripRoles` (removes all manageable non-managed roles).

### Tune a rule

```text
/setup-antinuke rule action:ban limit:3 window:10
```

Meaning: punish after 3 bans in 10 seconds. Defaults are 3/10 for bans and kicks, 2/10 for channel/role deletion and webhook creation.

### Whitelist a trusted user

```text
/setup-antinuke whitelist user:@Admin
```

Useful for your own automation bots that intentionally create channels or webhooks.

### View

```text
/setup-antinuke view
```

## Step-by-step example: lockdown profile

```text
/setup-antinuke log #security-logs
/setup-antinuke punishment mode:ban
/setup-antinuke rule action:ban limit:2 window:10
/setup-antinuke rule action:kick limit:2 window:10
/setup-antinuke rule action:channelDelete limit:2 window:10
/setup-antinuke rule action:roleDelete limit:2 window:10
/setup-antinuke rule action:webhookCreate limit:2 window:10
/setup-antinuke whitelist user:@MyAutomationBot
/setup-antinuke toggle true
```

## Test safely

Use an alt account with **Manage Channels** and a role **below** the bot's role:

1. Give the alt permission to create/delete channels.
2. Have it delete 2 channels within 10 seconds.
3. Check `#security-logs` for the alert and confirm the punishment.
4. Un-whitelist / clean up the alt.

> Never test with the guild owner account — owners are always ignored.

## Requirements

- **View Audit Log** permission on the bot
- Ban/Kick/Manage Roles permissions depending on punishment
- Bot role above the accounts you want it to punish

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| No alerts at all | Check `enabled`, audit log permission, and that actions exceed the limit within the window |
| Alert says "punishment failed" | Missing Ban/Kick or hierarchy above target |
| Trusted bot punished | Add it with `/setup-antinuke whitelist` |
| Owner actions ignored | Expected behaviour; owners cannot be punished |

## Related

- [Backups](07-backup.md) — restore what a nuke destroyed
- [Honeypot](06-honeypot.md) — catch intruders before they act
- [Logging](12-logging.md)
