import { z } from "zod";

// Same rules for sign-up and new passwords
const passwordRules = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least one special character");

//  Sign Up
export const signupSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: passwordRules,
});

//  Sign In
export const signinSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

// ── Reset Password
export const resetPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

//  New Password (from the reset email)
export const updatePasswordSchema = z
  .object({
    password: passwordRules,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

//  Change password (from Settings)
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password: passwordRules,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

//  Change email (from Settings). The new one must be different.
export const changeEmailSchema = (currentEmail: string) =>
  z.object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .refine(
        (email) => email.toLowerCase() !== currentEmail.toLowerCase(),
        "That's already your email address",
      ),
  });

//  Types
export type TSignUpSchema = z.infer<typeof signupSchema>;
export type TSignInSchema = z.infer<typeof signinSchema>;
export type TResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
export type TUpdatePasswordSchema = z.infer<typeof updatePasswordSchema>;
export type TChangePasswordSchema = z.infer<typeof changePasswordSchema>;
export type TChangeEmailSchema = z.infer<ReturnType<typeof changeEmailSchema>>;
