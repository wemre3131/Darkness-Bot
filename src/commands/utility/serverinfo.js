import { SlashCommandBuilder, ChannelType } from 'discord.js';
import { infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('Show information about this server.'),
  async execute(interaction) {
    const { guild } = interaction;
    await guild.members.fetch().catch(() => {});
    const channels = guild.channels.cache;
    const embed = infoEmbed(`Server Info: ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: guild.id, inline: true },
        { name: 'Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Members', value: `${guild.memberCount}`, inline: true },
        { name: 'Humans / Bots', value: `${guild.members.cache.filter(m => !m.user.bot).size} / ${guild.members.cache.filter(m => m.user.bot).size}`, inline: true },
        { name: 'Channels', value: `Text: ${channels.filter(c => c.type === ChannelType.GuildText).size} | Voice: ${channels.filter(c => c.type === ChannelType.GuildVoice).size} | Categories: ${channels.filter(c => c.type === ChannelType.GuildCategory).size}`, inline: true },
        { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
        { name: 'Boosts', value: `${guild.premiumSubscriptionCount || 0} (Tier ${guild.premiumTier})`, inline: true },
      );
    await interaction.reply({ embeds: [embed] });
  },
};
