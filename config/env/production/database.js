const { parse } = require('pg-connection-string');

module.exports = ({ env }) => {
  const connectionUrl = env('DATABASE_URL');
  if (!connectionUrl) throw new Error('DATABASE_URL is required in production');
  const { host, port, database, user, password } = parse(connectionUrl);
  const ca = env('DATABASE_SSL_CA')?.replace(/\\n/g, '\n');

  return {
    connection: {
      client: 'postgres',
      connection: {
        host,
        port,
        database,
        user,
        password,
        ssl: env.bool('DATABASE_SSL', true)
          ? { rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true), ...(ca && { ca }) }
          : false,
      },
      debug: false,
    },
  };
};
