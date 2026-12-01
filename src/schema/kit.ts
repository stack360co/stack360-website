import { z } from 'zod';
import { MTD_CLIENT_RANGES } from '@/constants/mtd-kit';
import { contactSchema } from '@/schema/contact';

/** The MTD client-chasing kit request: the contact form's name and email rules, plus the practice. */
export const kitSchema = z.object({
  name: contactSchema.shape.name,
  email: contactSchema.shape.email,
  company: z
    .string()
    .trim()
    .min(2, 'Please enter your practice name.')
    .max(120, 'Please shorten your practice name.'),
  mtdClients: z.enum(MTD_CLIENT_RANGES).optional().or(z.literal('')),
});

export type KitFormData = z.infer<typeof kitSchema>;
