import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import type {
  TGoogleAuthInput,
  TLoginInput,
  TRegisterInput,
} from './auth.validation';

const register = async (req: Request, res: Response): Promise<void> => {
  const result = await AuthService.registerUser(req.body as TRegisterInput);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: result,
  });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const result = await AuthService.loginUser(req.body as TLoginInput);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
};

const googleLogin = async (req: Request, res: Response): Promise<void> => {
  const result = await AuthService.googleLogin(req.body as TGoogleAuthInput);

  res.status(200).json({
    success: true,
    message: 'Google sign-in successful',
    data: result,
  });
};

export const AuthController = {
  register,
  login,
  googleLogin,
};
