import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-autorole')
    .setDescription('Configure automatic roles on join.')
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable/disable autorole').addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('add').setDescription('Add a role to auto-assign')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
      .addBooleanOption(o => o.setName('bots').setDescription('Apply to bots instead of humans')))
    .addSubcommand(sc => sc.setName('remove').setDescription('Remove a role from auto-assign')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(sc => sc.setName('view').setDescription('View autorole settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') {
      return interaction.reply({ embeds: [infoEmbed('AutoRole Settings', `\`\`\`json\n${JSON.stringify(getGuild(interaction.guild.id).autorole, null, 2)}\n\`\`\``)] });
    }
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.autorole.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('AutoRole toggled', `AutoRole is now **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    const role = interaction.options.getRole('role', true);
    const me = interaction.guild.members.me;
    if (role.managed || role.position >= me.roles.highest.position) {
      return interaction.reply({ embeds: [errorEmbed('Cannot manage role', 'I cannot manage that role. Move my role above it.')] });
    }
    if (sub === 'add') {
      const bots = interaction.options.getBoolean('bots') || false;
      updateGuild(interaction.guild.id, g => {
        const key = bots ? 'botRoleIds' : 'roleIds';
        g.autorole[key] = g.autorole[key] || [];
        if (!g.autorole[key].includes(role.id)) g.autorole[key].push(role.id);
      });
      return interaction.reply({ embeds: [successEmbed('Role added', `${role} will be assigned to ${bots ? 'bots' : 'humans'} on join.`)] });
    }
    if (sub === 'remove') {
      updateGuild(interaction.guild.id, g => {
        g.autorole.roleIds = g.autorole.roleIds.filter(id => id !== role.id);
        g.autorole.botRoleIds = g.autorole.botRoleIds.filter(id => id !== role.id);
      });
      return interaction.reply({ embeds: [successEmbed('Role removed', `${role} removed from AutoRole.`)] });
    }
  },
};
