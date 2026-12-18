'use strict';
module.exports = { routes: [{ method: 'GET', path: '/community/users', handler: 'public-profile.find', config: { auth: false } }] };
