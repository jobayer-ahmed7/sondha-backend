import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import type { HydratedDocument } from 'mongoose';
import config from '../../config';
import AppError from '../../errors/AppError';
import { signAccessToken } from '../../utils/jwt';
import type { IUser, TUserRole } from '../user/user.interface';
import { User } from '../user/user.model';
import type {
  TGoogleAuthInput,
  TLoginInput,
  TRegisterInput,
} from './auth.validation';

const googleClient = new OAuth2Client();

export type TAuthResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    role: TUserRole;
    avatarUrl?: string | undefined;
  };
  accessToken: string;
};

const formatAuthResponse = (user: HydratedDocument<IUser>): TAuthResponse => {
  const userId = user._id.toString();
  const accessToken = signAccessToken({
    userId,
    role: user.role,
  });

  return {
    user: {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.avatarUrl !== undefined ? { avatarUrl: user.avatarUrl } : {}),
    },
    accessToken,
  };
};

const registerUser = async (payload: TRegisterInput): Promise<TAuthResponse> => {
  const existingUser = await User.findOne({ email: payload.email });
  if (existingUser) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: payload.password,
    role: 'user',
    authProvider: 'local',
    isBlocked: false,
    ...(payload.avatarUrl !== undefined ? { avatarUrl: payload.avatarUrl } : {}),
  });

  return formatAuthResponse(user);
};

const loginUser = async (payload: TLoginInput): Promise<TAuthResponse> => {
  const user = await User.findOne({ email: payload.email }).select('+password');
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (user.isBlocked) {
    throw new AppError(403, 'Your account has been blocked. Please contact support.');
  }

  if (user.authProvider === 'google' || !user.password) {
    throw new AppError(
      400,
      'This account uses Google sign-in. Please continue with Google.',
    );
  }

  const isPasswordMatch = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordMatch) {
    throw new AppError(401, 'Invalid email or password');
  }

  return formatAuthResponse(user);
};

const googleLogin = async (payload: TGoogleAuthInput): Promise<TAuthResponse> => {
  if (!config.googleClientId) {
    throw new Error('GOOGLE_CLIENT_ID is not configured in environment variables');
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: payload.idToken,
      audience: config.googleClientId,
    });
  } catch {
    throw new AppError(401, 'Invalid or expired Google token');
  }

  const googlePayload = ticket.getPayload();
  if (!googlePayload?.email || googlePayload.email_verified !== true) {
    throw new AppError(401, 'Google account email is not verified');
  }

  const email = googlePayload.email.trim().toLowerCase();
  let user = await User.findOne({ email });

  if (user) {
    if (user.isBlocked) {
      throw new AppError(403, 'Your account has been blocked. Please contact support.');
    }

    if (user.authProvider === 'local') {
      throw new AppError(
        409,
        'An account with this email already exists. Please sign in with email and password.',
      );
    }

    if (!user.avatarUrl && googlePayload.picture) {
      user.avatarUrl = googlePayload.picture;
      await user.save();
    }
  } else {
    user = await User.create({
      name: googlePayload.name?.trim() || email.split('@')[0] || 'User',
      email,
      authProvider: 'google',
      role: 'user',
      isBlocked: false,
      ...(googlePayload.picture ? { avatarUrl: googlePayload.picture } : {}),
    });
  }

  return formatAuthResponse(user);
};

export const AuthService = {
  registerUser,
  loginUser,
  googleLogin,
};
