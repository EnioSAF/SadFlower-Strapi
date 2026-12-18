'use strict';

const EDITABLE_FIELDS = new Set(['username', 'about', 'avatar']);
const MAX_ABOUT_BYTES = 16 * 1024;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const AVATAR_PARTS = {
  hair: ['hair', 30],
  headAccessory: ['head-accessory', 16],
  eyes: ['eyes', 2],
  eyesAccessory: ['eyes-accessory', 10],
  earAccessory: ['ear-accessory', 5],
  nose: ['nose', 3],
  beard: ['beard', 10],
  mouth: ['mouth', 4],
  mouthAccessory: ['mouth-accessory', 4],
  neckAccessory: ['neck-accessory', 5],
};
const AVATAR_COLORS = new Set([
  'baseColor', 'hoverColor', 'hairColor', 'headAccessoryColor', 'eyesColor',
  'eyesAccessoryColor', 'earAccessoryColor', 'mouthColor', 'mouthAccessoryColor', 'neckAccessoryColor',
]);

function badRequest(message) {
  return Object.assign(new Error(message), { status: 400, code: 'INVALID_PROFILE_FIELDS' });
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isAvatarField(field, value) {
  if (typeof value !== 'string') return false;
  if (AVATAR_COLORS.has(field)) return HEX_COLOR.test(value);
  if (!Object.hasOwn(AVATAR_PARTS, field)) return false;
  const [prefix, count] = AVATAR_PARTS[field];
  if (value === 'none') return !['eyes', 'nose', 'mouth'].includes(field);
  const suffix = value.slice(prefix.length + 1);
  return value.startsWith(`${prefix}-`) && /^[1-9]\d?$/.test(suffix) && Number(suffix) <= count;
}

function publicAvatar(value) {
  if (!isObject(value)) return null;
  const fields = Object.entries(value).filter(([field, entry]) => isAvatarField(field, entry));
  return fields.length ? Object.fromEntries(fields) : null;
}

function validateProfileUpdate(payload) {
  if (!isObject(payload)) throw badRequest('Profile body must be an object');
  const fields = Object.keys(payload);
  if (fields.some((field) => !EDITABLE_FIELDS.has(field))) throw badRequest('Invalid profile fields');
  if (!fields.length) throw badRequest('No editable profile fields supplied');

  const data = {};
  if (Object.hasOwn(payload, 'username')) {
    const username = typeof payload.username === 'string' ? payload.username.trim() : '';
    if (username.length < 3 || username.length > 50) throw badRequest('Invalid username');
    data.username = username;
  }
  if (Object.hasOwn(payload, 'about')) {
    const { about } = payload;
    if (about !== null && (!Array.isArray(about) || Buffer.byteLength(JSON.stringify(about)) > MAX_ABOUT_BYTES)) {
      throw badRequest('Invalid about');
    }
    data.about = about;
  }
  if (Object.hasOwn(payload, 'avatar')) {
    const { avatar } = payload;
    if (avatar !== null && (!isObject(avatar) || Object.entries(avatar).some(([field, value]) => !isAvatarField(field, value)))) {
      throw badRequest('Invalid avatar');
    }
    data.avatar = avatar;
  }
  return data;
}

module.exports = { publicAvatar, validateProfileUpdate };
