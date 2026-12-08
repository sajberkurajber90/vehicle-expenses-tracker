import { pool } from '@infrastructure/db/index.ts';
import { betterAuth } from 'better-auth';
import { redis } from '@infrastructure/redis/index.ts';
import {
  disableSignUp,
  appRegisterComplete,
  initialSignUp,
} from './auth.services.ts';
import { BetterAuthSharedOptions, sharedOptions } from './config.options.ts';
import { sendMail } from '@infrastructure/mail/index.ts';
import { Kysely } from 'kysely';
import { Database } from '@infrastructure/db/types/index.ts';

const auth = betterAuth({
  plugins: [disableSignUp, appRegisterComplete, initialSignUp],
  database: pool,
  secret: sharedOptions.secret,
  basePath: sharedOptions.basePath,
  baseURL: sharedOptions.baseURL,
  trustedOrigins: [
    `https://${process.env.BASE_URL}`,
    `https://${process.env.UI_MOBILE_PREFIX}.${process.env.BASE_URL}`,
  ],
  secondaryStorage: {
    get: async (key) => {
      return await redis.get(key);
    },
    getAndDelete: async (key) => {
      return await redis.getDel(key);
    },
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(key, value, { EX: ttl });
      else await redis.set(key, value);
    },
    async increment(key, ttl) {
      if (!Number.isInteger(ttl) || ttl <= 0) {
        throw new TypeError('Redis increment TTL must be a positive integer');
      }
      const [value] = await redis
        .multi()
        .incr(key)
        .expire(key, ttl, 'NX')
        .execTyped();
      return value;
    },
    delete: async (key) => {
      await redis.del(key);
    },
  },
  user: sharedOptions.user,
  session: {
    modelName: 'sessions',
    fields: {
      userId: 'user_id',
      expiresAt: 'expires_at',
      ipAddress: 'ip_address',
      userAgent: 'user_agent',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
  account: sharedOptions.account,
  verification: {
    modelName: 'verifications',
    fields: {
      expiresAt: 'expires_at',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  },
  emailAndPassword: {
    ...sharedOptions.emailAndPassword,
    sendResetPassword: async ({ user, url, token }, request) => {
      const redirectTo = `https://${process.env.BASE_URL}/verify-email/reset-password?token=${token}`;
      await sendMail(
        user.email,
        'Reset your password',
        `<h2>Dear ${user.name},</h2>
               <p>Please verify your email by clicking the following link: <a href="${redirectTo}">Verify</a></p>`,
      );
    },
  },
  emailVerification: sharedOptions.emailVerification,
  advanced: {
    crossSubDomainCookies: {
      enabled: true,
      domain: `${process.env.BASE_URL}`,
    },
    useSecureCookies: true,
    defaultCookieAttributes: {
      sameSite: 'none',
      secure: true,
      httpOnly: true,
    },
    database: sharedOptions.advanced.database,
  },
});

export function betterAuthTransactionClientFactory(
  options: BetterAuthSharedOptions,
) {
  return function (trx: Kysely<Database>) {
    return betterAuth({
      database: { db: trx.withoutPlugins(), type: 'postgres' },
      secret: options.secret,
      basePath: options.basePath,
      baseURL: options.baseURL,
      emailVerification: options.emailVerification,
      emailAndPassword: options.emailAndPassword,
      user: options.user,
      account: options.account,
      advanced: {
        database: options.advanced.database,
      },
    });
  };
}

export type BetterAuthClient = typeof auth;
export type BetterAuthTransactionClient = ReturnType<
  typeof betterAuthTransactionClientFactory
>;
export default auth;
