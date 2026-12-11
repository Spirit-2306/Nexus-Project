import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  title: z.string().optional(),
  role: z.enum(['EMPLOYEE', 'IT_SUPPORT', 'IT_ADMIN', 'MANAGEMENT']),
  departmentId: z.string().optional(),
  phone: z.string().optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  phone: z.string().optional(),
  role: z.enum(['EMPLOYEE', 'IT_SUPPORT', 'IT_ADMIN', 'MANAGEMENT']).optional(),
  departmentId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});
