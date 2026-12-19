import { PermissionFlagsBits } from 'discord.js';

export function hasModPerms(member) {
  if (!member) return false;
  return (
    member.permissions.has(PermissionFlagsBits.ModerateMembers) ||
    member.permissions.has(PermissionFlagsBits.KickMembers) ||
    member.permissions.has(PermissionFlagsBits.BanMembers) ||
    member.permissions.has(PermissionFlagsBits.Administrator)
  );
}

export function hasAdminPerms(member) {
  if (!member) return false;
  return (
    member.permissions.has(PermissionFlagsBits.Administrator) ||
    member.permissions.has(PermissionFlagsBits.ManageGuild)
  );
}

export function botMissingPerms(channel, perms) {
  const me = channel.guild?.members?.me;
  if (!me) return ['UNKNOWN'];
  const missing = [];
  for (const perm of perms) {
    if (!channel.permissionsFor(me).has(perm)) missing.push(perm);
  }
  return missing;
}
