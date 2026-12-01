<script setup lang="ts">
import CarrotDown from '@vehicle-expenses-tracker/ui-core/app/components/icons/CarrotDown.vue';

const { parent, collapsable } = defineProps<{
  parent: string;
  collapsable: Array<{ name: string; route: string }>;
}>();

const isCollapsed = ref(false);

const r = useRoute();

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value;
}

function nav(route: string) {
  if (route === parent + r.path) return;

  return navigateTo(`${parent}${route}`);
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div
      class="flex items-center rounded-box p-2 cursor-pointer"
      :class="{
        'dark:bg-neutral': r.path.includes(parent),
        'bg-neutral-300': r.path.includes(parent),
        'dark:hover:bg-primary/50': !r.path.includes(parent),
        'hover:bg-neutral-200': !r.path.includes(parent),
      }"
      @click="toggleCollapse"
    >
      <slot name="icon"></slot>
      <div class="flex-1 flex justify-between items-center text-xs pl-2">
        <slot name="label"></slot>
        <CarrotDown
          :class="[
            { 'rotate-180': isCollapsed },
            'transition-all duration-300 ease-in-out',
          ]"
        />
      </div>
    </div>
    <Transition name="fade">
      <div v-show="isCollapsed" class="ml-10 border-l-primary border-l-2 pl-2">
        <div class="overflow-hidden flex flex-col gap-2">
          <div
            @click="nav(item.route)"
            v-for="item in collapsable"
            :key="item.name"
            class="p-2 rounded-box text-xs flex items-center cursor-pointer"
            :class="{
              'dark:bg-neutral': r.path === parent + item.route,
              'bg-neutral-300': r.path === parent + item.route,
              'dark:hover:bg-primary/50': r.path !== parent + item.route,
              'hover:bg-neutral-200': r.path !== parent + item.route,
            }"
          >
            <div class="pl-2">{{ item.name }}</div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-leave-active,
.fade-enter-active {
  transition: all 0.3s ease-in-out;
}
.fade-enter-from,
.fade-leave-to {
  display: grid;
  opacity: 0;
  grid-template-rows: 0fr;
  overflow: hidden;
}

.fade-leave-from,
.fade-enter-to {
  opacity: 1;
  overflow: hidden;
  display: grid;
  grid-template-rows: 1fr;
}
</style>
