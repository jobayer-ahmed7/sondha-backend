import type { NextFunction, Request, Response } from 'express';
import AppError from '../errors/AppError';

const verifySuperAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (!req.user) {
    throw new AppError(401, 'Unauthorized: authentication required');
  }

  if (req.user.role !== 'super_admin') {
    throw new AppError(403, 'Forbidden: super admin access required');
  }

  next();
};

export default verifySuperAdmin;
