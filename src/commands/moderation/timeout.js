import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import ms from 'ms';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member.')
    .addUserOption(o => o.setName('user').setDescription('User to timeout').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 10m, 1h, 1d)').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const durationStr = interaction.options.getString('duration', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errorEmbed('Not found', 'That user is not in this server.')], flags: MessageFlags.Ephemeral });
    if (!member.moderatable) return interaction.reply({ embeds: [errorEmbed('Cannot timeout', 'I cannot timeout that user.')], flags: MessageFlags.Ephemeral });

    const duration = ms(durationStr);
    if (!duration || duration < 5000 || duration > 28 * 24 * 60 * 60 * 1000) {
      return interaction.reply({ embeds: [errorEmbed('Invalid duration', 'Use a valid duration between 5s and 28d (e.g. 10m, 1h, 1d).')], flags: MessageFlags.Ephemeral });
    }

    await member.timeout(duration, `${reason} | by ${interaction.user.tag}`);
    await interaction.reply({ embeds: [successEmbed('User timed out', `${user.tag} was timed out for **${durationStr}**.\nReason: ${reason}`)] });
  },
};
