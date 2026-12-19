import { GuildQueueEvent } from 'discord-player';
import { logger } from '../utils/logger.js';
import { infoEmbed, errorEmbed } from '../utils/embeds.js';

export function registerPlayerEvents(player) {
  player.events.on(GuildQueueEvent.playerStart, async (queue, track) => {
    try {
      const channel = queue.metadata?.channel;
      if (channel?.isTextBased()) {
        await channel.send({
          embeds: [infoEmbed('🎵 Now Playing', `**[${track.title}](${track.url})**\nAuthor: ${track.author}\nRequested by: ${track.requestedBy || 'Unknown'}\nDuration: ${track.duration}`)],
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  });

  player.events.on(GuildQueueEvent.playerError, async (queue, error) => {
    logger.error('[discord-player]', error?.message || error);
    try {
      const channel = queue?.metadata?.channel;
      if (channel?.isTextBased()) {
        await channel.send({ embeds: [errorEmbed('Music error', String(error?.message || error).slice(0, 1000))] }).catch(() => {});
      }
    } catch {
      // ignore
    }
  });

  player.on('error', (error) => logger.error('[discord-player player]', error?.message || error));
}
