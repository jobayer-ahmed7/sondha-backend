import { z } from 'zod';

const optionalNonEmptyString = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema.optional(),
  );

const orderStatusValues = [
  'Pending',
  'Paid',
  'Approved',
  'Completed',
  'Cancelled',
] as const;

const paymentStatusValues = ['unpaid', 'paid', 'failed'] as const;

const paginationFields = {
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
};

export const updateOrderShippingSchema = z.object({
  shippingAddress: z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters')
        .max(100, 'Full name cannot exceed 100 characters')
        .optional(),
      phone: z
        .string()
        .trim()
        .min(6, 'Phone number must be at least 6 characters')
        .max(20, 'Phone number cannot exceed 20 characters')
        .optional(),
      street: z
        .string()
        .trim()
        .min(3, 'Street address must be at least 3 characters')
        .max(300, 'Street address cannot exceed 300 characters')
        .optional(),
      city: z
        .string()
        .trim()
        .min(2, 'City must be at least 2 characters')
        .max(100, 'City cannot exceed 100 characters')
        .optional(),
    })
    .refine(
      (address) => Object.values(address).some((value) => value !== undefined),
      {
        error: 'At least one shipping address field must be provided',
      },
    ),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(orderStatusValues, {
    error: 'Invalid order status',
  }),
});

export const myOrdersQueryValidationSchema = z.object({
  ...paginationFields,
});

export const orderQueryValidationSchema = z.object({
  orderStatus: optionalNonEmptyString(
    z.enum(orderStatusValues, {
      error: 'Invalid orderStatus filter',
    }),
  ),
  paymentStatus: optionalNonEmptyString(
    z.enum(paymentStatusValues, {
      error: 'Invalid paymentStatus filter',
    }),
  ),
  ...paginationFields,
});

export type TUpdateOrderShippingInput = z.infer<typeof updateOrderShippingSchema>;
export type TUpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type TMyOrdersQueryInput = z.infer<typeof myOrdersQueryValidationSchema>;
export type TOrderQueryInput = z.infer<typeof orderQueryValidationSchema>;
