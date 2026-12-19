export async function handleAutoRole(member, settings) {
  const cfg = settings.autorole;
  if (!cfg?.enabled) return;
  const roleIds = member.user.bot ? (cfg.botRoleIds || []) : (cfg.roleIds || []);
  if (!roleIds.length) return;

  const roles = roleIds
    .map(id => member.guild.roles.cache.get(id))
    .filter(r => r && !r.managed && r.editable);

  if (!roles.length) return;
  await member.roles.add(roles, 'AutoRole').catch(() => {});
}
