# 19. Contributing

Thanks for wanting to improve Darkness-Bot.

## Getting set up

```bash
git clone <your-repo-url> Darkness-Bot
cd Darkness-Bot
npm install
cp .env.example .env   # fill in a test bot token
cp config.example.json config.json
```

Use a **private test server** — never test destructive features on a community server.

## Code structure

```text
src/
  commands/<category>/   one file per slash command
  events/<client|guild>/ event listeners
  systems/               feature logic (automod, tickets, ...)
  database/db.js         JSON persistence
  utils/                 shared helpers
data/automod-words.json  content rules
docs/                    tutorials (this folder)
```

## Adding a slash command

1. Create `src/commands/<category>/<name>.js`.
2. Export an object with `data` (a `SlashCommandBuilder`) and `execute(interaction, client)`.
3. Use `flags: MessageFlags.Ephemeral` for private replies — **not** the deprecated `ephemeral: true`.
4. Keep embeds consistent by using `infoEmbed`, `successEmbed`, and `errorEmbed` from `src/utils/embeds.js`.
5. Commands are auto-discovered on startup; no registry to edit.

Example skeleton:

```js
import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('example')
    .setDescription('Does an example thing.'),
  async execute(interaction, client) {
    await interaction.reply({
      embeds: [successEmbed('Done', 'It worked.')],
      flags: MessageFlags.Ephemeral,
    });
  },
};
```

## Adding a setup command

Setup commands follow the naming `setup-<feature>.js` and require `PermissionFlagsBits.ManageGuild` via `.setDefaultMemberPermissions(...)`. Use `updateGuild(guildId, g => { ... })` so changes are persisted.

## Adding a system

1. Put the logic in `src/systems/<feature>.js`.
2. Wire events in `src/events/...`.
3. Add defaults to `defaultGuild()` in `src/database/db.js` so existing guilds get the new keys via `deepMerge`.
4. Document it in `docs/` and link it from `docs/README.md`.

## Style

- ES modules (`import`/`export`)
- 2-space indentation
- Async/await, no callback chains
- Guard clauses for early returns
- Never log tokens or sensitive data
- Wrap Discord API calls that may fail in `.catch(() => {})` when failure is non-critical

## Verification before a PR

```bash
for f in $(find src -name '*.js'); do node --check "$f"; done
node -e "JSON.parse(require('fs').readFileSync('data/automod-words.json','utf8')); console.log('JSON OK')"
npm start
```

Then in your test server:

- Run `/help` and `/ping`
- Exercise the feature you changed end to end
- Check console output for errors

## Committing

- One feature per commit
- Write imperative commit messages: `Add ticket transcript DM`, not `stuff`
- **Never commit** `.env`, `config.json`, `data/db.json`, `backups/`, or `transcripts/`

## Reporting bugs

Open an issue with reproduction steps, versions, and redacted logs. See [Troubleshooting](17-troubleshooting.md) first.

## Documentation changes

If you change behaviour, update the matching tutorial in `docs/` in the same pull request. Documentation lives next to the code on purpose.
