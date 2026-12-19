import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { updateGuild, getGuild } from '../../database/db.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup-welcome')
    .setDescription('Configure welcome and goodbye messages.')
    .addSubcommand(sc => sc.setName('channel').setDescription('Set the welcome channel')
      .addChannelOption(o => o.setName('channel').setDescription('Welcome channel').setRequired(true)))
    .addSubcommand(sc => sc.setName('message').setDescription('Set the welcome message')
      .addStringOption(o => o.setName('text').setDescription('Message (supports {user}, {server}, {memberCount})').setRequired(true)))
    .addSubcommand(sc => sc.setName('toggle').setDescription('Enable or disable welcome messages')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enabled').setRequired(true)))
    .addSubcommand(sc => sc.setName('goodbye').setDescription('Configure goodbye messages')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable goodbye').setRequired(true))
      .addChannelOption(o => o.setName('channel').setDescription('Goodbye channel'))
      .addStringOption(o => o.setName('message').setDescription('Goodbye message')))
    .addSubcommand(sc => sc.setName('view').setDescription('View current welcome settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') {
      const cfg = getGuild(interaction.guild.id).welcome;
      return interaction.reply({ embeds: [infoEmbed('Welcome Settings', `\`\`\`json\n${JSON.stringify(cfg, null, 2)}\n\`\`\``)] });
    }
    if (sub === 'channel') {
      const channel = interaction.options.getChannel('channel', true);
      updateGuild(interaction.guild.id, g => { g.welcome.channelId = channel.id; });
      return interaction.reply({ embeds: [successEmbed('Welcome channel set', `Welcome channel: ${channel}`)] });
    }
    if (sub === 'message') {
      const text = interaction.options.getString('text', true);
      updateGuild(interaction.guild.id, g => { g.welcome.message = text; });
      return interaction.reply({ embeds: [successEmbed('Welcome message set', 'Placeholders: `{user}`, `{user.tag}`, `{server}`, `{memberCount}`')] });
    }
    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled', true);
      updateGuild(interaction.guild.id, g => { g.welcome.enabled = enabled; });
      return interaction.reply({ embeds: [successEmbed('Welcome toggled', `Welcome system is now **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
    if (sub === 'goodbye') {
      const enabled = interaction.options.getBoolean('enabled', true);
      const channel = interaction.options.getChannel('channel');
      const message = interaction.options.getString('message');
      updateGuild(interaction.guild.id, g => {
        g.welcome.goodbyeEnabled = enabled;
        if (channel) g.welcome.goodbyeChannelId = channel.id;
        if (message) g.welcome.goodbyeMessage = message;
      });
      return interaction.reply({ embeds: [successEmbed('Goodbye configured', `Goodbye is now **${enabled ? 'enabled' : 'disabled'}**.`)] });
    }
  },
};
