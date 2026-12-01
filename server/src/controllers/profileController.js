import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const BCRYPT_ROUNDS = 10;

export const getProfile = (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!updated) throw new ApiError(404, 'User not found');

  res.json({ message: 'Profile updated successfully', user: updated.toSafeJSON() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  const matches = await bcrypt.compare(oldPassword, user.passwordHash);
  if (!matches) throw new ApiError(400, 'Current password is incorrect');

  const sameAsOld = await bcrypt.compare(newPassword, user.passwordHash);
  if (sameAsOld) {
    throw new ApiError(400, 'New password must be different from the current password');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await user.save();

  res.json({ message: 'Password updated successfully' });
});
