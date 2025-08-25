import { z } from 'zod';

export const CreateUserSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .regex(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Email is invalid'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const UpdateUserSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .regex(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Email is invalid'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
});

export const LoginRequestSchema = z.object({
    email: z
        .string()
        .regex(/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Email is invalid'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
