<script setup lang="ts">
/** "Common questions" accordion. One answer open at a time; the second starts open, as in the design. */
const open = ref<number | null>(1)
const baseId = useId()

function toggle(i: number) {
  open.value = open.value === i ? null : i
}
</script>

<template>
  <section
    class="rounded-card border border-line bg-surface px-5 py-5 sm:px-6 sm:py-6"
    aria-labelledby="faq-title"
  >
    <h2
      id="faq-title"
      class="text-lg font-bold leading-[1.3] text-ink"
    >
      Common questions
    </h2>
    <ul class="mt-2">
      <li
        v-for="(faq, i) in SUPPORT_FAQS"
        :key="faq.question"
        class="border-b border-line last:border-b-0"
      >
        <h3>
          <button
            :id="`${baseId}-q${i}`"
            type="button"
            class="flex min-h-[52px] w-full items-center justify-between gap-4 rounded-sm py-3 text-left text-[16px] font-semibold leading-[1.35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            :class="open === i ? 'text-g-700' : 'text-ink'"
            :aria-expanded="open === i"
            :aria-controls="`${baseId}-a${i}`"
            @click="toggle(i)"
          >
            {{ faq.question }}
            <IconChevronDown
              class="shrink-0 text-soft transition-transform duration-300"
              :class="{ 'rotate-180': open === i }"
            />
          </button>
        </h3>
        <!-- grid-rows trick: animates the answer's height smoothly -->
        <div
          :id="`${baseId}-a${i}`"
          role="region"
          :aria-labelledby="`${baseId}-q${i}`"
          class="grid transition-[grid-template-rows] duration-300 ease-out-expo"
          :class="open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
        >
          <div
            class="overflow-hidden"
            :inert="open !== i || undefined"
          >
            <p class="pb-4 text-[15px] leading-[1.6] text-soft">
              {{ faq.answer }}
            </p>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
