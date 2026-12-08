import { Kysely } from 'kysely';
import { Database } from '@infrastructure/db/types/index.ts';
import {
  authorizationRepository,
  type IAuthorizationRepository,
} from '@modules/authorization/authorization.repository.ts';
import db from '@infrastructure/db/index.ts';
import { CreateUserPayload } from '@modules/app/admin/admin.schema.ts';

import {
  SignUpResponse,
  signUpResponseSchema,
} from '@modules/auth/auth.schemas.ts';
import z from 'zod';
import { InfrastructureError } from '@modules/shared/errors.ts';
import {
  type IAuthRepository,
  authRepository,
} from '@modules/auth/auth.repository.ts';
import { randomBytes } from 'node:crypto';

export class AdminService {
  constructor(
    private readonly db: Kysely<Database>,
    private readonly authorizationRepository: IAuthorizationRepository,
    private readonly authRepository: IAuthRepository,
    private readonly validator: {
      signUpResponse: z.ZodType<SignUpResponse>;
    },
  ) {}

  async inviteUser(payload: CreateUserPayload) {
    const trx = await this.db.startTransaction().execute();
    try {
      const userResponseRaw = await this.authRepository.inviteUser(trx, {
        email: payload.email,
        password: randomBytes(32).toString('base64'),
        name: `${payload.firstname} ${payload.lastname}`,
        firstName: payload.firstname,
        lastName: payload.lastname,
      });

      if (!userResponseRaw.ok) {
        await trx.rollback().execute();
        return userResponseRaw;
      }

      const userResponse = this.validator.signUpResponse.safeParse(
        userResponseRaw.value,
      );
      if (!userResponse.success) {
        await trx.rollback().execute();
        return {
          ok: false,
          error: new InfrastructureError(
            'Failed to parse sign up response',
            'AdminService.inviteUser',
          ),
        };
      }

      const roleAllocationResult =
        await this.authorizationRepository.allocateRoleToUser(
          userResponse.data.user.id,
          payload.roleId,
          trx,
        );

      if (!roleAllocationResult.ok) {
        await trx.rollback().execute();
        return roleAllocationResult;
      }

      await trx.commit().execute();
      return { ok: true, value: { success: true } };
    } catch (error) {
      await trx.rollback().execute();
      return {
        ok: false,
        error: new InfrastructureError(
          error instanceof Error ? error.message : 'Failed to invite user',
          'AdminService.inviteUser',
        ),
      };
    }
  }
}

export type IAdminService = AdminService;
export const adminService = new AdminService(
  db,
  authorizationRepository,
  authRepository,
  {
    signUpResponse: signUpResponseSchema,
  },
);
