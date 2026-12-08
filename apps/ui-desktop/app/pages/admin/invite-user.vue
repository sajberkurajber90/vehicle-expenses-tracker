<script setup lang="ts">
import { useAuthorizationStore } from '~/features/authorization/authorization.store';
import {
  type InviteUserInput,
  inviteUserInputSchema,
} from '~/features/admin/admin.schema';
import { z, ZodError } from 'zod';
import FormInputText from '@vehicle-expenses-tracker/ui-core/app/components/form/FormInputText.vue';
import FormInputSelect from '@vehicle-expenses-tracker/ui-core/app/components/form/FormInputSelect.vue';
import { useAdminStore } from '~/features/admin/admin.store';
import XMark from '@vehicle-expenses-tracker/ui-core/app/components/icons/XMark.vue';
import Check from '@vehicle-expenses-tracker/ui-core/app/components/icons/Check.vue';

definePageMeta({
  appState: 'authenticated',
  roles: ['admin'],
});

type Field = 'firstname' | 'lastname' | 'email' | 'role';

const { availableRoles } = storeToRefs(useAuthorizationStore());
const { getAvailableRoles } = useAuthorizationStore();
const { inviteUser } = useAdminStore();
const { delay } = useDelay();

const { data, pending: loading } = await useAsyncData(
  'availableRoles',
  async () => {
    if (!availableRoles.value) {
      return await getAvailableRoles();
    }
    return null;
  },
);

const submitState = ref<'idle' | 'submitting' | 'success' | 'error'>('idle');

const inputForm = reactive<
  Omit<InviteUserInput, 'roleId'> & { roleId: number | null }
>({
  firstname: '',
  lastname: '',
  email: '',
  roleId: null,
});

const errorMessage = reactive({
  firstname: '',
  lastname: '',
  email: '',
  role: '',
  submit: '',
});

const focusedFields = reactive({
  firstname: false,
  lastname: false,
  email: false,
  role: false,
});

const touchedFields = reactive({
  firstname: false,
  lastname: false,
  email: false,
  role: false,
});

function validate(field: Field) {
  switch (field) {
    case 'firstname':
      const firstnameValidation = inviteUserInputSchema
        .pick({
          firstname: true,
        })
        .safeParse({ firstname: inputForm.firstname });
      if (!firstnameValidation.success) {
        errorMessage.firstname =
          z.flattenError(firstnameValidation.error).fieldErrors
            .firstname?.[0] ?? 'Invalid firstname';
      } else {
        errorMessage.firstname = '';
      }
      break;
    case 'lastname':
      const lastnameValidation = inviteUserInputSchema
        .pick({
          lastname: true,
        })
        .safeParse({ lastname: inputForm.lastname });
      if (!lastnameValidation.success) {
        errorMessage.lastname =
          z.flattenError(lastnameValidation.error).fieldErrors.lastname?.[0] ??
          'Invalid lastname';
      } else {
        errorMessage.lastname = '';
      }
      break;
    case 'email':
      const emailValidation = inviteUserInputSchema
        .pick({
          email: true,
        })
        .safeParse({ email: inputForm.email });
      if (!emailValidation.success) {
        errorMessage.email =
          z.flattenError(emailValidation.error).fieldErrors.email?.[0] ??
          'Invalid email';
      } else {
        errorMessage.email = '';
      }
      break;
    case 'role':
      const roleValidation = inviteUserInputSchema
        .pick({
          roleId: true,
        })
        .safeParse({ roleId: inputForm.roleId });
      if (!roleValidation.success) {
        errorMessage.role =
          z.flattenError(roleValidation.error).fieldErrors.roleId?.[0] ??
          'Invalid role';
      } else {
        errorMessage.role = '';
      }
      break;
  }
}

function resetInputForm() {
  inputForm.firstname = '';
  inputForm.lastname = '';
  inputForm.email = '';
  inputForm.roleId = null;
  Object.keys(errorMessage).forEach((key) => {
    errorMessage[key as Field | 'submit'] = '';
  });
  Object.keys(focusedFields).forEach((key) => {
    focusedFields[key as Field] = false;
  });
  Object.keys(touchedFields).forEach((key) => {
    touchedFields[key as Field] = false;
  });
}

