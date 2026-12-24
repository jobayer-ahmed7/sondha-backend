import type { Request, Response } from 'express';
import AppError from '../../errors/AppError';
import { UserService } from './user.service';
import {
  userQueryValidationSchema,
  type TUpdateUserBlockInput,
  type TUpdateUserRoleInput,
} from './user.validation';

const getAuthenticatedUserId = (req: Request): string => {
  const userId = req.user?.userId;
  if (!userId) {
    throw new AppError(401, 'Unauthorized access');
  }
  return userId;
};

const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  const query = await userQueryValidationSchema.parseAsync(req.query);
  const result = await UserService.getAllUsers(query);

  res.status(200).json({
    success: true,
    message: 'Users retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
};

const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  const actorUserId = getAuthenticatedUserId(req);
  const targetUserId = String(req.params.id);
  const { role } = req.body as TUpdateUserRoleInput;
  const result = await UserService.updateUserRole(targetUserId, actorUserId, role);

  res.status(200).json({
    success: true,
    message: 'User role updated successfully',
    data: result,
  });
};

const updateUserBlockStatus = async (req: Request, res: Response): Promise<void> => {
  const actorUserId = getAuthenticatedUserId(req);
  const targetUserId = String(req.params.id);
  const { isBlocked } = req.body as TUpdateUserBlockInput;
  const result = await UserService.updateUserBlockStatus(
    targetUserId,
    actorUserId,
    isBlocked,
  );

  res.status(200).json({
    success: true,
    message: `User ${isBlocked ? 'blocked' : 'unblocked'} successfully`,
    data: result,
  });
};

export const UserController = {
  getAllUsers,
  updateUserRole,
  updateUserBlockStatus,
};
