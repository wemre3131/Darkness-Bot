# 5. Self-Roles

Create panels that let members assign themselves roles by clicking a button or using a select menu.

## Modes

| Mode | UI | Best for |
| --- | --- | --- |
| `buttons` | One button per role (up to 5 per row, 5 rows) | 1–5 frequently used roles |
| `select` | Dropdown with checkboxes (up to 25 roles) | Many roles, e.g. game preferences |

Buttons **toggle** a role: click once to add, again to remove. The select menu syncs exactly to the chosen options.

## Create a button panel

```text
/setup-selfroles create channel:#roles title:Pick your roles description:Choose the roles you want below. roles:@Gamer,@Artist,@Night-Owl mode:buttons
```

`roles` accepts role mentions or raw IDs separated by commas or spaces.

## Create a select-menu panel

```text
/setup-selfroles create channel:#roles title:Game roles description:Select all games you play. roles:@Minecraft,@Valorant,@Chess,@Rust mode:select
```

## Step-by-step example

1. Create the roles in **Server Settings → Roles** and note their names.
2. Move `Darkness-Bot`'s role **above** every self-assignable role.
3. Create a channel (e.g. `#roles`) and allow members to **View Channel** but not **Send Messages**.
4. Run:
   ```text
   /setup-selfroles create channel:#roles title:Role Menu description:Click to toggle your roles. roles:@Gamer,@Artist mode:buttons
   ```
5. Click a button as a test — you should get an ephemeral confirmation.
6. List panels:
   ```text
   /setup-selfroles list
   ```

## Manage panels

```text
/setup-selfroles list
/setup-selfroles delete message_id:123456789012345678
```

`delete` removes the panel from the bot's tracking. The message itself is not deleted — delete it manually, or simply ignore it if it still works.

## Customizing an existing panel

The bot tracks `{ messageId, channelId, mode, roles }` per panel. To change a label or emoji, edit the panel message with a regular message edit and keep the same `selfrole:toggle:<roleId>` custom ID — the handler only looks at the role ID.

## Permissions

- Bot needs **Manage Roles**
- Bot's role must be above each self-assignable role
- Roles must not be managed (integration/Nitro roles)

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Role not found" | Role was deleted; recreate it and make a new panel |
| "I cannot manage that role" | Move bot role above it |
| Buttons don't respond | Check `interactionCreate` errors in console; ensure the message is still in the tracked channel |
| Select menu does nothing | Ensure at least one role is above the bot and not managed |

## Related

- [AutoRole](03-autorole.md) for automatic join roles
- [Configuration reference](18-configuration-reference.md#selfroles)
