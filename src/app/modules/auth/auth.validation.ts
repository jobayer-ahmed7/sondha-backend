import { z } from 'zod';

export const registerValidationSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
  email: z
    .email({ error: 'Please provide a valid email address' })
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  avatarUrl: z
    .url({ error: 'Avatar URL must be a valid URL' })
    .trim()
    .optional(),
});

export const loginValidationSchema = z.object({
  email: z
    .email({ error: 'Please provide a valid email address' })
    .trim()
    .toLowerCase(),
  password: z
    .string({ error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const googleAuthValidationSchema = z.object({
  idToken: z
    .string({ error: 'Google ID token is required' })
    .trim()
    .min(1, 'Google ID token is required'),
});

export type TRegisterInput = z.infer<typeof registerValidationSchema>;
export type TLoginInput = z.infer<typeof loginValidationSchema>;
export type TGoogleAuthInput = z.infer<typeof googleAuthValidationSchema>;
