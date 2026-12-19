# 14. Word lists & scam blockers
## The wordlist is from No Text To Speech ➖ https://www.youtube.com/@NoTextToSpeech
All content rules live in [`data/automod-words.json`](../data/automod-words.json). This tutorial explains the file format and how to tune it for your server.

## Groups

| Group | Tier | Purpose |
| --- | --- | --- |
| `scamNuker` | scam | Known scam phrases e.g. "check my bio", fake Steam gift/cam lures |
| `discordNsfwScamBlockers` | scam | Regex: NSFW keyword + Discord invite |
| `robloxPhishing` | scam | Regex: Roblox user link + shortener |
| `steamPhishing` | scam | Regex: fake Steam gift links and lookalike domains |
| `mrBeastCasinoBlocker` | scam | Regex: 4+ Discord attachment images in one message |
| `hardCustomWords` | hard | Slurs/hate words with allow-list for false positives |
| `mediumCustomWords` | medium | Sexual content, gore, extremist terms |
| `softCustomWords` | soft | IP loggers, shorteners, invites, doxxing, self-harm |

The four "scam" regex groups are always applied when the `scamNuker` tier is enabled.

## File format

```json
{
  "hardCustomWords": {
    "blockedWords": ["...", "..."],
    "allowedWords": ["...", "..."],
    "regexPatterns": ["..."]
  }
}
```

- `blockedWords` — patterns that trigger a match
- `allowedWords` — checked **after** a block; if any allowed pattern matches, the message passes
- `regexPatterns` — raw regular expressions, case-insensitive

### Wildcards

`*` acts as a wildcard. Examples:

| Pattern | Matches |
| --- | --- |
| `check my bio*` | Anything starting with "check my bio" |
| `*discord.gg/*` | Any text containing `discord.gg/` |
| `https://steamcommunity.com/*` | Legit Steam links (used as an allow word) |

For spaced phrases, edge wildcards compile to word boundaries. This is why the allow word `*n g*` does **not** match "jo**in g**irl" — an important false-positive fix.

### Regex patterns

Patterns are compiled with the `i` flag. Invalid regexes are skipped silently, so verify yours with a regex tester before adding.

## Enabling tiers

Per-server:

```text
/setup-automod words list:scamNuker enabled:true
/setup-automod words list:hard enabled:true
/setup-automod words list:medium enabled:false
/setup-automod words list:soft enabled:false
```

Defaults: `scamNuker` and `hard` on, `medium` and `soft` off.

## Editing the file

1. Open `data/automod-words.json`.
2. Find the group you want.
3. Add/remove strings, keeping commas valid.
4. Validate the JSON:
   ```bash
   node -e "JSON.parse(require('fs').readFileSync('data/automod-words.json','utf8')); console.log('JSON OK')"
   ```
5. Restart the bot (the filter cache is rebuilt on first use, but a restart guarantees a clean state).

For instant per-server changes, the tier toggles above do not require a restart.

## Adding an allowed word

If a legitimate phrase gets blocked:

1. Check the AutoMod log for the matched pattern.
2. Add a narrow allow entry to the same group's `allowedWords`, e.g. `"my server event"`.
3. Prefer specific allow words over broad ones — a broad allow can let scams through.
4. Validate and restart.

Example: allow your own event link:

```json
"allowedWords": [
  "https://discord.com/events/820745488231301210/*"
]
```

## Server-specific values you MUST change

In `softCustomWords.allowedWords`:

| Placeholder | Replace with |
| --- | --- |
| `820745488231301210` | **Your server ID** — enables event links from your server |
| `ntts` (all occurrences) | **Your vanity URL** — enables your own invite links |

Why: `softCustomWords` blocks all Discord invites. These allow entries are what let your members share your own links. With the defaults, links from `discord.gg/ntts` are allowed on the original author's server, not yours.

After replacing, the relevant entries should look like:

```json
"*discord.com/events/YOUR_SERVER_ID/*",
"*discord.gg/YOUR_VANITY*",
"*discord.gg/YOUR_VANITY?event=*",
"https://discord.gg/YOUR_VANITY"
```

## False-positive protection already included

- `ciggarette`, `Maine Coon`, `Nigeria`, `schwarzenegger` in `hard`
- `document`, `cumin`, `titanium`, `unixporn` in `medium`
- `stardust`, `tardigrade`, `mustard`, `!ban dox` in `soft`

These exist so staff commands and innocent words are not flagged.

## Step-by-step example: allow a new community term

Your server uses the word "sped up" for a music channel.

1. It is already allowed in `soft.allowedWords` (`sped up`). If yours is different, add it:
   ```json
   "allowedWords": [ ..., "sped up" ]
   ```
2. Validate JSON.
3. Restart.
4. Enable the soft tier: `/setup-automod words list:soft enabled:true`.
5. Send a test message and confirm no deletion.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Legit message deleted | Narrow allow word in the matching group |
| Scam still gets through | Check which tiers are enabled; add the phrase to `scamNuker.blockedWords` |
| JSON parse error on startup | Trailing comma or missing quote — run the validation command |
| Pattern never matches | Test the regex case-insensitively; check for over-escaped backslashes |

## Related

- [AutoMod](04-automod.md)
- [Configuration reference](18-configuration-reference.md#automod)
