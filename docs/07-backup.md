# 7. Backup System

Snapshot your server's structure and restore anything that is missing.

## What is saved

- Roles: name, colour, hoist, mentionable, permissions, position, managed flag
- Channels: name, type, category parent, position, topic, NSFW, slowmode, bitrate, user limit, RTC region
- Permission overwrites for roles and users
- Basic guild settings: name, verification level, explicit content filter, AFK timeout, system channel

Transcripts, messages, emojis, invites, and webhooks are **not** backed up.

## Commands

Require **Administrator**.

### Create a backup

```text
/setup-backup create
```

Response:

```text
Backup created
ID: 123456789012345678-1734681600000
Roles: 12
Channels: 24
```

Files are written to `backups/<id>.json` and are git-ignored.

### List backups

```text
/setup-backup list
```

Shows the 10 most recent backups with ID, counts, and age.

### Restore a backup

```text
/setup-backup restore id:123456789012345678-1734681600000
```

Restoration is **additive and safe**:

- Creates roles that no longer exist (matched by name)
- Creates channels that no longer exist (matched by name + type + parent)
- **Never renames or deletes** existing roles/channels
- Maps old role IDs in permission overwrites to the newly created roles

The result embed reports created/skipped counts and any failures.

## Step-by-step example: recovering from a nuke

1. **Stop the raider** — enable [AntiNuke](11-antinuke.md) and ban the account.
2. **Find your last good backup:**
   ```text
   /setup-backup list
   ```
3. **Restore:**
   ```text
   /setup-backup restore id:<backup-id>
   ```
4. **Verify** in **Server Settings → Roles / Channels**.
5. Rotate any webhooks or integrations that may have been compromised.

## Recommended schedule

Create a backup:

- Before any major role/channel restructuring
- After every configuration change
- Daily for large public servers (cron + a small script, or manually)

Backups are local files. If you host with a container, mount `backups/` as a persistent volume or copy the files off the host.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Backup not found" | Use the exact ID from `/setup-backup list` for this guild |
| Roles created but permissions look wrong | Original role ID could not be mapped; edit the channel manually |
| Some channels failed | Likely attempted an unsupported type (forum) or missing permissions; check the failure list |
| Restore is slow | The bot waits ~350 ms between creations to respect rate limits |

## Related

- [AntiNuke](11-antinuke.md) — prevent the disaster in the first place
- [Hosting](15-hosting.md) — persistent volumes for backups
