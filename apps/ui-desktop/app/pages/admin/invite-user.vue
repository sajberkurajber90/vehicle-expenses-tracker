<script setup lang="ts">
import { useAuthorizationStore } from '~/features/authorization/authorization.store';

definePageMeta({
  appState: 'authenticated',
  roles: ['admin'],
});

const { availableRoles } = storeToRefs(useAuthorizationStore());
const { getAvailableRoles } = useAuthorizationStore();

const { data, pending: loading } = await useAsyncData(
  'availableRoles',
  async () => {
    if (!availableRoles.value) {
      return await getAvailableRoles();
    }
    return null;
  },
);
</script>

<template>
  <div
    class="w-full h-full flex items-center justify-center"
    :class="{ skeleton: loading }"
  >
    <div v-if="!loading" class="w-120">
      <h2 class="text-xl font-bold w-full">Invite User</h2>
      <p class="text-xs w-full mb-4">
        Register and send an invitation to the new user
      </p>
      <div class="grid grid-cols-2 gap-x-4 place-items-end items-start">
        <div class="w-full">
          <label class="floating-label">
            <span :class="{ 'text-error': false }">Firstname</span>
            <input
              type="text"
              placeholder="Firstname"
              class="input"
              :class="{
                'text-error': false,
                'input-error': false,
                'input-primary': false,
              }"
            />
          </label>
          <p :class="{ 'text-error': false }" class="label text-xs"></p>
        </div>
        <div class="w-full">
          <label class="floating-label">
            <span :class="{ 'text-error': false }">Lastname</span>
            <input
              type="text"
              placeholder="Lastname"
              class="input"
              :class="{
                'text-error': false,
                'input-error': false,
                'input-primary': false,
              }"
            />
          </label>
          <p :class="{ 'text-error': false }" class="label text-xs"></p>
        </div>
        <div class="w-full">
          <label class="floating-label">
            <span :class="{ 'text-error': false }">Email</span>
            <input
              type="email"
              placeholder="Email"
              class="input"
              :class="{
                'text-error': false,
                'input-error': false,
                'input-primary': false,
              }"
            />
          </label>
          <p :class="{ 'text-error': false }" class="label text-xs"></p>
        </div>
        <div class="w-full">
          <label class="select">
            <span class="label">Roles</span>
            <select>
              <option disabled selected>Pick the role</option>
              <option
                v-for="role in availableRoles"
                :key="role.id"
                :value="role.id"
              >
                {{ role.name }}
              </option>
            </select>
          </label>
          <p class="label text-xs"></p>
        </div>
        <div></div>
        <button class="btn btn-primary w-fit">Invite</button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
