<script setup lang="ts">
const { firstName, lastName } = defineProps<{
  firstName: string | null;
  lastName: string | null;
}>();

const emit = defineEmits<{
  (e: 'logout'): void;
}>();
</script>

<template>
  <div class="flex items-center">
    <div
      class="w-10 h-10 rounded-full bg-primary flex text-white justify-center items-center"
    >
      <div>{{ firstName?.[0] }}</div>
      <div>{{ lastName?.[0] }}</div>
    </div>
    <div class="flex-1">
      <div class="pl-2 flex justify-between items-end">
        <div class="text-xs">
          {{ firstName }} <br />
          {{ lastName }}
        </div>
        <button class="btn btn-primary btn-xs" @click="emit('logout')">
          Logout
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
