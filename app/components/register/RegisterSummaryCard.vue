<script setup lang="ts">
defineProps<{
  title: string
  editTo: string
  items: { label: string, value: string }[]
}>()
</script>

<template>
  <section class="overflow-hidden rounded-card border border-line bg-surface">
    <header class="flex items-center justify-between gap-3 border-b border-line bg-table-head px-4 py-2.5">
      <h2 class="text-label font-bold leading-[normal] text-ink">
        {{ title }}
      </h2>
      <NuxtLink
        :to="editTo"
        class="-m-1 flex items-center gap-1 rounded-sm p-1 text-xs font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        :aria-label="`Edit ${title}`"
      >
        <IconPencil :size="13" />
        Edit
      </NuxtLink>
    </header>
    <dl class="grid grid-cols-1 gap-x-6 gap-y-3 px-4 py-3.5 sm:grid-cols-2">
      <div
        v-for="item in items"
        :key="item.label"
        class="min-w-0"
      >
        <dt class="text-[11.5px] leading-[normal] text-faint">
          {{ item.label }}
        </dt>
        <dd class="mt-0.5 break-words text-label font-semibold leading-[1.35] text-ink">
          {{ item.value }}
        </dd>
      </div>
    </dl>
  </section>
</template>
