<script setup lang="ts">
/**
 * One verification channel (phone or email) on the Verify step.
 * waiting → active (6 code boxes, resend countdown, inline change) → verified.
 */
type Channel = 'phone' | 'email'
type Status = 'waiting' | 'active' | 'verified'

const props = withDefaults(defineProps<{
  channel: Channel
  status: Status
  /** Masked phone or the email address, shown in the title. */
  display: string
  /** Current raw value, used to prefill the change form. */
  value: string
  /** Verifies the code: true when it is correct, false or a message when not. */
  verify: (code: string) => Promise<boolean | string>
  /** Sends a new code to the current value; a returned message means it failed. */
  resend: () => Promise<string | undefined>
  /** Shows "Change number / Change email". */
  canChange?: boolean
}>(), { canChange: true })

const emit = defineEmits<{
  'verified': []
  /** The vendor fixed their number or email; a new code has to be sent there. */
  'update:value': [value: string]
}>()

const isPhone = computed(() => props.channel === 'phone')
const label = computed(() => (isPhone.value ? 'Phone' : 'Email'))
const subtitle = computed(() => {
  if (props.status === 'verified') return isPhone.value ? 'Code sent by SMS' : 'Code sent by email'
  if (props.status === 'waiting') return 'We\'ll check this next'
  return isPhone.value ? 'Code sent by SMS' : 'Check your inbox and spam folder'
})

const code = ref('')
const error = ref('')
const pending = ref(false)
const otp = ref<{ focus: () => void } | null>(null)
const { label: resendIn, done: canResend, restart } = useCountdown(60)
const liveMessage = ref('')

const otpId = useId()
const changeId = useId()

watch(code, () => {
  error.value = ''
  if (/^\d{6}$/.test(code.value)) submitCode()
})

watch(() => props.status, async (status) => {
  if (status === 'active') {
    await nextTick()
    otp.value?.focus()
  }
})

onMounted(() => {
  if (props.status === 'active') otp.value?.focus()
})

async function submitCode() {
  if (pending.value) return
  pending.value = true
  try {
    const result = await props.verify(code.value)
    if (result === true) {
      liveMessage.value = `${label.value} verified.`
      emit('verified')
    }
    else {
      error.value = typeof result === 'string' ? result : `That code is not right. Check the ${isPhone.value ? 'SMS' : 'email'} and try again.`
      otp.value?.focus()
    }
  }
  finally {
    pending.value = false
  }
}

async function onResend() {
  if (!canResend.value) return
  const problem = await props.resend()
  if (problem) {
    error.value = problem
    return
  }
  code.value = ''
  restart()
  liveMessage.value = 'We sent you a new code.'
  otp.value?.focus()
}

// Inline "Change number / Change email"
const changing = ref(false)
const draft = ref('')
const draftError = ref('')
const sending = ref(false)

function startChange() {
  draft.value = props.value
  draftError.value = ''
  changing.value = true
  nextTick(() => document.getElementById(changeId)?.focus())
}

function cancelChange() {
  changing.value = false
  nextTick(() => otp.value?.focus())
}

async function saveChange() {
  if (isPhone.value && !isKenyanMobile(draft.value)) {
    draftError.value = 'Enter a Kenyan mobile number, like 712 345 678.'
    return
  }
  if (!isPhone.value && !isEmail(draft.value)) {
    draftError.value = 'Enter a valid email address.'
    return
  }
  sending.value = true
  try {
    emit('update:value', draft.value.trim())
    await nextTick()
    const problem = await props.resend()
    if (problem) {
      draftError.value = problem
      return
    }
    code.value = ''
    restart()
    changing.value = false
    liveMessage.value = `We sent a new code to ${isPhone.value ? 'your new number' : 'your new email'}.`
    await nextTick()
    otp.value?.focus()
  }
  finally {
    sending.value = false
  }
}
</script>

<template>
  <section
    class="rounded-card border px-4 py-4 transition-colors sm:px-6 sm:py-[18px]"
    :class="{
      'border-g-100 bg-g-25': status === 'verified',
      'border-[1.5px] border-g-500 bg-surface': status === 'active',
      'border-line bg-surface': status === 'waiting',
    }"
    :aria-label="`${label} verification`"
  >
    <div class="flex items-center gap-3 sm:gap-3.5">
      <span
        class="grid size-10 shrink-0 place-items-center rounded-input"
        :class="status === 'waiting' ? 'bg-chip text-faint' : 'bg-g-50 text-ink'"
      >
        <IconPhone v-if="isPhone" />
        <IconMail v-else />
      </span>
      <div class="min-w-0 flex-1">
        <h2
          class="break-words text-[15px] font-bold leading-[1.3]"
          :class="status === 'waiting' ? 'text-soft' : 'text-ink'"
        >
          {{ label }} · <span class="whitespace-nowrap">{{ display }}</span>
        </h2>
        <p class="mt-0.5 text-caption leading-[1.35] text-soft">
          {{ subtitle }}
        </p>
      </div>
      <span
        v-if="status === 'verified'"
        class="flex shrink-0 items-center gap-1.5 text-sm font-bold text-success"
      >
        <IconCheckCircleSolid
          :size="20"
          class="text-g-500"
        />
        Verified
      </span>
    </div>

    <div
      v-if="status === 'active'"
      class="mt-4"
    >
      <div
        v-if="changing"
        role="group"
        :aria-label="isPhone ? 'Change phone number' : 'Change email address'"
        class="flex flex-col gap-3 sm:flex-row sm:items-start"
        @keydown.enter.prevent="saveChange"
      >
        <BasePhoneInput
          v-if="isPhone"
          :id="changeId"
          v-model="draft"
          label="New phone number"
          :error="draftError"
          class="flex-1"
        />
        <BaseInput
          v-else
          :id="changeId"
          v-model="draft"
          label="New email address"
          type="email"
          autocomplete="email"
          inputmode="email"
          autocapitalize="off"
          spellcheck="false"
          :error="draftError"
          class="flex-1"
        />
        <div class="flex gap-2 sm:mt-[25px]">
          <BaseButton
            variant="light"
            size="md"
            :loading="sending"
            class="flex-1 sm:h-[54px] sm:flex-none"
            @click="saveChange"
          >
            Send code
          </BaseButton>
          <BaseButton
            variant="secondary"
            size="md"
            class="flex-1 sm:h-[54px] sm:flex-none"
            @click="cancelChange"
          >
            Cancel
          </BaseButton>
        </div>
      </div>

      <template v-else>
        <BaseOtpInput
          :id="otpId"
          ref="otp"
          v-model="code"
          :label="`6-digit code sent to your ${isPhone ? 'phone' : 'email'}`"
          :error="error"
        />
        <p class="mt-3.5 text-caption text-soft">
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
          <template v-if="canChange">
            <span aria-hidden="true"> · </span>
            <button
              type="button"
              class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              @click="startChange"
            >
              {{ isPhone ? 'Change number' : 'Change email' }}
            </button>
          </template>
        </p>
      </template>
    </div>

    <span
      class="sr-only"
      aria-live="polite"
    >{{ liveMessage }}</span>
  </section>
</template>
