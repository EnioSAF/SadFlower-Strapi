'use strict';

const auth = { scope: ['plugin::users-permissions.user.me'] };

module.exports = {
  routes: [
    { method: 'GET', path: '/sad-gotchus/me', handler: 'sad-gotchu.findMe', config: { auth } },
    { method: 'POST', path: '/sad-gotchus/me', handler: 'sad-gotchu.createMe', config: { auth } },
    { method: 'PUT', path: '/sad-gotchus/me', handler: 'sad-gotchu.updateMe', config: { auth } },
    { method: 'DELETE', path: '/sad-gotchus/me', handler: 'sad-gotchu.deleteMe', config: { auth } },
  ],
};
