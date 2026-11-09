<script setup lang="ts">
/**
 * "Enter the code we sent" screen, shared by registration and password reset.
 */
const props = withDefaults(
  defineProps<{
    /** Masked phone, e.g. "+254 712 ••• 678". */
    phone: string
    sentToEmail?: boolean
    backTo: string
    topPrompt: string
    /** Verifies the code; resolve true when it is correct. */
    verify: (code: string) => Promise<boolean>
    /** Sends a new code. */
    resend: () => Promise<void>
  }>(),
  { sentToEmail: true },
)

const emit = defineEmits<{ verified: [] }>()

const code = ref('')
const error = ref('')
const pending = ref(false)
const otp = ref<{ focus: () => void } | null>(null)
const { label: resendIn, done: canResend, restart } = useCountdown(60)
const resendStatus = ref('')

const complete = computed(() => /^\d{6}$/.test(code.value))

watch(code, () => {
  error.value = ''
  // Submit automatically once all six digits are in.
  if (complete.value) onSubmit()
})

async function onSubmit() {
  if (pending.value) return
  if (!complete.value) {
    error.value = 'Enter all 6 digits.'
    otp.value?.focus()
    return
  }
  pending.value = true
  try {
    if (await props.verify(code.value)) {
      emit('verified')
    }
    else {
      error.value = 'That code is not right. Check the SMS and try again.'
      otp.value?.focus()
    }
  }
  finally {
    pending.value = false
  }
}

async function onResend() {
  if (!canResend.value) return
  await props.resend()
  code.value = ''
  restart()
  resendStatus.value = 'We sent you a new code.'
  otp.value?.focus()
}

onMounted(() => otp.value?.focus())
</script>

<template>
  <div class="flex flex-1 flex-col">
    <AuthTopBar
      :prompt="topPrompt"
      link-label="Log in"
      to="/login"
    />

    <main class="flex flex-1 justify-center px-5 pb-8 pt-8 md:items-center md:px-10 md:pb-16 lg:px-8 lg:pb-0 lg:pt-[60px] xl:px-0">
      <form
        class="w-full max-w-[560px]"
        novalidate
        @submit.prevent="onSubmit"
      >
        <BaseButton
          variant="secondary"
          size="icon"
          :to="backTo"
          aria-label="Go back"
        >
          <IconChevronLeft />
        </BaseButton>

        <h1 class="mt-5 text-page-title leading-[1.12] text-ink md:text-h1 md:leading-[1.12]">
          Enter the code we sent
        </h1>
        <p class="mt-2 text-body text-soft md:text-[15.5px] md:leading-normal">
          We sent a 6-digit code by SMS to <strong class="font-bold text-ink">{{ phone }}</strong>
          <template v-if="sentToEmail">
            and to your email
          </template>.
        </p>

        <BaseOtpInput
          id="verify-code"
          ref="otp"
          v-model="code"
          label="6-digit code"
          :error="error"
          class="mt-7"
        />

        <p class="mt-4 text-caption text-soft">
          Didn't get it?
          <button
            v-if="canResend"
            type="button"
            class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            @click="onResend"
          >
            Resend code
          </button>
          <span
            v-else
            class="font-bold text-g-700"
          >Resend in {{ resendIn }}</span>
          <span
            class="sr-only"
            aria-live="polite"
          >{{ resendStatus }}</span>
        </p>

        <BaseButton
          type="submit"
          :loading="pending"
          block
          class="mt-6"
        >
          Continue
        </BaseButton>
      </form>
    </main>
  </div>
</template>
