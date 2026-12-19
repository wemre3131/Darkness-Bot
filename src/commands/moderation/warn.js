import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, infoEmbed } from '../../utils/embeds.js';
import { updateGuild, getGuild } from '../../database/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member or view warnings.')
    .addSubcommand(sc => sc.setName('add').setDescription('Warn a member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)))
    .addSubcommand(sc => sc.setName('list').setDescription('List warnings for a member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(sc => sc.setName('clear').setDescription('Clear warnings for a member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user', true);
    const key = user.id;

    if (sub === 'add') {
      const reason = interaction.options.getString('reason', true);
      updateGuild(interaction.guild.id, (g) => {
        g.warnings = g.warnings || {};
        g.warnings[key] = g.warnings[key] || [];
        g.warnings[key].push({ reason, by: interaction.user.id, at: new Date().toISOString() });
      });
      const count = (getGuild(interaction.guild.id).warnings?.[key] || []).length;
      await interaction.reply({ embeds: [successEmbed('User warned', `${user.tag} was warned.\nReason: ${reason}\nTotal warnings: **${count}**`)] });
      await user.send(`You were warned in **${interaction.guild.name}**: ${reason}`).catch(() => {});
      return;
    }

    if (sub === 'list') {
      const warnings = getGuild(interaction.guild.id).warnings?.[key] || [];
      if (!warnings.length) return interaction.reply({ embeds: [infoEmbed('Warnings', `${user.tag} has no warnings.`)] });
      const desc = warnings.slice(-10).map((w, i) => `**${i + 1}.** ${w.reason} — <@${w.by}> (<t:${Math.floor(new Date(w.at).getTime()/1000)}:R>)`).join('\n');
      return interaction.reply({ embeds: [infoEmbed(`Warnings for ${user.tag}`, desc)] });
    }

    if (sub === 'clear') {
      updateGuild(interaction.guild.id, (g) => {
        g.warnings = g.warnings || {};
        delete g.warnings[key];
      });
      return interaction.reply({ embeds: [successEmbed('Warnings cleared', `Cleared warnings for ${user.tag}.`)] });
    }
  },
};
