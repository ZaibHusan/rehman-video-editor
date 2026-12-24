import { z } from 'zod';

export const createFinanceRecordSchema = z.object({
  clientName: z.string().trim().min(1, 'Client name is required.'),
  brandName: z.string().trim().optional().default(''),
  clientPhone: z.string().trim().optional().default(''),
  projectTitle: z.string().trim().min(1, 'Project title is required.'),
  isRegularClient: z.boolean().optional().default(false),
  reelsCount: z.coerce.number().min(0).optional().default(1),
  currency: z.enum(['PKR', 'USD']).optional().default('PKR'),
  totalAmount: z.coerce.number().min(0, 'Total amount must be 0 or greater.'),
  paidAmount: z.coerce.number().min(0).optional().default(0),
  projectDate: z.string().optional(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().trim().optional().default(''),
});

export const updateFinanceRecordSchema = createFinanceRecordSchema.partial();

export const addPaymentSchema = z.object({
  amount: z.coerce.number().positive('Payment amount must be greater than 0.'),
  note: z.string().trim().optional().default(''),
  paidAt: z.string().optional(),
});

export const addVideosSchema = z.object({
  count: z.coerce.number().int().min(1, 'Add at least 1 video.'),
  amountAdded: z.coerce.number().min(0).optional().default(0),
  note: z.string().trim().optional().default(''),
  addedAt: z.string().optional(),
});
