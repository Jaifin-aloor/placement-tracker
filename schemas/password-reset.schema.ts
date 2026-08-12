import { z } from "zod";

export const passwordResetRequestSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),
});

export const passwordResetSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type PasswordResetRequestInput = z.infer<
  typeof passwordResetRequestSchema
>;

export type PasswordResetInput = z.infer<typeof passwordResetSchema>;
