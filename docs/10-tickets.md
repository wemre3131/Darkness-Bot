# 10. Tickets & Transcripts

Members open private support channels; staff close them and receive HTML transcripts.

## What you get

- A ticket panel with a **Create Ticket** button
- `/ticket open`, `/ticket close`, `/ticket transcript`
- One text channel per ticket under a chosen category
- HTML transcript posted to a log/transcript channel and DM'd to the user
- Optional **DM-to-ticket**: members DM the bot and a ticket is opened automatically, with staff replies relayed back to their DMs

## Basic setup

### 1. Enable and create the panel

```text
/setup-tickets toggle true
/setup-tickets panel #support
```

The panel command sends the embed + button and stores the channel ID.

### 2. Set the ticket category

```text
/setup-tickets category:#tickets
```

Create a category called `TICKETS` in Discord first. Ticket channels are created inside it.

### 3. Add support roles

```text
/setup-tickets support role:@Support
```

Repeat for each staff role. Those roles can view and close tickets.

### 4. Set transcript destination

```text
/setup-tickets logs channel:#ticket-transcripts transcript:true
```

Or use `transcript:false` to set the general ticket log channel instead.

### 5. Verify

```text
/setup-tickets view
```

## Member flow

1. Member clicks **Create Ticket** on the panel.
2. Bot creates `ticket-0001` in the configured category.
3. Only the member, support roles, and the bot can see it.
4. Member and staff talk in the channel.
5. Staff clicks **Close Ticket** (or the member runs `/ticket close`).
6. Bot generates `ticket-0001-<timestamp>.html`, posts it with an embed, DMs a copy to the member, and deletes the channel after 5 seconds.

## DM to Ticket

Enable it with:

```text
/setup-tickets dm enabled:true
```

Behaviour:

- Any member of a server with DM-to-ticket enabled who DMs the bot gets a ticket in that server.
- Their message (and attachments) is forwarded into the ticket channel.
- Staff replies in the ticket channel are relayed back to the member's DM.
- If they already have an open ticket, new DMs go into that same channel.
- Closing the ticket removes the DM mapping.

> The bot can be in multiple servers. If more than one has DM-to-ticket enabled and the user is in all of them, the first matching guild is used. Keep DM-to-ticket enabled on only one guild if you host the bot for many servers.

## Slash commands

| Command | Description |
| --- | --- |
| `/ticket open subject:<text>` | Open a ticket manually (optional subject) |
| `/ticket close` | Close the current ticket (staff, support role, or ticket owner) |
| `/ticket transcript` | Get the HTML transcript without closing |

## Transcripts

Stored in `transcripts/`. The HTML includes:

- Channel name, ID, generation time, message count
- Timestamp, author tag, content, attachment links, embed counts

Files are git-ignored. Copy them elsewhere if you need long-term retention.

## Permissions

Bot needs: **Manage Channels**, **View Channel**, **Send Messages**, **Read Message History**, **Attach Files**.

Category overwrites are created per ticket: `@everyone` deny, member allow, support roles allow, bot allow.

## Step-by-step example: a complete support setup

```text
# In Discord: create #support, category TICKETS, #ticket-transcripts, role @Support
/setup-tickets toggle true
/setup-tickets panel #support
/setup-tickets category TICKETS
/setup-tickets support @Support
/setup-tickets logs #ticket-transcripts transcript:true
/setup-tickets dm true
/setup-tickets view
```

Then test as a normal member: click the button, send a message, ask staff to close.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Button says "Tickets disabled" | Run `/setup-tickets toggle true` |
| Ticket channel not visible | Category overwrite or support role missing |
| No transcript in log channel | Set `transcriptChannelId` or `logChannelId`, check Attach Files |
| DM gets no ticket | User must be a member of a server with `dmToTicket: true` |
| Staff replies not relayed | Only DM-origin tickets with an active mapping are relayed |
| Channel not deleted on close | Bot needs Manage Channels |

## Related

- [Logging](12-logging.md)
- [Configuration reference](18-configuration-reference.md#tickets)
