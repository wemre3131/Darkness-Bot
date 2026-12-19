import { Events } from 'discord.js';
import { getGuild } from '../../database/db.js';
import { handleWelcome } from '../../systems/welcome.js';
import { handleAutoRole } from '../../systems/autorole.js';

export default {
  name: Events.GuildMemberAdd,
  async execute(member) {
    const settings = getGuild(member.guild.id);
    await handleWelcome(member, settings, 'welcome').catch(() => {});
    await handleAutoRole(member, settings).catch(() => {});
  },
};
