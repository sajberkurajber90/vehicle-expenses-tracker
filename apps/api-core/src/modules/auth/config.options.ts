import type { ModelNames } from 'better-auth';

export const sharedOptions = {
  secret: process.env.BETTER_AUTH_SECRET,
  basePath: '/auth',
  baseURL: `https://${process.env.API_PREFIX}.${process.env.BASE_URL}`,
  trustedOrigins: [
    `https://${process.env.BASE_URL}`,
    `https://${process.env.UI_MOBILE_PREFIX}.${process.env.BASE_URL}`,
  ],
  emailVerification: {
    sendOnSignIn: false,
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordChange: true,
  },
  advanced: {
    database: {
      // generate uuid only for non-user tabel
      generateId: (options: {
        model: ModelNames;
        size?: number | undefined;
      }) => {
        if (options.model === 'users' || options.model === 'user') {
          return false;
        }

        return crypto.randomUUID();
      },
    },
  },
  user: {
    modelName: 'users',
    fields: {
      emailVerified: 'email_verified',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    additionalFields: {
      firstName: {
        type: 'string',
        required: true,
        input: true,
        maxLength: 50,
        fieldName: 'firstname',
      },
      lastName: {
        type: 'string',
        required: true,
        input: true,
        maxLength: 50,
        fieldName: 'lastname',
      },
      deletedAt: {
        type: 'date',
        required: false,
        input: false,
        fieldName: 'deleted_at',
      },
    },
  },
  account: {
    modelName: 'accounts',
    fields: {
      userId: 'user_id',
      accountId: 'account_id',
      providerId: 'provider_id',
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
      accessTokenExpiresAt: 'access_token_expires_at',
      refreshTokenExpiresAt: 'refresh_token_expires_at',
      idToken: 'id_token',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
} as const;

export type BetterAuthSharedOptions = typeof sharedOptions;
