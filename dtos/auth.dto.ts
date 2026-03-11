import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email('Invalid email format'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email format'),
        password: z.string().min(1, 'Password is required'),
    }),
});

export const verifyOTPSchema = z.object({
    body: z.object({
        userId: z.string().uuid('Invalid user ID'),
        otp: z.number().min(100000, 'OTP must be 6 digits').max(999999, 'OTP must be 6 digits'),
    }),
});

export const completeRegistrationSchema = z.object({
    params: z.object({
        userId: z.string().uuid('Invalid user ID'),
    }),
    body: z.object({
        phone: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        street: z.string().optional(),
        pincode: z.string().optional(),
        address_line_1: z.string().optional(),
        address_line_2: z.string().optional(),
    }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Invalid user ID'),
    otp: z.number().min(100000, 'OTP must be 6 digits').max(999999, 'OTP must be 6 digits'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});