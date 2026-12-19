import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user.')
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .addIntegerOption(o => o.setName('delete_days').setDescription('Delete message history (0-7 days)').setMinValue(0).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') || 0;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (member && !member.bannable) return interaction.reply({ embeds: [errorEmbed('Cannot ban', 'I cannot ban that user (role hierarchy/permissions).')], flags: MessageFlags.Ephemeral });
    if (user.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Cannot ban', 'You cannot ban yourself.')], flags: MessageFlags.Ephemeral });

    await interaction.guild.members.ban(user.id, { reason: `${reason} | by ${interaction.user.tag}`, deleteMessageSeconds: deleteDays * 86400 });
    await interaction.reply({ embeds: [successEmbed('User banned', `${user.tag} was banned.\nReason: ${reason}`)] });
  },
};
