import { Kysely } from 'kysely';
import { Database } from '@infrastructure/db/types/index.ts';

export class AdminService {
  constructor(private readonly db: Kysely<Database>) {}

  async createUser() {

  }

}
