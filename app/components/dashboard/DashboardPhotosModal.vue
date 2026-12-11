<script setup lang="ts">
import type { ImageUpload } from '~/composables/useRegistration'
import type { VendorShop } from '~/composables/useVendorAccount'
import type { ShopImageType } from '#shared/types/vendor-api'

/**
 * "Add logo and cover photo" before approval: upload whichever image is still missing from onboarding.
 * Each image uploads as soon as it's picked; /vendor/me is then reloaded so the shop shows it.
 */
const props = defineProps<{ shop: VendorShop }>()
const open = defineModel<boolean>('open', { default: false })

const IMAGE_TYPES = ['image/jpeg', 'image/png']
const { upload } = useOnboardingFiles()
const session = useVendorSession()

// Which slots to show, fixed when the modal opens: a slot stays (with its new image) after uploading.
const needsLogo = ref(false)
const needsCover = ref(false)
const logo = ref<ImageUpload | null>(null)
const cover = ref<ImageUpload | null>(null)
watch(open, (isOpen) => {
  if (!isOpen) return
  needsLogo.value = !props.shop.logoUrl
  needsCover.value = !props.shop.coverUrl
  logo.value = null
  cover.value = null
}, { immediate: true })

const title = computed(() => {
  if (needsLogo.value && needsCover.value) return 'Add your logo and cover photo'
  return needsLogo.value ? 'Add your logo' : 'Add your cover photo'
})
const description = computed(() => `Customers see ${needsLogo.value && needsCover.value ? 'these' : 'this'} on your shop page. JPG or PNG, up to 10 MB.`)

async function send(type: ShopImageType, file: File) {
  const result = await upload(type, file)
  if (result.ok) {
    await session.load(true)
    return
  }
  if (result.message === SIGNUP_ENDED) await session.expire()
  return result.message
}
const uploadLogo = (file: File) => send('shop_logo', file)
const uploadCover = (file: File) => send('shop_cover', file)
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="title"
    :description="description"
  >
    <div
      class="grid gap-3"
      :class="needsLogo && needsCover ? 'grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : 'grid-cols-1'"
    >
      <RegisterImageUpload
        v-if="needsLogo"
        id="photos-logo"
        v-model="logo"
        label="Logo"
        hint="Square"
        :types="IMAGE_TYPES"
        :max-bytes="MAX_DOCUMENT_BYTES"
        :upload="uploadLogo"
        :class="needsCover ? 'h-36 sm:h-40' : 'mx-auto size-40 sm:size-44'"
      />
      <RegisterImageUpload
        v-if="needsCover"
        id="photos-cover"
        v-model="cover"
        label="Cover photo"
        hint="1200 × 600"
        :types="IMAGE_TYPES"
        :max-bytes="MAX_DOCUMENT_BYTES"
        :upload="uploadCover"
        :class="needsLogo ? 'h-36 sm:h-40' : 'h-40 sm:h-48'"
      />
    </div>
    <template #footer>
      <BaseButton
        block
        @click="open = false"
      >
        Done
      </BaseButton>
    </template>
  </BaseModal>
</template>
