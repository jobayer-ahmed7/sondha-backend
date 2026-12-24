import type { Request, Response } from 'express';
import AppError from '../../errors/AppError';
import { StatsService } from './stats.service';

const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  const user = req.user;
  if (!user) {
    throw new AppError(401, 'Unauthorized access');
  }

  const result = await StatsService.getDashboardStats(user.userId, user.role);

  res.status(200).json({
    success: true,
    message: 'Dashboard stats retrieved successfully',
    data: result,
  });
};

export const StatsController = {
  getDashboardStats,
};
