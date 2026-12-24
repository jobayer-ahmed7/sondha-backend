import type { TJWTPayload } from '../utils/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: TJWTPayload | undefined;
    }
  }
}

export {};
