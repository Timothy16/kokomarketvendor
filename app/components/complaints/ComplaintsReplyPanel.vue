<script setup lang="ts">
import type { ComplaintCase } from '~/composables/useComplaints'

/** Right-hand panel of a case: the reply form while a reply is needed, otherwise the outcome. */
const props = defineProps<{ complaint: ComplaintCase }>()

const { sendReply } = useComplaints()

const choice = ref<'agree' | 'disagree'>('agree')
const message = ref('')
const photos = ref<{ name: string, url: string }[]>([])
const pending = ref(false)
const sentMessage = ref('')

function onPhotos(event: Event) {
  const input = event.target as HTMLInputElement
  for (const file of Array.from(input.files ?? [])) {
    if (file.type.startsWith('image/')) photos.value.push({ name: file.name, url: URL.createObjectURL(file) })
  }
  input.value = ''
}

function removePhoto(index: number) {
  const [removed] = photos.value.splice(index, 1)
  if (removed) URL.revokeObjectURL(removed.url)
}

onBeforeUnmount(() => photos.value.forEach(p => URL.revokeObjectURL(p.url)))

async function onSend() {
  if (pending.value) return
  pending.value = true
  try {
    // TODO: upload the photos and send their URLs with the reply.
    await sendReply(props.complaint.id, {
      agree: choice.value === 'agree',
      message: message.value.trim(),
      photos: photos.value.map(p => p.name),
    })
    sentMessage.value = choice.value === 'agree'
      ? 'Reply sent. The customer has been refunded and the case is closed.'
      : 'Reply sent. Koko Market will review the case and let you know.'
  }
  finally {
    pending.value = false
  }
}

const outcome = computed(() => {
  const c = props.complaint
  if (c.status === 'under-review') return { title: 'Koko Market is reviewing this case', text: 'We\'ll let you know the decision on WhatsApp and email. The money stays held until then.' }
  if (c.status === 'refunded') return { title: 'The customer was refunded', text: `${formatKsh(c.amount)} came off your payouts and ${formatKsh(c.customerRefund)} went back to the customer's Koko Market wallet.` }
  return { title: 'Case closed', text: c.handledByKoko ? `This was a rider problem, handled by Koko. ${formatKsh(c.amount)} was paid to you.` : `${formatKsh(c.amount)} was paid to you.` }
})
</script>

<template>
  <section
    class="rounded-card border border-line bg-surface p-5 sm:p-6"
    aria-labelledby="reply-title"
  >
    <template v-if="complaint.status === 'needs-reply'">
      <p class="flex items-center gap-2.5 rounded-input bg-warning-bg px-4 py-3 text-[15px] text-warning">
        <IconClock class="shrink-0" />
        <span>Reply within <strong class="font-bold">{{ timeLeft(complaint.replyBy).replace(' h', ' hours') }}</strong></span>
      </p>

      <fieldset class="mt-5">
        <legend
          id="reply-title"
          class="mb-2.5 text-label leading-[normal] text-ink"
        >
          Your reply
        </legend>
        <div class="flex flex-col gap-3">
          <RegisterRadioCard
            v-model="choice"
            name="complaint-reply"
            value="agree"
            class="py-4"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[16px] font-bold leading-[1.3] text-ink">Agree and refund the customer</span>
              <span class="mt-1 block text-sm leading-[1.45] text-soft">
                {{ formatKsh(complaint.amount) }} stays off your payouts. The customer gets {{ formatKsh(complaint.customerRefund) }} back in their Koko Market wallet. Case closes now.
              </span>
            </span>
          </RegisterRadioCard>
          <RegisterRadioCard
            v-model="choice"
            name="complaint-reply"
            value="disagree"
            class="py-4"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-[16px] font-bold leading-[1.3] text-ink">I don't agree</span>
              <span class="mt-1 block text-sm leading-[1.45] text-soft">Explain what happened. Koko Market reviews and decides.</span>
            </span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <!-- Wrapped: BaseTextarea passes attributes (incl. class) to the textarea itself. -->
      <div class="mt-5">
        <BaseTextarea
          id="complaint-message"
          v-model="message"
          label="Message to the customer"
          optional
          :rows="3"
          placeholder="Sorry about this. Our packer missed the item…"
        />
      </div>

      <div class="mt-5">
        <p class="mb-[7px] text-label leading-[normal] text-ink">
          Add photos <span class="font-normal text-faint">optional</span>
        </p>
        <div class="flex flex-wrap gap-3">
          <div
            v-for="(photo, i) in photos"
            :key="photo.url"
            class="relative size-[86px] overflow-hidden rounded-input border border-line"
          >
            <img
              :src="photo.url"
              :alt="photo.name"
              class="size-full object-cover"
            >
            <button
              type="button"
              class="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-ink/70 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              :aria-label="`Remove ${photo.name}`"
              @click="removePhoto(i)"
            >
              <IconX :size="14" />
            </button>
          </div>
          <label class="flex h-[86px] w-[106px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-input border border-dashed border-field text-g-700 transition-colors hover:border-g-500 hover:bg-g-25 has-[:focus-visible]:border-g-500 has-[:focus-visible]:shadow-focus">
            <input
              type="file"
              accept="image/*"
              multiple
              class="sr-only"
              @change="onPhotos"
            >
            <IconCamera />
            <span class="text-sm">Add photo</span>
          </label>
        </div>
      </div>

      <!-- Phones: the button stays above the bottom nav while the reply is on screen. -->
      <div class="sticky bottom-[calc(80px+env(safe-area-inset-bottom))] -mx-5 mt-6 bg-surface px-5 py-3 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:p-0">
        <BaseButton
          block
          :loading="pending"
          @click="onSend"
        >
          Send reply
        </BaseButton>
      </div>
    </template>

    <template v-else>
      <h2
        id="reply-title"
        class="text-[17px] font-bold leading-[1.3] text-ink"
      >
        {{ outcome.title }}
      </h2>
      <p class="mt-1.5 text-[15px] leading-[1.5] text-soft">
        {{ outcome.text }}
      </p>
    </template>

    <p
      class="sr-only"
      role="status"
    >
      {{ sentMessage }}
    </p>
  </section>
</template>
