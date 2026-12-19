import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member.')
    .addUserOption(o => o.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errorEmbed('Not found', 'That user is not in this server.')], flags: MessageFlags.Ephemeral });
    if (!member.kickable) return interaction.reply({ embeds: [errorEmbed('Cannot kick', 'I cannot kick that user.')], flags: MessageFlags.Ephemeral });

    await member.kick(`${reason} | by ${interaction.user.tag}`);
    await interaction.reply({ embeds: [successEmbed('User kicked', `${user.tag} was kicked.\nReason: ${reason}`)] });
  },
};
