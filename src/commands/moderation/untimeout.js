import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('Remove timeout from a member.')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errorEmbed('Not found', 'That user is not in this server.')], flags: MessageFlags.Ephemeral });
    if (!member.moderatable) return interaction.reply({ embeds: [errorEmbed('Cannot modify', 'I cannot modify that user.')], flags: MessageFlags.Ephemeral });
    await member.timeout(null, `${reason} | by ${interaction.user.tag}`);
    await interaction.reply({ embeds: [successEmbed('Timeout removed', `${user.tag} is no longer timed out.`)] });
  },
};
