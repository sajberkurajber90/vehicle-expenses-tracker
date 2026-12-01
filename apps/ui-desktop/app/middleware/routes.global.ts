import { useAppState } from '~/composables/useAppState';
import { useAuthorizationStore } from '~/features/authorization/authorization.store';

export default defineNuxtRouteMiddleware(async (to, from) => {
  const { appState } = useAppState();
  const { sessionRole } = storeToRefs(useAuthorizationStore());

  const requiredRoles = to.meta.roles ?? [];
  const requiredState = to.meta.appState ?? 'authenticated';

  // compare current app state with the required state for the route
  if (appState.value !== requiredState) {
    return navigateTo(policies[appState.value].redirectTo);
  }

  // compare current session role with the required roles for the route
  if(requiredRoles && requiredRoles.length > 0) {
    if (!sessionRole.value) {
      return;
    }

    if(!requiredRoles.includes(sessionRole.value.name)) {
       // redirect to index page
       return navigateTo(policies[appState.value].redirectTo);
    }
  }
});
