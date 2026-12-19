import { Events } from 'discord.js';
import { getGuild } from '../../database/db.js';
import { handleWelcome } from '../../systems/welcome.js';

export default {
  name: Events.GuildMemberRemove,
  async execute(member) {
    const settings = getGuild(member.guild.id);
    await handleWelcome(member, settings, 'goodbye').catch(() => {});
  },
};
