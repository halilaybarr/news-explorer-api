require('dotenv').config({ quiet: true });

const {
  PORT = 3000,
  NODE_ENV = 'development',
  MONGODB_URI,
  JWT_SECRET,
  JWT_EXPIRES_IN = '7d',
  ALLOWED_ORIGINS = '',
} = process.env;

const IS_PROD = NODE_ENV === 'production';
const IS_TEST = NODE_ENV === 'test';

const DEFAULT_DEV_DB_URI = 'mongodb://localhost:27017/newsexplorerdb';
const DEFAULT_DEV_JWT_SECRET = 'dev-secret';

const parsedAllowedOrigins = ALLOWED_ORIGINS
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const validateEnv = () => {
  if (!IS_PROD) {
    return;
  }

  const missing = [];
  if (!JWT_SECRET || JWT_SECRET === 'your-super-secret-jwt-key-change-this-in-production') {
    missing.push('JWT_SECRET');
  }
  if (!MONGODB_URI) {
    missing.push('MONGODB_URI');
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing or insecure required production environment variables: ${missing.join(', ')}`,
    );
  }
};

module.exports = {
  PORT: Number(PORT),
  NODE_ENV,
  IS_PROD,
  IS_TEST,
  MONGODB_URI: IS_PROD ? MONGODB_URI : (MONGODB_URI || DEFAULT_DEV_DB_URI),
  JWT_SECRET: IS_PROD ? JWT_SECRET : (JWT_SECRET || DEFAULT_DEV_JWT_SECRET),
  JWT_EXPIRES_IN,
  ALLOWED_ORIGINS: parsedAllowedOrigins,
  validateEnv,
};
