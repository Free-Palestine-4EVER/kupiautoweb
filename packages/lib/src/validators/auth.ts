import { z } from 'zod';

export const emailSchema = z.string().email('Invalid email address');

export const passwordSchema = z.string()
  .min(6, 'Password must be at least 6 characters')
  .max(128, 'Password must be less than 128 characters');

export const phoneSchema = z.string()
  .regex(/^\+387\d{8,9}$/, 'Phone number must be in format +387xxxxxxxx');

export const displayNameSchema = z.string()
  .min(2, 'Display name must be at least 2 characters')
  .max(50, 'Display name must be less than 50 characters')
  .regex(/^[a-zA-ZšđčćžŠĐČĆŽ\s]+$/, 'Display name can only contain letters and spaces');

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: passwordSchema,
  displayName: displayNameSchema,
  phone: phoneSchema.optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const phoneAuthSchema = z.object({
  phoneNumber: phoneSchema,
});

export const verificationCodeSchema = z.object({
  verificationCode: z.string()
    .length(6, 'Verification code must be 6 digits')
    .regex(/^\d{6}$/, 'Verification code must contain only numbers'),
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
});

export const updatePasswordSchema = z.object({
  currentPassword: passwordSchema,
  newPassword: passwordSchema,
  confirmNewPassword: passwordSchema,
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "New passwords don't match",
  path: ['confirmNewPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ['newPassword'],
});

export const updateProfileSchema = z.object({
  displayName: displayNameSchema.optional(),
  phone: phoneSchema.optional(),
  location: z.object({
    city: z.string().min(1, 'City is required'),
    country: z.string().default('Bosnia and Herzegovina'),
  }).optional(),
});

export const onboardingSchema = z.object({
  language: z.enum(['bs', 'hr', 'sr', 'en']),
  currency: z.enum(['BAM', 'EUR', 'USD']),
  allowNotifications: z.boolean(),
  allowLocation: z.boolean(),
});

// Type inference
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type SignInFormData = z.infer<typeof signInSchema>;
export type PhoneAuthFormData = z.infer<typeof phoneAuthSchema>;
export type VerificationCodeFormData = z.infer<typeof verificationCodeSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type OnboardingFormData = z.infer<typeof onboardingSchema>;