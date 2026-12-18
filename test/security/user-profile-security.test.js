'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  publicAvatar, validateProfileUpdate,
} = require('../../src/extensions/users-permissions/profile-security');

test('profile update accepts only public editable fields', () => {
  const result = validateProfileUpdate({
    username: 'alice',
    about: [{ type: 'paragraph', children: [{ type: 'text', text: 'Salut' }] }],
    avatar: { baseColor: '#ffffff', hair: 'hair-1' },
  });

  assert.deepEqual(result, {
    username: 'alice',
    about: [{ type: 'paragraph', children: [{ type: 'text', text: 'Salut' }] }],
    avatar: { baseColor: '#ffffff', hair: 'hair-1' },
  });
});

for (const field of [
  'email',
  'password',
  'role',
  'blocked',
  'confirmed',
  'provider',
  'resetPasswordToken',
  'confirmationToken',
  'sad_gotchu',
]) {
  test(`profile update rejects protected field ${field}`, () => {
    assert.throws(
      () => validateProfileUpdate({ [field]: 'attacker-controlled' }),
      (error) => error.status === 400 && error.code === 'INVALID_PROFILE_FIELDS',
    );
  });
}

test('profile update rejects invalid username and oversized JSON', () => {
  assert.throws(() => validateProfileUpdate({ username: 'x' }), /username/i);
  assert.throws(
    () => validateProfileUpdate({ avatar: { value: 'x'.repeat(20_000) } }),
    /avatar/i,
  );
});

test('public avatars expose only supported scalar appearance values', () => {
  assert.deepEqual(publicAvatar({
    baseColor: '#abcdef', hair: 'hair-30', eyes: { value: 'eyes-1' }, notes: 'private notes',
  }), { baseColor: '#abcdef', hair: 'hair-30' });
  assert.equal(publicAvatar({}), null);
});

test('profile update accepts clearing existing optional fields', () => {
  assert.deepEqual(validateProfileUpdate({ avatar: null, about: null }), { avatar: null, about: null });
});
