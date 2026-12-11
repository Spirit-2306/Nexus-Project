import { z } from 'zod';

export const createTicketSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(5),
  categoryId: z.string().optional(),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).default('MEDIUM'),
});

export const updateTicketSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(5).optional(),
  categoryId: z.string().optional(),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
  status: z.enum(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED']).optional(),
  assigneeId: z.string().nullable().optional(),
});

export const createCommentSchema = z.object({
  content: z.string().min(1),
  isInternal: z.boolean().optional().default(false),
});
