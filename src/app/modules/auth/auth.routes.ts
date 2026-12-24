import { Router } from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { AuthController } from './auth.controller';
import {
  googleAuthValidationSchema,
  loginValidationSchema,
  registerValidationSchema,
} from './auth.validation';

const router = Router();

router.post(
  '/register',
  validateRequest(registerValidationSchema),
  AuthController.register,
);

router.post(
  '/login',
  validateRequest(loginValidationSchema),
  AuthController.login,
);

router.post(
  '/google',
  validateRequest(googleAuthValidationSchema),
  AuthController.googleLogin,
);

export const AuthRoutes = router;
