const defaultOrigins = process.env.NODE_ENV === 'production'
  ? 'https://sadflower.fr,https://www.sadflower.fr'
  : 'http://localhost:3000,http://127.0.0.1:3000';
const origins = (process.env.CORS_ORIGINS ?? defaultOrigins).split(',').map((origin) => origin.trim()).filter(Boolean);

if (origins.includes('*')) throw new Error('CORS_ORIGINS must contain explicit origins');

module.exports = [
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'dl.airtable.com',
            'sadflower-image-database.s3.eu-west-3.amazonaws.com',
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'dl.airtable.com',
            'sadflower-image-database.s3.eu-west-3.amazonaws.com',
          ],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      origin: origins,
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'Idempotency-Key'],
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      expose: ['Retry-After'],
      keepHeadersOnError: true,
      credentials: false,
    },
  },
  'strapi::logger',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
