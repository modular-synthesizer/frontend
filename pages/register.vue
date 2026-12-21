<template>
  <v-container>
    <v-row no-gutters>
      <v-col cols="12" sm="8" lg="4" offset-sm="2" offset-lg="4">
        <div class="text-h3 mb-5">{{ $t('register.title') }}</div>
        <div class="text-subtitle-1 mb-5">{{ $t(`register.steps.${current.step}`) }}</div>

        <div class="mb-5">
          <v-alert type="error" variant="outlined" v-if="errors.length">
            <v-alert-title>{{ $t('register.errors') }}</v-alert-title>
            <div v-for="error in errors" :key="`errors.${error.field}.${error.reason}`">
              {{ $t(`errors.${error.field}.${error.reason}`) }}
            </div>
          </v-alert>
        </div>

        <v-form v-if="current.step === 'email'" @submit.prevent="submitEmail">
          <v-text-field
            :label="$t('register.labels.email')"
            :hint="$t('register.hints.email')"
            :placeholder="$t('register.placeholders.email')"
            type="email"
            autocomplete="email"
            variant="outlined"
            v-model="email"
            class="mb-3"
          />
          <v-btn color="primary" type="submit" :loading="loading">{{ $t('register.buttons.requestCode') }}</v-btn>
        </v-form>

        <v-form v-else-if="current.step === 'code'" @submit.prevent="submitCode(current.email)">
          <p class="mb-3">{{ $t('register.messages.codeSent', { email: current.email }) }}</p>
          <v-text-field
            :label="$t('register.labels.code')"
            autocomplete="one-time-code"
            variant="outlined"
            v-model="code"
            class="mb-3"
          />
          <v-btn color="primary" type="submit" :loading="loading">{{ $t('register.buttons.confirm') }}</v-btn>
          <v-btn variant="text" :disabled="loading" @click="resendCode(current.email)">{{ $t('register.buttons.resendCode') }}</v-btn>
          <v-btn variant="text" :disabled="loading" @click="changeEmail">{{ $t('register.buttons.changeEmail') }}</v-btn>
        </v-form>

        <v-form v-else @submit.prevent="submitProfile(current.completionToken, profile)">
          <v-text-field
            :label="$t('register.labels.username')"
            :hint="$t('register.hints.username')"
            :placeholder="$t('register.placeholders.username')"
            autocomplete="username"
            variant="outlined"
            v-model="profile.username"
            class="mb-3"
          />
          <v-text-field
            :label="$t('register.labels.password')"
            :hint="$t('register.hints.password')"
            type="password"
            autocomplete="new-password"
            variant="outlined"
            v-model="profile.password"
            class="mb-3"
          />
          <v-text-field
            :label="$t('register.labels.password_confirmation')"
            :hint="$t('register.hints.password_confirmation')"
            type="password"
            autocomplete="new-password"
            variant="outlined"
            v-model="profile.password_confirmation"
            class="mb-3"
          />
          <v-btn color="primary" type="submit" :loading="loading">{{ $t('register.button') }}</v-btn>
        </v-form>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
import type { NextRegistrationStep, RegistrationStep } from '~/features/accounts/core/data/Registration.type'
import type { RegistrationError } from '~/features/accounts/core/data/RegistrationError.type'
import { confirm, requestCode } from '~/features/accounts/shell/legacy/registration.adapter'
import type { CompletionError } from '~/features/sessions/core/data/CompletionError.type'
import type { Profile } from '~/features/sessions/core/data/Profile.type'
import { complete } from '~/features/sessions/shell/legacy/completion.adapter'

const current: Ref<RegistrationStep> = ref({ step: 'email' })
const errors: Ref<(RegistrationError | CompletionError)[]> = ref([])
const loading: Ref<boolean> = ref(false)

const email = ref('')
const code = ref('')
const profile = ref({ username: '', password: '', password_confirmation: '' })

const apply = (next: NextRegistrationStep) => {
  current.value = next.step
  errors.value = next.errors
}

const submitting = (action: Promise<NextRegistrationStep>) => {
  loading.value = true
  return action.then(apply).finally(() => loading.value = false)
}

const submitEmail = () => submitting(requestCode(email.value))

const submitCode = (confirmedEmail: string) => submitting(confirm(confirmedEmail, code.value))

const resendCode = (confirmedEmail: string) => {
  code.value = ''
  return submitting(requestCode(confirmedEmail))
}

const changeEmail = () => {
  code.value = ''
  apply({ step: { step: 'email' }, errors: [] })
}

const isExpired = (error: CompletionError) => error.field === 'form' && error.reason === 'expired'

const submitProfile = async (completionToken: string, submitted: Profile) => {
  loading.value = true
  try {
    const failures = await complete(completionToken, submitted)
    if (failures.some(isExpired)) {
      code.value = ''
      current.value = { step: 'email' }
    }
    errors.value = failures
  } finally {
    loading.value = false
  }
}
</script>