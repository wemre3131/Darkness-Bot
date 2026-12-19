# 13. Moderation commands

Manual moderation tools available to staff. All commands require the corresponding Discord permission.

## Commands

### `/ban user:<user> reason:<text> delete_days:<0-7>`

Bans a user. `delete_days` removes their recent message history (0 = none, 7 = a week). The audit reason includes your username.

```text
/ban user:@Spammer reason:Raid spam delete_days:1
```

The bot checks `bannable` and refuses to ban you or users above it in hierarchy.

### `/kick user:<user> reason:<text>`

```text
/kick user:@Troll reason:Harassment
```

### `/timeout user:<user> duration:<duration> reason:<text>`

Durations use `ms` syntax: `30s`, `10m`, `2h`, `1d`. Valid range: 5 seconds to 28 days.

```text
/timeout user:@Noise duration:10m reason:Spamming chat
```

### `/untimeout user:<user> reason:<text>`

```text
/untimeout user:@Noise reason:Appeal accepted
```

### `/warn add|list|clear user:<user> reason:<text>`

Warns are stored per-server in `data/db.json` and can be reviewed later.

```text
/warn add user:@Member reason:Rule 3 – offensive language
/warn list user:@Member
/warn clear user:@Member
```

When adding a warning, the bot also DMs the user. Total warning count is shown in the confirmation.

### `/purge amount:<1-100> user:<optional user>`

Bulk-deletes up to 100 messages from the current channel. Messages older than 14 days cannot be bulk-deleted. Optionally filter by user.

```text
/purge amount:50
/purge amount:20 user:@Spammer
```

Requires **Manage Messages** on the bot.

### `/slowmode seconds:<0-21600>`

```text
/slowmode seconds:30
/slowmode seconds:0
```

### `/lock reason:<text>` and `/unlock`

`/lock` denies **Send Messages** to `@everyone` in the current channel. `/unlock` resets it to inherit.

```text
/lock reason:Raid in progress
/unlock
```

Existing channel-specific overwrites for other roles/users are preserved.

## Recommended staff workflow

1. **Stop the disruption:** `/timeout` or `/lock`.
2. **Clean up:** `/purge`.
3. **Record it:** `/warn add`.
4. **Escalate if needed:** `/kick` or `/ban`.
5. **Review:** `/warn list` before taking repeat-offender action.

## Permissions matrix

| Command | Bot permission | Hierarchy |
| --- | --- | --- |
| ban | Ban Members | Bot above target |
| kick | Kick Members | Bot above target |
| timeout / untimeout | Moderate Members | Bot above target |
| warn | None (DM only) | — |
| purge | Manage Messages | — |
| slowmode / lock / unlock | Manage Channels | — |

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Cannot ban/kick" | Move the bot role above the target's highest role |
| Purge deletes fewer than requested | Messages older than 14 days or already filtered out |
| Lock has no effect | Channel has an explicit Send Messages allow for the user/role |
| Warning DM not received | User has DMs disabled; the warning is still stored |

## Related

- [AutoMod](04-automod.md) for automatic action
- [AntiNuke](11-antinuke.md) for destructive-action protection
