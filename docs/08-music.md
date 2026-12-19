# 8. Music

Play music from YouTube, Spotify, SoundCloud, Apple Music, Vimeo, ReverbNation, or local attachments.

## Requirements

- **ffmpeg** installed and in `PATH` (system dependency, not an npm package)
- `@distube/ytdl-core` is included for YouTube playback
- Bot permissions: **Connect**, **Speak**, **Use Voice Activity**, plus **View Channel / Send Messages / Read Message History** in the requested channel

## Commands

| Command | Description |
| --- | --- |
| `/play query:<song or URL>` | Play now or add to queue |
| `/skip` | Skip the current track |
| `/pause` | Pause playback |
| `/resume` | Resume playback |
| `/stop` | Stop and clear the queue (bot leaves voice) |
| `/queue` | Show current track + next 10 |
| `/nowplaying` | Show track, requester, and progress bar |
| `/volume percent:<1-150>` | Set volume |
| `/shuffle` | Shuffle upcoming tracks (needs 2+) |
| `/loop mode:<off\|track\|queue\|autoplay>` | Set repeat mode |

## First play

1. Join a voice channel.
2. Run:
   ```text
   /play query:Never Gonna Give You Up
   ```
3. The bot joins your channel, replies with a "Queued" embed, and posts a "Now Playing" embed when the track starts.

## Queue behaviour

- `/play` while something is playing appends to the queue.
- Queues are **per guild** (`useQueue(interaction.guild.id)`).
- The bot leaves empty voice channels automatically after 30 seconds, and leaves after the queue ends after 30 seconds.
- `volume` defaults to 80 in the play options; change it per session with `/volume`.

## Loop modes

| Mode | Behaviour |
| --- | --- |
| `off` | Normal playback |
| `track` | Repeat the current track |
| `queue` | Repeat the whole queue |
| `autoplay` | Continue with similar tracks when the queue ends |

## Attachments

You can attach an audio file to a message and pass its URL to `/play` — the Attachment extractor handles it. This is handy for private uploads that are not on a public streaming platform.

## Per-server defaults

`music.volume` and `music.djRoleId` exist in the config but are not yet enforced by commands. To change the startup volume for all servers, edit the `volume: 80` value in `src/commands/music/play.js`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Join a voice channel first" | You must be connected to voice |
| "Could not play that track" | Check the error message — often an unavailable/age-restricted video |
| Bot joins but is silent | ffmpeg missing, or bot lacks Speak / Use Voice Activity |
| No Now Playing embed | Bot needs Send Messages in that channel |
| YouTube errors | Update `@distube/ytdl-core` with `npm update` |
| Spotify links fail | Public playlists work; private/local content needs credentials |

## Related

- [Server Stats](09-server-stats.md) can show voice-channel member counts
- [Troubleshooting](17-troubleshooting.md) for general bot errors
