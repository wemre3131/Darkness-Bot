import { MessageFlags, PermissionFlagsBits } from 'discord.js';
import { errorEmbed, successEmbed } from '../utils/embeds.js';

export async function handleSelfRoleInteraction(interaction) {
  if (!interaction.guild || !interaction.member) return;

  if (interaction.isButton() && interaction.customId.startsWith('selfrole:toggle:')) {
    const roleId = interaction.customId.split(':')[2];
    const role = interaction.guild.roles.cache.get(roleId) || await interaction.guild.roles.fetch(roleId).catch(() => null);
    if (!role) {
      return interaction.reply({ embeds: [errorEmbed('Role not found', 'That role no longer exists.')], flags: MessageFlags.Ephemeral });
    }

    const me = interaction.guild.members.me;
    if (!me.permissions.has(PermissionFlagsBits.ManageRoles) || role.position >= me.roles.highest.position) {
      return interaction.reply({ embeds: [errorEmbed('Missing permissions', 'I cannot manage that role. Make sure my role is above it and I have Manage Roles.')], flags: MessageFlags.Ephemeral });
    }

    const has = interaction.member.roles.cache.has(roleId);
    if (has) {
      await interaction.member.roles.remove(roleId, 'Self-role removed');
      return interaction.reply({ embeds: [successEmbed('Role removed', `Removed ${role}.`)], flags: MessageFlags.Ephemeral });
    } else {
      await interaction.member.roles.add(roleId, 'Self-role added');
      return interaction.reply({ embeds: [successEmbed('Role added', `Added ${role}.`)], flags: MessageFlags.Ephemeral });
    }
  }

  if (interaction.isStringSelectMenu() && interaction.customId === 'selfrole:select') {
    const me = interaction.guild.members.me;
    if (!me.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({ embeds: [errorEmbed('Missing permissions', 'I need the Manage Roles permission.')], flags: MessageFlags.Ephemeral });
    }

    const selected = new Set(interaction.values);
    // Determine which roles this menu controls from the message components
    const allRoleIds = [];
    for (const row of interaction.message.components) {
      for (const comp of row.components) {
        if (comp.options) {
          for (const opt of comp.options) allRoleIds.push(opt.value);
        }
      }
    }

    const toAdd = [];
    const toRemove = [];
    for (const roleId of allRoleIds) {
      const role = interaction.guild.roles.cache.get(roleId);
      if (!role || role.position >= me.roles.highest.position) continue;
      const has = interaction.member.roles.cache.has(roleId);
      if (selected.has(roleId) && !has) toAdd.push(roleId);
      if (!selected.has(roleId) && has) toRemove.push(roleId);
    }

    if (toAdd.length) await interaction.member.roles.add(toAdd, 'Self-role selection');
    if (toRemove.length) await interaction.member.roles.remove(toRemove, 'Self-role selection');

    return interaction.reply({ embeds: [successEmbed('Roles updated', `Added: ${toAdd.length} | Removed: ${toRemove.length}`)], flags: MessageFlags.Ephemeral });
  }
}
