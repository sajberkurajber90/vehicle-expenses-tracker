import z from 'zod';

export const createUserSchema = z.object({
  email: z.email().nonempty(),
  firstname: z.string().min(2, 'At least 2 characters'),
  lastname: z.string().min(2, 'At least 2 characters'),
  roleId: z.number('Role id is required').int().positive(),
});

export const createUserResponseSchema = z.object({
  success: z.boolean(),
});

export type CreateUserPayload = z.infer<typeof createUserSchema>;
export type CreateUserResponse = z.infer<typeof createUserResponseSchema>;
