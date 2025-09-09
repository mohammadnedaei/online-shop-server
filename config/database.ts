import path from 'path';

export default ({ env }) => {
  const client = env('DATABASE_CLIENT', 'sqlite');

  const connections = {
    mysql: {
      connection: {
        host: env('DATABASE_HOST', 'localhost'),
        port: env.int('DATABASE_PORT', 3306),
        database: env('DATABASE_NAME', 'strapi'),
        user: env('DATABASE_USERNAME', 'strapi'),
        password: env('DATABASE_PASSWORD', 'strapi'),
        ssl: env.bool('DATABASE_SSL', false) && {
          key: env('DATABASE_SSL_KEY', undefined),
          cert: env('DATABASE_SSL_CERT', undefined),
          ca: env('DATABASE_SSL_CA', undefined),
          capath: env('DATABASE_SSL_CAPATH', undefined),
          cipher: env('DATABASE_SSL_CIPHER', undefined),
          rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', true),
        },
      },
      pool: { 
        min: env.int('DATABASE_POOL_MIN', 2), 
        max: env.int('DATABASE_POOL_MAX', 20),
        acquireTimeoutMillis: env.int('DATABASE_ACQUIRE_TIMEOUT', 60000),
        createTimeoutMillis: env.int('DATABASE_CREATE_TIMEOUT', 30000),
        destroyTimeoutMillis: env.int('DATABASE_DESTROY_TIMEOUT', 5000),
        idleTimeoutMillis: env.int('DATABASE_IDLE_TIMEOUT', 30000),
        reapIntervalMillis: env.int('DATABASE_REAP_INTERVAL', 1000),
      },
    },
    postgres: {
      connection: {
        connectionString: env('DATABASE_URL'),
        host: env('DATABASE_HOST', 'localhost'),
        port: env.int('DATABASE_PORT', 5432),
        database: env('DATABASE_NAME', 'strapi'),
        user: env('DATABASE_USERNAME', 'strapi'),
        password: env('DATABASE_PASSWORD', 'strapi'),
        ssl: env.bool('DATABASE_SSL', false) ? {
          rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', false),
          ca: env('DATABASE_SSL_CA', undefined),
          key: env('DATABASE_SSL_KEY', undefined),
          cert: env('DATABASE_SSL_CERT', undefined),
        } : false,
        schema: env('DATABASE_SCHEMA', 'public'),
        application_name: 'strapi_app',
        statement_timeout: env.int('DATABASE_STATEMENT_TIMEOUT', 45000),
        query_timeout: env.int('DATABASE_QUERY_TIMEOUT', 45000),
        connectionTimeoutMillis: env.int('DATABASE_CONNECTION_TIMEOUT', 15000),
        // Add keep-alive settings for Supabase
        keepAlive: true,
        keepAliveInitialDelayMillis: 0,
      },
      pool: { 
        min: env.int('DATABASE_POOL_MIN', 1), // Keep 1 connection alive
        max: env.int('DATABASE_POOL_MAX', 4), // Slightly increased for admin panel
        acquireTimeoutMillis: env.int('DATABASE_ACQUIRE_TIMEOUT', 20000), // Longer timeout
        createTimeoutMillis: env.int('DATABASE_CREATE_TIMEOUT', 10000), 
        destroyTimeoutMillis: env.int('DATABASE_DESTROY_TIMEOUT', 5000),
        idleTimeoutMillis: env.int('DATABASE_IDLE_TIMEOUT', 10000), // Longer idle timeout
        reapIntervalMillis: env.int('DATABASE_REAP_INTERVAL', 2000), // Less frequent cleanup
        propagateCreateError: false,
      },
      debug: env.bool('DATABASE_DEBUG', false),
      // Add better error handling
      asyncStackTraces: env.bool('NODE_ENV') === 'development',
    },
    sqlite: {
      connection: {
        filename: path.join(__dirname, '..', '..', env('DATABASE_FILENAME', '.tmp/data.db')),
      },
      useNullAsDefault: true,
    },
  };

  return {
    connection: {
      client,
      ...connections[client],
      acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60000),
    },
  };
};
