import { z } from 'zod';

const optionalNonEmptyString = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional(),
  );

export const userQueryValidationSchema = z.object({
  search: optionalNonEmptyString(z.string().trim()),
  role: optionalNonEmptyString(
    z.enum(['user', 'admin', 'super_admin'], {
      error: 'Invalid role filter',
    }),
  ),
  isBlocked: optionalNonEmptyString(
    z
      .enum(['true', 'false'], {
        error: 'isBlocked filter must be true or false',
      })
      .transform((value) => value === 'true'),
  ),
  page: z.coerce
    .number({ error: 'page must be a valid number' })
    .int('page must be an integer')
    .min(1, 'page must be at least 1')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit must be a valid number' })
    .int('limit must be an integer')
    .min(1, 'limit must be at least 1')
    .max(100, 'limit cannot exceed 100')
    .default(12),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(['user', 'admin'], {
    error: 'Role must be either user or admin',
  }),
});

export const updateUserBlockSchema = z.object({
  isBlocked: z.boolean({
    error: 'isBlocked must be a boolean',
  }),
});

export type TUserQueryInput = z.infer<typeof userQueryValidationSchema>;
export type TUpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type TUpdateUserBlockInput = z.infer<typeof updateUserBlockSchema>;
