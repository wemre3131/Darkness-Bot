import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { createBackup, listBackups, restoreBackup, readBackup } from '../../systems/backup.js';
import { infoEmbed, successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-backup')
    .setDescription('Create, list, and restore server backups.')
    .addSubcommand(sc => sc.setName('create').setDescription('Create a backup of this server'))
    .addSubcommand(sc => sc.setName('list').setDescription('List backups for this server'))
    .addSubcommand(sc => sc.setName('restore').setDescription('Restore a backup (creates missing roles/channels)')
      .addStringOption(o => o.setName('id').setDescription('Backup ID (from /setup-backup list)').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'create') {
      await interaction.deferReply();
      const backup = await createBackup(interaction.guild);
      return interaction.editReply({ embeds: [successEmbed('Backup created', `ID: \`${backup.id}\`\nRoles: ${backup.roles.length}\nChannels: ${backup.channels.length}\n\nUse \`/setup-backup list\` to see it.`)] });
    }
    if (sub === 'list') {
      const list = listBackups(interaction.guild.id);
      if (!list.length) return interaction.reply({ embeds: [infoEmbed('Backups', 'No backups found. Create one with `/setup-backup create`.')] });
      const desc = list.slice(0, 10).map(b => `\`${b.id}\` — ${b.roles} roles, ${b.channels} channels — <t:${Math.floor(new Date(b.createdAt).getTime()/1000)}:R>`).join('\n');
      return interaction.reply({ embeds: [infoEmbed('Backups', desc)] });
    }
    if (sub === 'restore') {
      const id = interaction.options.getString('id', true);
      if (!readBackup(interaction.guild.id, id)) return interaction.reply({ embeds: [errorEmbed('Not found', 'Backup not found for this server.')], flags: MessageFlags.Ephemeral });
      await interaction.deferReply();
      const { report } = await restoreBackup(interaction.guild, id);
      await interaction.editReply({ embeds: [successEmbed('Backup restored', `Roles created: ${report.rolesCreated} | skipped: ${report.rolesSkipped}\nChannels created: ${report.channelsCreated} | skipped: ${report.channelsSkipped}\n${report.failed.length ? `Failures:\n${report.failed.slice(0, 10).join('\n')}` : 'No failures.'}`)] });
    }
  },
};
