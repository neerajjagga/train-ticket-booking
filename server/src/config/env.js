import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `Missing required environment variables: ${missing.join(', ')}. ` +
      'Copy server/.env.example to server/.env and fill them in.'
  );
  process.exit(1);
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Same-site cookies work for local development and for a frontend that proxies
// /api to the backend (recommended). A cross-origin frontend (e.g. Vercel
// calling Render directly) needs SameSite=None; Secure, and browsers with
// third-party cookie blocking may still drop those, so proxying is preferred.
const cookieSameSite = (process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax')).toLowerCase();
if (!['lax', 'strict', 'none'].includes(cookieSameSite)) {
  console.error(`Invalid COOKIE_SAME_SITE: ${cookieSameSite}. Use lax, strict, or none.`);
  process.exit(1);
}
const cookieSecure =
  (process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === 'true'
    : isProd) ||
  // SameSite=None is rejected unless the cookie is also Secure.
  cookieSameSite === 'none';

export const env = Object.freeze({
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cookieName: 'token',
  cookieSameSite,
  cookieSecure
});
