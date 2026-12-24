import { z } from 'zod';

const isHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const optionalNonEmptyString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().optional(),
);

const optionalNonNegativeNumber = (label: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.coerce
      .number({ error: `${label} must be a valid number` })
      .min(0, `${label} cannot be negative`)
      .optional(),
  );

export const createSareeValidationSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  category: z
    .string({ error: 'Category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(100, 'Category cannot exceed 100 characters'),
  fabric: z
    .string({ error: 'Fabric is required' })
    .trim()
    .min(2, 'Fabric must be at least 2 characters')
    .max(100, 'Fabric cannot exceed 100 characters'),
  color: z
    .string({ error: 'Color is required' })
    .trim()
    .min(2, 'Color must be at least 2 characters')
    .max(100, 'Color cannot exceed 100 characters'),
  price: z
    .number({ error: 'Price must be a number' })
    .min(0, 'Price cannot be negative'),
  stock: z
    .number({ error: 'Stock must be a number' })
    .int('Stock must be an integer')
    .min(0, 'Stock cannot be negative'),
  imageUrl: z
    .url({ error: 'Image URL must be a valid URL' })
    .trim()
    .refine(isHttpUrl, 'Image URL must use http or https protocol'),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(3000, 'Description cannot exceed 3000 characters'),
});

export const updateSareeValidationSchema = createSareeValidationSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'At least one field must be provided for update',
  });

export const sareeQueryValidationSchema = z
  .object({
    search: optionalNonEmptyString,
    category: optionalNonEmptyString,
    fabric: optionalNonEmptyString,
    minPrice: optionalNonNegativeNumber('minPrice'),
    maxPrice: optionalNonNegativeNumber('maxPrice'),
    sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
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
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    {
      error: 'minPrice cannot be greater than maxPrice',
      path: ['minPrice'],
    },
  );

export type TCreateSareeInput = z.infer<typeof createSareeValidationSchema>;
export type TUpdateSareeInput = z.infer<typeof updateSareeValidationSchema>;
export type TSareeQueryInput = z.infer<typeof sareeQueryValidationSchema>;
