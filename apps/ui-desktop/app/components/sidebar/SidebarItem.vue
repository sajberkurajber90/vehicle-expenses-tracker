<script setup lang="ts">
const { route } = defineProps<{
  route: string;
}>();

const r = useRoute();

function nav(route: string) {
  if (route === r.path) return;

  return navigateTo(route);
}
</script>

<template>
  <div
    @click="() => nav(route)"
    class="flex items-center rounded-box p-2 cursor-pointer"
    :class="{
      'dark:bg-neutral': r.path === route,
      'bg-neutral-300': r.path === route,
      'dark:hover:bg-primary/50': r.path !== route,
      'hover:bg-neutral-200': r.path !== route,
    }"
  >
    <slot name="icon"> </slot>
    <div class="flex-1 text-xs pl-2">
      <slot name="label"> </slot>
    </div>
  </div>
</template>

<style scoped></style>
