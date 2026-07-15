import { z } from 'zod';

export const productInputSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  categoryId: z.string().min(1),
  description: z.string().min(5),
  organic: z.boolean().default(false),
  seasonal: z.boolean().default(false),
  freshArrival: z.boolean().default(false),
  status: z.enum(['ACTIVE', 'DRAFT', 'DISABLED']).default('DRAFT'),
  nutrition: z.array(z.string()).default([]),
  benefits: z.array(z.string()).default([]),
  delivery: z.string().default(''),
  images: z.array(z.string().url()).default([]),
  variants: z
    .array(
      z.object({
        weight: z.string().min(1),
        price: z.number().positive(),
        oldPrice: z.number().positive().optional(),
        stock: z.number().int().min(0),
      }),
    )
    .min(1),
});

export const productQuerySchema = z.object({
  category: z.string().optional(),
  organic: z.coerce.boolean().optional(),
  seasonal: z.coerce.boolean().optional(),
  available: z.coerce.boolean().optional(),
  sort: z.enum(['popular', 'price-low', 'price-high', 'discount']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
});
