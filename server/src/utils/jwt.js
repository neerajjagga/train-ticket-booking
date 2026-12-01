import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const baseCookieOptions = Object.freeze({
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.cookieSecure,
  path: '/'
});

export const cookieOptions = Object.freeze({
  ...baseCookieOptions,
  maxAge: TOKEN_TTL_MS
});

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
