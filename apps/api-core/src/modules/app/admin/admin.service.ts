import { Kysely } from 'kysely';
import { Database } from '@infrastructure/db/types/index.ts';
import { type IAuthorizationRepository } from '@modules/authorization/authorization.repository.ts';

export class AdminService {
  constructor(
    private readonly db: Kysely<Database>,
    private readonly authorizationRepository: IAuthorizationRepository,
  ) {}

  async inviteUser() {}
}
