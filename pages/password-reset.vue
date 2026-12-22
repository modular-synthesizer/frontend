<template>
  <v-container>
    <v-row no-gutters>
      <v-col cols="12" sm="8" lg="4" offset-sm="2" offset-lg="4">
        <div class="text-h3 mb-5">{{ $t('passwordReset.title') }}</div>
        <div class="text-subtitle-1 mb-5">{{ $t(`passwordReset.steps.${current.step}`) }}</div>

        <div class="mb-5">
          <v-alert type="error" variant="outlined" v-if="errors.length">
            <v-alert-title>{{ $t('passwordReset.errors') }}</v-alert-title>
            <div v-for="error in errors" :key="`errors.${error.field}.${error.reason}`">
              {{ $t(`errors.${error.field}.${error.reason}`) }}
            </div>
          </v-alert>
        </div>

        <v-form v-if="current.step === 'email'" @submit.prevent="submitEmail">
          <v-text-field
            :label="$t('passwordReset.labels.email')"
            type="email"
            autocomplete="email"
            variant="outlined"
            v-model="email"
            class="mb-3"
          />
          <v-btn color="primary" type="submit" :loading="loading">{{ $t('passwordReset.buttons.requestCode') }}</v-btn>
        </v-form>

        <v-form v-else @submit.prevent="submitReset(current.email)">
          <p class="mb-3">{{ $t('passwordReset.messages.codeSent', { email: current.email }) }}</p>
          <v-text-field
            :label="$t('passwordReset.labels.code')"
            autocomplete="one-time-code"
            variant="outlined"
            v-model="code"
            class="mb-3"
          />
          <v-text-field
            :label="$t('passwordReset.labels.password')"
            :hint="$t('passwordReset.hints.password')"
            type="password"
            autocomplete="new-password"
            variant="outlined"
            v-model="passwords.password"
            class="mb-3"
          />
          <v-text-field
            :label="$t('passwordReset.labels.password_confirmation')"
            type="password"
            autocomplete="new-password"
            variant="outlined"
            v-model="passwords.password_confirmation"
            class="mb-3"
          />
          <v-btn color="primary" type="submit" :loading="loading">{{ $t('passwordReset.buttons.confirm') }}</v-btn>
          <v-btn variant="text" :disabled="loading" @click="resendCode(current.email)">{{ $t('passwordReset.buttons.resendCode') }}</v-btn>
          <v-btn variant="text" :disabled="loading" @click="changeEmail">{{ $t('passwordReset.buttons.changeEmail') }}</v-btn>
        </v-form>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
import type { PasswordResetError } from '~/features/passwordResets/core/data/PasswordResetError.type'
import type { NextPasswordResetStep, PasswordResetStep } from '~/features/passwordResets/core/data/PasswordResetStep.type'
import { requestCode } from '~/features/passwordResets/shell/legacy/requestCode.adapter'
import type { ResetError } from '~/features/sessions/core/data/ResetError.type'
import { resetPassword } from '~/features/sessions/shell/legacy/passwordReset.adapter'

const current: Ref<PasswordResetStep> = ref({ step: 'email' })
const errors: Ref<(PasswordResetError | ResetError)[]> = ref([])
const loading: Ref<boolean> = ref(false)

const email = ref('')
const code = ref('')
const passwords = ref({ password: '', password_confirmation: '' })

const apply = (next: NextPasswordResetStep) => {
  current.value = next.step
  errors.value = next.errors
}

const requesting = (requestedEmail: string) => {
  loading.value = true
  return requestCode(requestedEmail).then(apply).finally(() => loading.value = false)
}

const submitEmail = () => requesting(email.value)

const resendCode = (requestedEmail: string) => {
  code.value = ''
  return requesting(requestedEmail)
}

const changeEmail = () => {
  code.value = ''
  apply({ step: { step: 'email' }, errors: [] })
}

const submitReset = async (requestedEmail: string) => {
  loading.value = true
  try {
    errors.value = await resetPassword({ email: requestedEmail, code: code.value, ...passwords.value })
  } finally {
    loading.value = false
  }
}
</script>
