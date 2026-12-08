import type {
  FastifyInstance,
  HookHandlerDoneFunction,
  RegisterOptions,
} from 'fastify';
import z from 'zod';
import session, { SessionMiddleware } from '@modules/auth/session.ts';
import hasPermission, {
  PermissionMiddleware,
} from '@modules/authorization/hasPermison.ts';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import {
  adminService,
  IAdminService,
} from '@modules/app/admin/admin.service.ts';
import {
  CreateUserPayload,
  createUserSchema,
} from '@modules/app/admin/admin.schema.ts';

function adminRouteFactory(
  session: SessionMiddleware,
  permission: PermissionMiddleware,
  service: IAdminService,
  bodySchema: {
    createUserSchema: z.ZodType<CreateUserPayload>;
  },
) {
  return function (
    instance: FastifyInstance,
    _: RegisterOptions,
    done: HookHandlerDoneFunction,
  ) {
    const base = instance
      .decorateRequest('user', null)
      .withTypeProvider<ZodTypeProvider>()
      .addHook('onRequest', session);

    base.post(
      '/invite-user',
      {
        schema: {
          body: bodySchema.createUserSchema,
        },
        preHandler: permission('create', 'user'),
      },
      async (request, reply) => {
        const response = await service.inviteUser(request.body);

        await reply.send(response.ok ? response.value : response.error);
      },
    );

    done();
  };
}
export default adminRouteFactory(session, hasPermission, adminService, {
  createUserSchema: createUserSchema,
});
