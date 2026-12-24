import jwt, { type SignOptions } from 'jsonwebtoken';
import config from '../config';
import type { TUserRole } from '../modules/user/user.interface';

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
