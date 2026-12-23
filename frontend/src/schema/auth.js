import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .min(2, "Email must be at least 2 characters long.")
    .max(44, "Email must be at most 254 characters long."),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Password must be at most 72 characters long."),
});

export const createManagerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters long.")
    .max(100, "Name must be at most 100 characters long."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email must be at most 254 characters long.")
    .transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(72, "Password must be at most 72 characters long."),
});

export const updateAdminSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email must be at most 254 characters long."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(72, "Password must be at most 72 characters long."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "The passwords do not match.",
    path: ["confirmPassword"],
  });
