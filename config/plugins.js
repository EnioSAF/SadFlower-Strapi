module.exports = ({ env }) => ({
  'users-permissions': {
    config: {
      jwt: { expiresIn: env('AUTH_JWT_EXPIRES_IN', '1h') },
      ratelimit: {
        interval: env.int('AUTH_RATE_LIMIT_INTERVAL_MS', 60_000),
        max: env.int('AUTH_RATE_LIMIT_MAX', 10),
      },
    },
  },
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_ACCESS_SECRET'),
          },
          region: env('AWS_REGION'),
          params: {
            ACL: 'public-read',
            Bucket: env('AWS_BUCKET'),
          },
        },
      },
      actionOptions: {
        upload: {},
        uploadStream: {},
        delete: {},
      },
    },
  },
});
