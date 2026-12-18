'use strict';

const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { unlink } = require('node:fs/promises');
const { createServer } = require('node:http');
const { join } = require('node:path');
const test = require('node:test');

test('member routes preserve private profiles and one owned pet', { timeout: 240_000 }, async (t) => {
  const filename = `.tmp/member-routes-${randomUUID()}.db`;
  Object.assign(process.env, {
    ENV_PATH: join(process.cwd(), '.tmp', 'no-member-routes.env'),
    NODE_ENV: 'test',
    DATABASE_CLIENT: 'sqlite',
    DATABASE_FILENAME: filename,
    STRAPI_TELEMETRY_DISABLED: 'true',
    APP_KEYS: randomUUID(),
    API_TOKEN_SALT: randomUUID(),
    ADMIN_JWT_SECRET: randomUUID(),
    TRANSFER_TOKEN_SALT: randomUUID(),
    JWT_SECRET: randomUUID(),
    PUBLIC_URL: 'http://127.0.0.1:1337',
    AWS_REGION: 'eu-west-3',
    AWS_BUCKET: 'sadflower-local-test',
  });

  const { createStrapi } = require('@strapi/strapi');
  const app = createStrapi({ serveAdminPanel: false });
  t.after(async () => {
    await app.destroy();
    await unlink(filename).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  });
  await app.load();
  app.server.mount();

  const server = createServer(app.server.app.callback());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function request(path, { method = 'GET', body, token, status = 200 } = {}) {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const data = await response.json();
    assert.equal(response.status, status, `${method} ${path}: ${data.error?.message || response.status}`);
    return data;
  }

  const credentials = { username: 'Flower', email: 'flower@example.test', password: randomUUID() };
  const { user } = await request('/auth/local/register', { method: 'POST', body: credentials });
  const { jwt: token } = await request('/auth/local', {
    method: 'POST', body: { identifier: credentials.email, password: credentials.password },
  });
  assert.equal((await request('/users/me', { token })).email, credentials.email);

  const avatar = { baseColor: '#ffffff', hair: 'hair-1' };
  const updatedUser = await request('/user/me', { method: 'PUT', token, body: { username: 'FlowerEdited', avatar } });
  assert.equal(updatedUser.email, credentials.email);
  assert.deepEqual(updatedUser.avatar, avatar);
  assert.deepEqual(await request('/sad-gotchus/me', { token }), { data: null });

  const createOptions = { method: 'POST', token, body: { data: { name: 'Sprout', stage: 'oeuf', evolutionLine: null, age: 0 } } };
  const [first, second] = await Promise.all([createOptions, createOptions].map((options) => fetch(`${base}/sad-gotchus/me`, {
    method: options.method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${options.token}` },
    body: JSON.stringify(options.body),
    signal: AbortSignal.timeout(10_000),
  })));
  assert.deepEqual([first.status, second.status].sort(), [201, 409]);
  const created = await (first.ok ? first : second).json();
  assert.ok(created.data.documentId);
  const updated = await request('/sad-gotchus/me', { method: 'PUT', token, body: { data: { age: 1.5, hunger: 50 } } });
  assert.equal(updated.data.documentId, created.data.documentId);
  assert.equal(updated.data.attributes.age, 1.5);

  const directory = await request('/community/users');
  const entry = directory.data.find(({ id }) => id === user.id);
  assert.deepEqual(Object.keys(entry).sort(), ['avatar', 'id', 'sadGotchu', 'username']);
  assert.equal(entry.username, 'FlowerEdited');
  assert.deepEqual(entry.avatar, avatar);
  assert.equal(entry.sadGotchu.name, 'Sprout');
  assert.deepEqual(directory.meta.pagination, { page: 1, pageSize: 100, hasNextPage: false });

  await request('/sad-gotchus/me', { method: 'DELETE', token });
  assert.deepEqual(await request('/sad-gotchus/me', { token }), { data: null });

  const legacy = await app.documents('api::sad-gotchu.sad-gotchu').create({
    status: 'published',
    data: { name: 'Old Sprout', stage: 'oeuf', age: 2, users_permissions_user: user.id },
  });
  const legacyPet = await request('/sad-gotchus/me', { token });
  assert.equal(legacyPet.data.documentId, legacy.documentId);
  assert.equal(legacyPet.data.attributes.name, 'Old Sprout');
  await request('/sad-gotchus/me', { method: 'DELETE', token });
  assert.deepEqual(await request('/sad-gotchus/me', { token }), { data: null });

  const permissionsStore = app.store({ type: 'plugin', name: 'users-permissions' });
  const settings = await permissionsStore.get({ key: 'advanced' });
  await permissionsStore.set({ key: 'advanced', value: { ...settings, email_confirmation: true } });
  const sent = [];
  app.plugin('email').service('email').send = async (message) => { sent.push(message); };
  const pending = { username: 'Seedling', email: 'seedling@example.test', password: randomUUID() };
  const confirmation = await request('/auth/local/register', { method: 'POST', body: pending });
  assert.equal(confirmation.user.email, pending.email);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, pending.email);
});
