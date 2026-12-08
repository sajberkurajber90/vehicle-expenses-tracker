import { z } from 'zod';
import { type ApiError } from '~/utils/error';
import type { Result } from '~/utils/result';
import type {
  InviteUserInput,
  InviteUserResponse,
} from '~/features/admin/admin.schema';
type APIFetch = typeof $fetch;
export class AdminRepository {
  constructor(
    private readonly f: APIFetch,
    private readonly toApiError: (err: unknown) => ApiError,
    private readonly responseValidator: {
      inviteUserResponseSchema: z.ZodType<InviteUserResponse>;
    },
  ) {}

  async inviteUser(
    payload: InviteUserInput,
  ): Promise<Result<InviteUserResponse> | ApiError> {
    try {
      const response = await this.f<unknown>('/admin/invite-user', {
        method: 'POST',
        body: payload,
      });

      const parsed =
        this.responseValidator.inviteUserResponseSchema.safeParse(response);
      if (!parsed.success) {
        return {
          kind: 'response-parse',
          message: 'Failed to parse invite user response',
          issues: z.flattenError(parsed.error).fieldErrors,
        };
      }
      return {
        data: parsed.data,
      };
    } catch (e: unknown) {
      return this.toApiError(e);
    }
  }
}

export type IAdminRepository = AdminRepository;
