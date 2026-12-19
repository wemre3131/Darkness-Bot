import { EmbedBuilder } from 'discord.js';
import { config } from '../config.js';

export function baseEmbed() {
  return new EmbedBuilder()
    .setColor(config.color)
    .setTimestamp()
    .setFooter({ text: config.footer });
}

export function successEmbed(title, description) {
  return baseEmbed().setColor('#57F287').setTitle(title).setDescription(description);
}

export function errorEmbed(title, description) {
  return baseEmbed().setColor('#ED4245').setTitle(title).setDescription(description);
}

export function infoEmbed(title, description) {
  return baseEmbed().setColor(config.color).setTitle(title).setDescription(description);
}
