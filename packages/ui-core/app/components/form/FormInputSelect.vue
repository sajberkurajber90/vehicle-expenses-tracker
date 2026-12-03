<script setup lang="ts">
const model = defineModel<number | null>();

const { disabled = false } = defineProps<{
  placeholder: string;
  isFocused: boolean;
  errorMessage: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  focus: [];
  blur: [];
}>();
</script>

<template>
  <div>
    <label
      class="select"
      :class="{
        'select-primary': !errorMessage && isFocused,
        'select-error': errorMessage,
      }"
    >
      <span class="label" :class="{ 'text-error': errorMessage }">{{
        placeholder
      }}</span>
      <select @click="emit('focus')" @focusout="emit('blur')" v-model="model">
        <slot></slot>
      </select>
    </label>
    <p class="label text-xs" :class="{ 'text-error': errorMessage }">
      {{ errorMessage }}
    </p>
  </div>
</template>

<style scoped></style>
