import { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ComponentType, MessageFlags } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-selfroles')
    .setDescription('Create and manage self-role panels.')
    .addSubcommand(sc => sc.setName('create').setDescription('Create a self-role panel')
      .addChannelOption(o => o.setName('channel').setDescription('Channel to send the panel').setRequired(true))
      .addStringOption(o => o.setName('title').setDescription('Panel title').setRequired(true))
      .addStringOption(o => o.setName('roles').setDescription('Comma-separated role mentions/IDs (max 25)').setRequired(true))
      .addStringOption(o => o.setName('mode').setDescription('Button (one role per button) or Select menu').setRequired(true).addChoices(
        { name: 'Buttons', value: 'buttons' }, { name: 'Select Menu', value: 'select' }))
      .addStringOption(o => o.setName('description').setDescription('Panel description')))
    .addSubcommand(sc => sc.setName('list').setDescription('List self-role panels'))
    .addSubcommand(sc => sc.setName('delete').setDescription('Delete a self-role panel').addStringOption(o => o.setName('message_id').setDescription('Panel message ID').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'list') {
      const panels = getGuild(interaction.guild.id).selfRoles.panels || [];
      if (!panels.length) return interaction.reply({ embeds: [infoEmbed('Self-Role Panels', 'No panels created yet.')] });
      return interaction.reply({ embeds: [infoEmbed('Self-Role Panels', panels.map(p => `\`${p.messageId}\` in <#${p.channelId}> — ${p.mode} — ${p.roles.length} role(s)`).join('\n'))] });
    }
    if (sub === 'delete') {
      const id = interaction.options.getString('message_id', true);
      updateGuild(interaction.guild.id, g => { g.selfRoles.panels = g.selfRoles.panels.filter(p => p.messageId !== id); });
      return interaction.reply({ embeds: [successEmbed('Panel deleted', 'Panel removed from tracking. You may also delete the message manually.')] });
    }
    if (sub === 'create') {
      const channel = interaction.options.getChannel('channel', true);
      const title = interaction.options.getString('title', true);
      const description = interaction.options.getString('description') || 'Choose your roles below.';
      const mode = interaction.options.getString('mode', true);
      const rolesRaw = interaction.options.getString('roles', true);
      const roleIds = rolesRaw.split(/[,\s]+/).map(s => s.replace(/[<@&>]/g, '')).filter(s => /^\d{15,20}$/.test(s)).slice(0, 25);
      if (!roleIds.length) return interaction.reply({ embeds: [errorEmbed('No roles', 'Provide at least one valid role mention or ID.')], flags: MessageFlags.Ephemeral });

      const me = interaction.guild.members.me;
      const roles = roleIds.map(id => interaction.guild.roles.cache.get(id)).filter(Boolean);
      if (!roles.length) return interaction.reply({ embeds: [errorEmbed('Invalid roles', 'None of those roles exist in this server.')], flags: MessageFlags.Ephemeral });
      const tooHigh = roles.filter(r => r.position >= me.roles.highest.position || r.managed);
      if (tooHigh.length) return interaction.reply({ embeds: [errorEmbed('Role hierarchy', `I cannot manage: ${tooHigh.join(', ')}`)], flags: MessageFlags.Ephemeral });

      const embed = infoEmbed(title, description);

      let components;
      if (mode === 'buttons') {
        const rows = [];
        for (let i = 0; i < roles.length; i += 5) {
          const chunk = roles.slice(i, i + 5);
          rows.push(new ActionRowBuilder().addComponents(
            chunk.map(r => new ButtonBuilder()
              .setCustomId(`selfrole:toggle:${r.id}`)
              .setLabel(r.name)
              .setStyle(ButtonStyle.Secondary))
          ));
          if (rows.length >= 5) break;
        }
        components = rows;
      } else {
        const menu = new StringSelectMenuBuilder()
          .setCustomId('selfrole:select')
          .setPlaceholder('Select your roles')
          .setMinValues(0)
          .setMaxValues(Math.min(roles.length, 25))
          .addOptions(roles.map(r => ({ label: r.name.slice(0, 100), value: r.id })));
        components = [new ActionRowBuilder().addComponents(menu)];
      }

      const msg = await channel.send({ embeds: [embed], components });
      updateGuild(interaction.guild.id, g => {
        g.selfRoles.panels = g.selfRoles.panels || [];
        g.selfRoles.panels.push({ messageId: msg.id, channelId: channel.id, mode, roles: roles.map(r => ({ roleId: r.id, label: r.name })) });
      });
      await interaction.reply({ embeds: [successEmbed('Panel created', `Self-role panel created in ${channel}: ${msg.url}`)] });
    }
  },
};
