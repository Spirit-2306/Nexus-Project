import { z } from 'zod';

export const createAssetSchema = z.object({
  name: z.string().min(2).max(100),
  category: z.enum([
    'LAPTOP', 'DESKTOP', 'MONITOR', 'KEYBOARD', 'MOUSE',
    'PHONE', 'TABLET', 'PRINTER', 'NETWORK', 'OTHER'
  ]),
  brand: z.string().optional(),
  model: z.string().optional(),
  serialNumber: z.string().optional(),
  purchaseDate: z.string().optional(),
  purchaseCost: z.number().optional(),
  warrantyExpiry: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export const assignAssetSchema = z.object({
  userId: z.string(),
  notes: z.string().optional(),
});

export const returnAssetSchema = z.object({
  returnCondition: z.enum(['NEW', 'GOOD', 'FAIR', 'POOR']).default('GOOD'),
  notes: z.string().optional(),
});
