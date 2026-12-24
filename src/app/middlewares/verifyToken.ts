import type { NextFunction, Request, Response } from 'express';
import AppError from '../errors/AppError';
import { User } from '../modules/user/user.model';
import { verifyAccessToken } from '../utils/jwt';

const verifyToken = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'Unauthorized: missing or invalid authorization header');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, 'Unauthorized: access token is required');
  }

  const decoded = verifyAccessToken(token);

  const user = await User.findById(decoded.userId).select('isBlocked').lean();
  if (!user) {
    throw new AppError(401, 'Unauthorized: user not found');
  }

  if (user.isBlocked) {
    throw new AppError(403, 'Your account has been blocked. Please contact support.');
  }

  req.user = {
    userId: decoded.userId,
    role: decoded.role,
  };

  next();
};

export default verifyToken;
