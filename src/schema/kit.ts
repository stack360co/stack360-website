import { z } from 'zod';
import { MTD_CLIENT_RANGES } from '@/constants/mtd-kit';
import { contactSchema } from '@/schema/contact';

/** Empty strings from the form count as "not given". */
const optional = <T extends z.ZodType>(schema: T) => schema.optional().or(z.literal(''));

/**
 * The MTD client-chasing kit request: the contact form's email rule, plus the name and practice
 * when the #kit form sends them. The first screen's card sends the email only (3 Dec 2026).
 */
export const kitSchema = z.object({
  name: optional(contactSchema.shape.name),
  email: contactSchema.shape.email,
  company: optional(
    z
      .string()
      .trim()
      .min(2, 'Please enter your practice name.')
      .max(120, 'Please shorten your practice name.')
  ),
  mtdClients: z.enum(MTD_CLIENT_RANGES).optional().or(z.literal('')),
});

export type KitFormData = z.infer<typeof kitSchema>;
