# 3. AutoRole

Automatically assigns roles when a member joins. Humans and bots can have separate role sets.

## How it works

On `guildMemberAdd`, the bot reads `autorole` settings and calls `member.roles.add(...)` with the configured roles. Roles that are managed (integration roles) or above the bot's highest role are skipped silently.

## Commands

Require **Manage Server**.

### Enable / disable

```text
/setup-autorole toggle true
```

### Add a role for humans

```text
/setup-autorole add role:@Member
```

### Add a role for bots

```text
/setup-autorole add role:@Bots bots:true
```

### Remove a role

```text
/setup-autorole remove role:@Member
```

Removing a role deletes it from both the human and bot lists.

### View settings

```text
/setup-autorole view
```

```json
{
  "enabled": true,
  "roleIds": ["123456789012345678"],
  "botRoleIds": ["876543210987654321"]
}
```

## Step-by-step example

Goal: new humans get `@Member`, new bots get `@Verified Bots`.

```text
/setup-autorole add role:@Member
/setup-autorole add role:@Verified Bots bots:true
/setup-autorole toggle true
/setup-autorole view
```

Then have a friend join, or add a test bot, and check their roles with `/userinfo`.

## Role hierarchy rules

The bot can only assign roles **below** its own highest role. In **Server Settings → Roles**, drag `Darkness-Bot`'s role above any role you want it to assign. Also make sure the bot has the **Manage Roles** permission.

If `/setup-autorole add` says "Cannot manage role", move the bot's role higher and try again.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Role not added on join | Check `enabled`, role IDs, and hierarchy |
| "Cannot manage role" error | Move the bot role above the target role |
| Bot accounts not getting roles | Add them with `bots:true` |
| Integration/Nitro roles skipped | Managed roles cannot be assigned by bots |

## Related

- [Welcome & Goodbye](02-welcome-goodbye.md) runs just before AutoRole
- [Self-Roles](05-selfroles.md) lets members pick optional roles themselves
