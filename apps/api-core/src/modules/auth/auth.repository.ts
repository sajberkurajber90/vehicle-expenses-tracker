import { Kysely } from 'kysely';
import { Database } from '@infrastructure/db/types/index.ts';
import { APIError } from 'better-auth';
import db from '@infrastructure/db/index.ts';
import { SignUpRequest } from './auth.schemas.ts';
import {
  BetterAuthTransactionClient,
  betterAuthTransactionClientFactory,
} from '@modules/auth/config.ts';
import { InfrastructureError } from '@modules/shared/errors.ts';
import { Result } from '@modules/shared/result.ts';
import { sharedOptions } from '@modules/auth/config.options.ts';

export class AuthRepository {
  constructor(
    private readonly db: Kysely<Database>,
    private readonly betteAuthClientTransaction: BetterAuthTransactionClient,
    private readonly _secret: string | undefined,
  ) {}
  async initialize(
    body: SignUpRequest,
    trx: Kysely<Database>,
  ): Promise<Result<unknown, InfrastructureError>> {
    try {
      return {
        ok: true,
        value: await this.betteAuthClientTransaction(trx).api.signUpEmail({
          body,
        }),
      };
    } catch (error: unknown) {
      return {
        ok: false,
        error: new InfrastructureError(
          error instanceof APIError
            ? (error.body?.message ??
                'BETTER AUTH INTERNAL ERROR: ' + error.message)
            : 'Failed to sign up user',
          'AuthRepository.initialize',
        ),
      };
    }
  }

  async inviteUser(
    trx: Kysely<Database>,
    payload: SignUpRequest,
  ): Promise<Result<unknown, InfrastructureError>> {
    try {
      const client = this.betteAuthClientTransaction(trx);
      return {
        ok: true,
        value: await client.api.signUpEmail({ body: payload }),
      };
    } catch (e) {
      return {
        ok: false,
        error: new InfrastructureError(
          e instanceof APIError
            ? (e.body?.message ?? 'BETTER AUTH INTERNAL ERROR: ' + e.message)
            : 'Failed to invite user',
          'AuthRepository.inviteUser',
        ),
      };
    }
  }

  get secret() {
    if (!this._secret) {
      throw new InfrastructureError(
        'Secret is not defined',
        'AuthRepository.secret',
      );
    }
    return this._secret;
  }
}

export type IAuthRepository = AuthRepository;
export const authRepository = new AuthRepository(
  db,
  betterAuthTransactionClientFactory(sharedOptions),
  sharedOptions.secret,
);
