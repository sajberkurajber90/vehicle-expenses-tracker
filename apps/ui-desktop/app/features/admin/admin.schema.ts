import { z } from 'zod';
export const inviteUserInputSchema = z.object({
  email: z.email().nonempty(),
  firstname: z.string().min(2, 'At least 2 characters'),
  lastname: z.string().min(2, 'At least 2 characters'),
  roleId: z.number('Role is required').int().positive(),
});

export const inviteUserResponseSchema = z.object({
  success: z.boolean(),
});

export type InviteUserInput = z.infer<typeof inviteUserInputSchema>;
export type InviteUserResponse = z.infer<typeof inviteUserResponseSchema>;
