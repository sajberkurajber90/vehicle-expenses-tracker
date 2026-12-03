import { z } from 'zod';
import { type ApiError } from '~/utils/error';
import type { Result } from '~/utils/result';
import type { InviteUserInput } from '~/features/admin/admin.schema';
type APIFetch = typeof $fetch;
export class AdminRepository {
  constructor(
    private readonly f: APIFetch,
    private readonly toApiError: (err: unknown) => ApiError,
  ) {}

  async inviteUser(payload: InviteUserInput) {
    try {
      const response = await this.f<unknown>('/api/admin/invite-user', {
        method: 'POST',
        body: payload,
      });
      return {
        ok: true,
        data: response as unknown,
      };
    } catch (e: unknown) {
      return this.toApiError(e);
    }
  }
}

export type IAdminRepository = AdminRepository;
