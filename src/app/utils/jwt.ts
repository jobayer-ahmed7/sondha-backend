import jwt, { type SignOptions } from 'jsonwebtoken';
import config from '../config';
import AppError from '../errors/AppError';
import type { TUserRole } from '../modules/user/user.interface';

const VALID_ROLES = new Set<TUserRole>(['user', 'admin', 'super_admin']);

export type TJWTPayload = {
  userId: string;
  role: TUserRole;
};

export const signAccessToken = (payload: TJWTPayload): string => {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as NonNullable<SignOptions['expiresIn']>,
  });
};

export const verifyAccessToken = (token: string): TJWTPayload => {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }

  if (
    typeof decoded === 'string' ||
    typeof decoded.userId !== 'string' ||
    !VALID_ROLES.has(decoded.role as TUserRole)
  ) {
    throw new AppError(401, 'Invalid or expired token');
  }

  return {
    userId: decoded.userId,
    role: decoded.role as TUserRole,
  };
};
