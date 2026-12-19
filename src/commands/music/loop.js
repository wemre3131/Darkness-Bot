import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { useQueue, QueueRepeatMode } from 'discord-player';
import { successEmbed, errorEmbed } from '../../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Set loop mode.')
    .addStringOption(o => o.setName('mode').setDescription('Loop mode').setRequired(true).addChoices(
      { name: 'Off', value: 'off' },
      { name: 'Track', value: 'track' },
      { name: 'Queue', value: 'queue' },
      { name: 'Autoplay', value: 'autoplay' },
    )),
  async execute(interaction) {
    const queue = useQueue(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No queue', 'There is no active queue.')], flags: MessageFlags.Ephemeral });
    const mode = interaction.options.getString('mode', true);
    const map = { off: QueueRepeatMode.OFF, track: QueueRepeatMode.TRACK, queue: QueueRepeatMode.QUEUE, autoplay: QueueRepeatMode.AUTOPLAY };
    queue.setRepeatMode(map[mode]);
    await interaction.reply({ embeds: [successEmbed('Loop mode', `Loop mode set to **${mode}**.`)] });
  },
};
