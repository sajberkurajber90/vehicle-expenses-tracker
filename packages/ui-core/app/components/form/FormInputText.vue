<script setup lang="ts">
const model = defineModel<string>();
const { disabled = false } = defineProps<{
  type: 'text' | 'email' | 'password';
  placeholder: string;
  isFocused: boolean;
  errorMessage: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  focus: [];
  blur: [];
  keyup: [e: KeyboardEvent];
}>();
</script>

<template>
  <div>
    <label class="floating-label">
      <span :class="{ 'text-error': errorMessage }">{{ placeholder }}</span>
      <input
        v-model="model"
        :type="type"
        :placeholder="placeholder"
        class="input w-full"
        @keyup="emit('keyup', $event)"
        @focus="emit('focus')"
        @blur="emit('blur')"
        :class="{
          'text-error': errorMessage,
          'input-error': errorMessage,
          'input-primary': !errorMessage && isFocused,
        }"
      />
    </label>
    <p :class="{ 'text-error': errorMessage }" class="label text-xs">
      {{ errorMessage }}
    </p>
  </div>
</template>

<style scoped></style>
