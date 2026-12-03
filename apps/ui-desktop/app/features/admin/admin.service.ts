import type { IAdminRepository } from '~/features/admin/admin.repository';
import type { InviteUserInput } from '~/features/admin/admin.schema';
import { z } from 'zod';

export class AdminService {
  constructor(
    private readonly repo: IAdminRepository,
    private readonly validator: {
      inviteUserPayload: z.ZodType<InviteUserInput>;
    },
  ) {}

  async inviteUser(payload: unknown) {
    const parsed = this.validator.inviteUserPayload.safeParse(payload);
    if (!parsed.success) {
      return parsed.error;
    }

    return await this.repo.inviteUser(parsed.data);
  }
}
