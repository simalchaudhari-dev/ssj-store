import { z } from "zod";

/* Request validation. The rules mirror the forms in the website, so both sides agree. */
const name = z.string().trim().min(2, "Enter your full name").max(80, "Name is too long");
const email = z.string().trim().toLowerCase().max(254, "Email is too long").pipe(z.email("Enter a valid email address"));
const phone = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");
const password = z.string().min(8, "Use at least 8 characters with letters and numbers").max(128, "Password is too long")
  .refine((p) => /[A-Za-z]/.test(p) && /\d/.test(p), "Use at least 8 characters with letters and numbers");

export const registerSchema = z.object({ name, email, phone, password });

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or mobile number").max(254).transform((s) => s.toLowerCase()),
  password: z.string().min(1, "Enter your password").max(128),
  remember: z.boolean().optional().default(false),
});

export const profileSchema = z.object({
  name,
  email,
  phone,
  address: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  pincode: z.string().trim().regex(/^(\d{6})?$/, "Pincode must be 6 digits").optional().default(""),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(128),
  newPassword: password,
});

export const forgotSchema = z.object({ email });

export const verifyCodeSchema = z.object({
  email,
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

/** Either the 6-digit `code` itself, or the `resetToken` handed out by /verify-code. */
export const resetSchema = z.object({
  email,
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code").optional(),
  resetToken: z.string().trim().min(10).max(100).optional(),
  password,
}).refine((d) => d.code || d.resetToken, { message: "Enter the 6-digit code", path: ["code"] });

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "Enter the username").max(80),
  password: z.string().min(1, "Enter the password").max(200),
});
