import {
  inviteUserInputSchema,
  inviteUserResponseSchema,
} from '~/features/admin/admin.schema';
import { toApiError } from '~/utils/error';
import { useAuthStore } from '~/features/auth/auth.store';
import { AdminRepository } from '~/features/admin/admin.repository';
import { AdminService } from '~/features/admin/admin.service';

export const useAdminStore = defineStore('admin', () => {
  const { fetch } = useAPI();
  const service = new AdminService(
    new AdminRepository(fetch, toApiError, {
      inviteUserResponseSchema,
    }),
    {
      inviteUserPayload: inviteUserInputSchema,
    },
  );

  const authStore = useAuthStore();
  authStore.$subscribe(async (mutation, state) => {
    if (!state.sessionUser) {
      await cleanUpOnLogout();
    }
  });

  async function inviteUser(input: unknown) {
    const result = await service.inviteUser(input);

    if ('data' in result) {
      return null;
    }

    return result;
  }

  async function cleanUpOnLogout() {}

  return {
    inviteUser,
  };
});
