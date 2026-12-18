'use strict';

const { publicAvatar } = require('../../../extensions/users-permissions/profile-security');

const PAGE_SIZE = 100;
const PUBLIC_GAME_FIELDS = ['name', 'stage', 'age', 'hunger', 'happiness'];

module.exports = {
  async find(ctx) {
    const requestedPage = ctx.query.page ?? '1';
    const page = typeof requestedPage === 'string' && /^[1-9]\d*$/.test(requestedPage) ? Number(requestedPage) : NaN;
    const offset = (page - 1) * PAGE_SIZE;
    if (!Number.isSafeInteger(offset)) return ctx.badRequest('Invalid page');

    const users = await strapi.db.query('plugin::users-permissions.user').findMany({
      select: ['id', 'username', 'avatar'],
      where: { blocked: { $ne: true } },
      populate: { sad_gotchu: { select: PUBLIC_GAME_FIELDS } },
      orderBy: [{ username: 'asc' }, { id: 'asc' }],
      offset,
      limit: PAGE_SIZE + 1,
    });
    const data = users.slice(0, PAGE_SIZE).map((user) => ({
      id: user.id,
      username: user.username,
      avatar: publicAvatar(user.avatar),
      sadGotchu: user.sad_gotchu
        ? Object.fromEntries(PUBLIC_GAME_FIELDS.map((field) => [field, user.sad_gotchu[field]]))
        : null,
    }));
    ctx.body = { data, meta: { pagination: { page, pageSize: PAGE_SIZE, hasNextPage: users.length > PAGE_SIZE } } };
  },
};
