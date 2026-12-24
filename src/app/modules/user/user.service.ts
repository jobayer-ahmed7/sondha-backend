import AppError from '../../errors/AppError';
import { User } from './user.model';
import type { TUserQueryInput } from './user.validation';

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getModifiableUser = async (targetUserId: string, actorUserId: string) => {
  if (targetUserId === actorUserId) {
    throw new AppError(400, 'You cannot modify your own account');
  }

  const user = await User.findById(targetUserId).select('-password');
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (user.role === 'super_admin') {
    throw new AppError(403, 'Cannot modify a super_admin account');
  }

  return user;
};

const getAllUsers = async (query: TUserQueryInput) => {
  const { search, role, isBlocked, page, limit } = query;
  const filter: Record<string, unknown> = {};

  if (search) {
    const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  if (role) {
    filter.role = role;
  }

  if (isBlocked !== undefined) {
    filter.isBlocked = isBlocked;
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
    data,
  };
};

const updateUserRole = async (
  targetUserId: string,
  actorUserId: string,
  role: 'user' | 'admin',
) => {
  const user = await getModifiableUser(targetUserId, actorUserId);
  user.role = role;
  await user.save();
  return user;
};

const updateUserBlockStatus = async (
  targetUserId: string,
  actorUserId: string,
  isBlocked: boolean,
) => {
  const user = await getModifiableUser(targetUserId, actorUserId);
  user.isBlocked = isBlocked;
  await user.save();
  return user;
};

export const UserService = {
  getAllUsers,
  updateUserRole,
  updateUserBlockStatus,
};