function onBlur(field: Field): void {
  switch (field) {
    case 'firstname':
      focusedFields.firstname = false;
      if (!touchedFields.firstname) touchedFields.firstname = true;
      validate(field);
      break;
    case 'lastname':
      focusedFields.lastname = false;
      if (!touchedFields.lastname) touchedFields.lastname = true;
      validate(field);
      break;
    case 'email':
      focusedFields.email = false;
      if (!touchedFields.email) touchedFields.email = true;
      validate(field);
      break;
    case 'role':
      focusedFields.role = false;
      if (!touchedFields.role) touchedFields.role = true;
      validate(field);
      break;
  }
}

function onFocus(field: Field): void {
  switch (field) {
    case 'firstname':
      focusedFields.firstname = true;
      break;
    case 'lastname':
      focusedFields.lastname = true;
      break;
    case 'email':
      focusedFields.email = true;
      break;
    case 'role':
      focusedFields.role = true;
      break;
  }
}

async function submitForm() {
  submitState.value = 'submitting';
  Object.keys(touchedFields).forEach((key) => {
    touchedFields[key as Field] = true;
  });

  errorMessage.submit = '';

  const response = await inviteUser(inputForm);

  if (response instanceof ZodError) {
    const { firstname, lastname, email, roleId } =
      z.flattenError(response).fieldErrors;
    errorMessage.firstname = firstname?.[0] ?? '';
    errorMessage.lastname = lastname?.[0] ?? '';
    errorMessage.email = email?.[0] ?? '';
    errorMessage.role = roleId?.[0] ?? '';
    return;
  }

  if (response === null) {
    submitState.value = 'success';
    resetInputForm();
    await delay(1000);
    submitState.value = 'idle';
    return;
  }

  if ('kind' in response) {
    submitState.value = 'error';
    errorMessage.submit = 'Server error, please try again later';
    return;
  }

  submitState.value = 'idle';
}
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
      <div class="grid grid-cols-2 gap-x-4 gap-y-4 place-items-end items-start">
        <FormInputText
          class="w-full"
          type="text"
          placeholder="Firstname"
          :isFocused="focusedFields.firstname"
          :errorMessage="errorMessage.firstname"
          @blur="onBlur('firstname')"
          v-model="inputForm.firstname"
          @keyup="touchedFields.firstname ? validate('firstname') : null"
          @focus="onFocus('firstname')"
        />
        <FormInputText
          class="w-full"
          type="text"
          placeholder="Lastname"
          :isFocused="focusedFields.lastname"
          :errorMessage="errorMessage.lastname"
          @blur="onBlur('lastname')"
          v-model="inputForm.lastname"
          @keyup="touchedFields.lastname ? validate('lastname') : null"
          @focus="onFocus('lastname')"
        />
        <FormInputText
          class="w-full"
          type="email"
          placeholder="Email"
          :isFocused="focusedFields.email"
          :errorMessage="errorMessage.email"
          @blur="onBlur('email')"
          v-model="inputForm.email"
          @keyup="touchedFields.email ? validate('email') : null"
          @focus="onFocus('email')"
        />
        <FormInputSelect
          :data="availableRoles ?? []"
          class="w-full"
          placeholder="Roles"
          v-model="inputForm.roleId"
          @focus="onFocus('role')"
          @blur="onBlur('role')"
          :is-focused="focusedFields.role"
          :error-message="errorMessage.role"
        >
          <option
            v-for="selectable in availableRoles ?? []"
            :key="selectable.id"
            :value="selectable.id"
          >
            {{ selectable.name }}
          </option>
        </FormInputSelect>
        <div class="w-full h-full flex items-center text-xs">
          <div
            v-if="submitState === 'success'"
            class="text-success flex items-center justify-start space-x-2"
          >
            <Check />
            <p>
              {{ 'User is invited successfully!' }}
            </p>
          </div>
          <div
            v-if="submitState === 'error'"
            class="text-error flex items-center justify-start space-x-2"
          >
            <XMark />
            <p>{{ errorMessage.submit }}</p>
          </div>
          <div
            v-if="submitState === 'submitting'"
            class="loading loading-spinner text-success"
          ></div>
        </div>
        <button
          :disabled="submitState === 'submitting' || submitState === 'success'"
          @click="submitForm"
          class="btn btn-primary w-fit"
        >
          Invite
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
