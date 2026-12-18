'use strict';

const { validateProfileUpdate } = require('./profile-security');

const USER_UID = 'plugin::users-permissions.user';
const SELF_SCOPE = `${USER_UID}.me`;
const ACCOUNT_MANAGEMENT_ACTIONS = new Set([
  'user.create', 'user.update', 'user.destroy', 'user.find', 'user.findOne', 'user.count',
]);

module.exports = (plugin) => {
  plugin.controllers.user.updateMe = async (ctx) => {
    const userId = ctx.state.user?.id;
    if (!userId) return ctx.unauthorized('Authentication required');

    try {
      const data = validateProfileUpdate(ctx.request.body);
      const { username } = data;
      if (username && await strapi.db.query(USER_UID).findOne({ where: { username, id: { $ne: userId } }, select: ['id'] })) {
        return ctx.conflict('Username already taken');
      }

      const user = await strapi.plugin('users-permissions').service('user').edit(userId, data);
      if (!user) return ctx.unauthorized('Authentication required');
      ctx.body = await strapi.contentAPI.sanitize.output(user, strapi.getModel(USER_UID), { auth: ctx.state.auth });
    } catch (error) {
      if (error.status === 400) return ctx.badRequest(error.message, { code: error.code });
      if (['23505', 'SQLITE_CONSTRAINT_UNIQUE'].includes(error.code)) return ctx.conflict('Username already taken');
      throw error;
    }
  };

  const router = plugin.routes['content-api'];
  router.routes = router.routes.filter(({ handler }) => (
    !ACCOUNT_MANAGEMENT_ACTIONS.has(handler) && !handler.startsWith('role.') && !handler.startsWith('permissions.')
  ));
  router.routes.push({
    method: 'PUT',
    path: '/user/me',
    handler: 'user.updateMe',
    config: { prefix: '', auth: { scope: [SELF_SCOPE] } },
  });

  return plugin;
};
