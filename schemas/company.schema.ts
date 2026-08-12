import { z } from "zod";

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .transform((value) => (value === undefined ? undefined : value || null));

const optionalWebsite = z
  .union([z.string().trim().url("Invalid website URL"), z.literal("")])
  .optional()
  .transform((value) => (value === undefined ? undefined : value || null));

export const companyCreateSchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(120),
  industry: optionalText(120),
  website: optionalWebsite,
  notes: optionalText(2_000),
});

export const companyUpdateSchema = companyCreateSchema
  .partial()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    "At least one field is required",
  );

export const companyQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => value || undefined),
});

export const companyIdSchema = z.object({
  id: z.string().cuid("Invalid company id"),
});

export type CompanyCreateInput = z.infer<typeof companyCreateSchema>;
export type CompanyUpdateInput = z.infer<typeof companyUpdateSchema>;
export type CompanyQueryInput = z.infer<typeof companyQuerySchema>;
