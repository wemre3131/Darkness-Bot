# 2. Welcome & Goodbye

Sends a message when a member joins and (optionally) when a member leaves.

## How it works

- `guildMemberAdd` fires → `handleWelcome(member, settings, 'welcome')` → `handleAutoRole(...)`
- `guildMemberRemove` fires → `handleWelcome(member, settings, 'goodbye')`
- Messages are sent as embeds with the bot's configured colour and footer

## Commands

All commands require **Manage Server**.

### Set the welcome channel

```text
/setup-welcome channel #welcome
```

### Write the welcome message

```text
/setup-welcome message Welcome {user} to **{server}**! You are member #{memberCount}.
```

Available placeholders:

| Placeholder | Output |
| --- | --- |
| `{user}` | Mentions the new member (`<@id>`) |
| `{user.tag}` | `username#0000` style tag |
| `{user.name}` | Username / display name |
| `{server}` | Server name |
| `{memberCount}` | Current member count |

### Enable / disable

```text
/setup-welcome toggle true
```

### Configure goodbye

```text
/setup-welcome goodbye enabled:true channel:#goodbye message:{user.tag} left us. We're now at {memberCount} members.
```

Discord slash syntax for multiple options:

```text
/setup-welcome goodbye enabled:true
```

Then re-run with `channel:#farewells` and `message:...` as needed. All three options are optional except `enabled`.

### Check settings

```text
/setup-welcome view
```

Example output:

```json
{
  "enabled": true,
  "channelId": "123456789012345678",
  "message": "Welcome {user} to **{server}**! You are member #{memberCount}.",
  "goodbyeEnabled": true,
  "goodbyeChannelId": "876543210987654321",
  "goodbyeMessage": "{user.tag} left the server. We now have {memberCount} members."
}
```

## Typical setup walkthrough

```text
# 1. Create channels #welcome and #goodbye in Discord
# 2. Tell the bot where to post
/setup-welcome channel #welcome
# 3. Customise the text
/setup-welcome message Hey {user}, welcome to {server}! Member #{memberCount}.
# 4. Turn it on
/setup-welcome toggle true
# 5. Goodbye configuration
/setup-welcome goodbye enabled:true channel:#goodbye
# 6. Test by having a friend join (or leave) the server
```

## Permissions

The bot needs **View Channel** and **Send Messages** in both target channels. If messages do not appear, check that the channel IDs still exist and the bot can see them.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| No welcome message | Run `/setup-welcome view` — is `enabled` true and `channelId` set? |
| "Missing Permissions" in logs | Give the bot Send Messages in the channel |
| Placeholder shows literally | Placeholders are case-sensitive; use `{user}`, not `{USER}` |
| Goodbye message missing | `goodbyeEnabled` and `goodbyeChannelId` must both be set |

## Related

- [AutoRole](03-autorole.md) runs immediately after the welcome message
- [Configuration reference](18-configuration-reference.md#welcome)
