import type {
  FastifyInstance,
  HookHandlerDoneFunction,
  RegisterOptions,
} from 'fastify';
import { SessionMiddleware } from '@modules/auth/session.ts';
import type { PermissionMiddleware } from '@modules/authorization/hasPermison.ts';

function adminRouteFactory(
  session: SessionMiddleware,
  permission: PermissionMiddleware,
) {
  return function (
    instance: FastifyInstance,
    _: RegisterOptions,
    done: HookHandlerDoneFunction,
  ) {};
}
