import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { baseCookieOptions, cookieOptions, signToken } from '../utils/jwt.js';
import { env } from '../config/env.js';

const BCRYPT_ROUNDS = 10;

export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, address, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email is already registered');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    firstName,
    lastName,
    email,
    passwordHash,
    address,
    phone,
    // The API only creates customers. Admins are provisioned by the seed script.
    role: 'USER'
  });

  res.cookie(env.cookieName, signToken(user), cookieOptions);

  res.status(201).json({
    message: 'Account created successfully',
    user: user.toSafeJSON()
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) throw new ApiError(401, 'Invalid email or password');

  res.cookie(env.cookieName, signToken(user), cookieOptions);

  res.json({
    message: 'Logged in successfully',
    user: user.toSafeJSON()
  });
});

export const logout = (_req, res) => {
  res.clearCookie(env.cookieName, baseCookieOptions);
  res.json({ message: 'Logged out successfully' });
};

export const me = (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};
