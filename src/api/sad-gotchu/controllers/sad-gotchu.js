'use strict';

const { GAME_FIELDS, sanitizeSadGotchuInput, ownerFilter } = require('../services/security');

const UID = 'api::sad-gotchu.sad-gotchu';
const USER_UID = 'plugin::users-permissions.user';

function response(entity) {
  if (!entity) return { data: null };
  const { id, documentId } = entity;
  const attributes = Object.fromEntries(GAME_FIELDS.map((field) => [field, entity[field]]));
  return { data: { id: documentId || id, documentId, attributes } };
}

function ownedEntity(userId) {
  return strapi.db.query(UID).findOne({ where: ownerFilter(userId), orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }] });
}

function withOwnerLock(userId, action) {
  // Serialize mutations for the same owner across API instances. SQLite serializes writes itself.
  return strapi.db.transaction(async ({ trx }) => {
    const { tableName } = strapi.db.metadata.get(USER_UID);
    const user = await trx(tableName).where({ id: userId }).forUpdate().first('id');
    if (!user) return null;
    return action();
  });
}

function invalidInput(ctx, error) {
  if (error.code === 'INVALID_SAD_GOTCHU_FIELDS') return ctx.badRequest(error.message, { code: error.code });
  throw error;
}

module.exports = {
  async findMe(ctx) {
    const userId = ctx.state.user?.id;
    if (!userId) return ctx.unauthorized('Authentication required');
    ctx.body = response(await ownedEntity(userId));
  },

  async createMe(ctx) {
    const userId = ctx.state.user?.id;
    if (!userId) return ctx.unauthorized('Authentication required');

    try {
      const data = sanitizeSadGotchuInput(ctx.request.body?.data);
      const entity = await withOwnerLock(userId, async () => {
        if (await ownedEntity(userId)) return null;
        return strapi.documents(UID).create({
          data: { lastInteractionTime: Date.now(), ...data, users_permissions_user: userId },
        });
      });
      if (!entity) return ctx.conflict('SadGotchu already exists');
      ctx.status = 201;
      ctx.body = response(entity);
    } catch (error) {
      return invalidInput(ctx, error);
    }
  },

  async updateMe(ctx) {
    const userId = ctx.state.user?.id;
    if (!userId) return ctx.unauthorized('Authentication required');

    try {
      const data = sanitizeSadGotchuInput(ctx.request.body?.data);
      const entity = await withOwnerLock(userId, async () => {
        const current = await ownedEntity(userId);
        if (!current) return null;
        return strapi.db.query(UID).update({ where: { id: current.id, ...ownerFilter(userId) }, data });
      });
      if (!entity) return ctx.notFound('SadGotchu not found');
      ctx.body = response(entity);
    } catch (error) {
      return invalidInput(ctx, error);
    }
  },

  async deleteMe(ctx) {
    const userId = ctx.state.user?.id;
    if (!userId) return ctx.unauthorized('Authentication required');

    const entity = await withOwnerLock(userId, async () => {
      // Earlier releases can leave both a draft and a published row. Delete only rows linked to this owner.
      const where = ownerFilter(userId);
      const pets = strapi.db.query(UID);
      const owned = await pets.findMany({ where, orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }] });
      for (const { id } of owned) await pets.delete({ where: { ...where, id } });
      return owned[0];
    });
    if (!entity) return ctx.notFound('SadGotchu not found');
    ctx.body = response(entity);
  },
};
