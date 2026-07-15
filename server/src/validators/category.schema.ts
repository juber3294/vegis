import { z } from 'zod';

export const categoryInputSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  parentId: z.string().optional(),
  sortOrder: z.number().int().min(0).default(0),
  status: z.enum(['VISIBLE', 'HIDDEN']).default('VISIBLE'),
});
