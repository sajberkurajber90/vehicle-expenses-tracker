import { z } from 'zod';
export const inviteUserInputSchema = z.object({
  email: z.email().nonempty(),
  firstname: z.string().min(2, 'At least 2 characters'),
  lastname: z.string().min(2, 'At least 2 characters'),
  role_id: z.number('Role is required').int().positive(),
});

export type InviteUserInput = z.infer<typeof inviteUserInputSchema>;
