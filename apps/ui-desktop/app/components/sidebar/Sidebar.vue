<script setup lang="ts">
import { useAuthStore } from '~/features/auth/auth.store';
import { useUserStore } from '~/features/user/user.store';
import SidebarItem from '~/components/sidebar/SidebarItem.vue';
import SidebarLogout from '~/components/sidebar/SidebarLogout.vue';
import ToggleThema from '@vehicle-expenses-tracker/ui-core/app/components/ToggleThema.vue';
import User from '@vehicle-expenses-tracker/ui-core/app/components/icons/User.vue';
import Home from '@vehicle-expenses-tracker/ui-core/app/components/icons/Home.vue';
import SidebarCollapsableItem from '~/components/sidebar/SidebarCollapsableItem.vue';
import { useAuthorizationStore } from '~/features/authorization/authorization.store';

const { sessionUser } = storeToRefs(useAuthStore());
const { sessionRole } = storeToRefs(useAuthorizationStore());
const { logout: sessionLogout } = useAuthStore();
const { userSettings } = storeToRefs(useUserStore());
const { syncTheme } = useUserStore();
const { setTransition } = useAppState();
const { delay } = useDelay();
//
async function logout() {
  setTransition(true);
  await sessionLogout();
  await delay(1500);
  await navigateTo('/login');
  setTransition(false);
}

const adminRoutes = computed(() => {
  if (sessionRole.value?.name === 'admin') {
    return [
      { name: 'Profile', route: '/profile' },
      { name: 'Users', route: '/users' },
      { name: 'Invite user', route: '/invite-user' },
    ];
  }

  if (sessionRole.value?.name === 'user') {
    return [{ name: 'Profile', route: '/profile' }];
  }
  return [];
});

async function toggleTheme(theme: 'light' | 'dark' | 'system') {
  if (sessionUser.value && userSettings.value) {
    await syncTheme({
      id: userSettings.value.id,
      userId: sessionUser.value.id,
      theme,
    });
  }
}
</script>

<template>
  <aside class="h-full w-64">
    <div
      class="w-64 h-full rounded transition-[width] duration-500 ease-in-out top-0 p-4 bg-base-200 border-primary border-2"
    >
      <div class="h-full flex flex-col">
        <div class="flex-1">
          <ToggleThema
            v-show="userSettings !== null"
            @update-theme="toggleTheme"
          />
          <div class="divider divider-primary"></div>
          <div class="flex flex-col gap-2">
            <SidebarCollapsableItem parent="/admin" :collapsable="adminRoutes">
              <template v-slot:icon>
                <User />
              </template>
              <template v-slot:label>
                <div>Admin</div>
              </template>
            </SidebarCollapsableItem>
            <SidebarItem route="/">
              <template v-slot:icon>
                <Home />
              </template>
              <template v-slot:label>
                <div class="">Home</div>
              </template>
            </SidebarItem>
          </div>
        </div>
        <div class="divider divider-primary"></div>
        <SidebarLogout
          :first-name="sessionUser?.firstName ?? null"
          :last-name="sessionUser?.lastName ?? null"
          @logout="logout"
        />
      </div>
    </div>
  </aside>
</template>

<style scoped></style>
