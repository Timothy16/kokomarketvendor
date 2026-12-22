<script setup lang="ts">
definePageMeta({
  layout: 'vendor',
  // The item's name once it has loaded (set below).
  vendorTitle: () => useState<string>('menu-edit-title').value || 'Item',
  vendorParent: { label: 'Menu', to: '/menu' },
  topbarStatus: false,
})

const route = useRoute()
const shop = useSettingsShop()
const itemId = computed(() => String(route.params.id))
const { item, loading, notFound, failed, refresh } = useMenuItem(shop, itemId)

const title = useState('menu-edit-title', () => '')
watch(item, value => (title.value = value?.name ?? ''), { immediate: true })
onBeforeUnmount(() => (title.value = ''))
useSeoMeta({ title: () => `${item.value?.name ?? 'Item'} · Menu · Koko Market for Business` })

// Each shop has its own menu: switching shop goes back to the list.
watch(() => shop.value.apiId, (now, before) => {
  if (before && now !== before) navigateTo('/menu')
})
</script>

<template>
  <div>
    <div
      v-if="loading"
      class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8"
      aria-busy="true"
    >
      <div class="flex flex-col gap-5">
        <div
          v-for="n in 2"
          :key="n"
          class="rounded-card border border-line bg-surface p-5 sm:p-7"
        >
          <span class="block h-5 w-32 animate-pulse rounded-full bg-chip" />
          <span class="mt-5 block h-24 w-36 animate-pulse rounded-card bg-chip" />
          <span class="mt-5 block h-12 animate-pulse rounded-input bg-chip" />
          <span class="mt-4 block h-12 animate-pulse rounded-input bg-chip" />
        </div>
      </div>
      <span class="hidden h-[420px] animate-pulse rounded-panel bg-chip xl:block" />
    </div>

    <section
      v-else-if="notFound || failed"
      class="mx-auto flex max-w-[480px] flex-col items-center rounded-card border border-line bg-surface px-6 py-12 text-center"
      role="alert"
    >
      <h2 class="text-lg font-bold text-ink">
        {{ notFound ? 'Item not found' : 'We couldn\'t load this item' }}
      </h2>
      <p class="mt-1 text-[15px] leading-[1.5] text-soft">
        {{ notFound ? 'It may have been deleted, or it belongs to another shop.' : 'Check your connection and try again.' }}
      </p>
      <div class="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <BaseButton
          v-if="failed"
          size="md"
          @click="refresh()"
        >
          Try again
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="md"
          to="/menu"
        >
          Back to Menu
        </BaseButton>
      </div>
    </section>

    <MenuItemForm
      v-else-if="item"
      :key="item.id"
      :item="item"
    />
  </div>
</template>
