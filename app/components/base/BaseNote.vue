<!-- Light green information note, e.g. "Next, we'll send a code to your phone and email". -->
<template>
  <p class="flex items-start gap-2.5 rounded-input bg-g-50 px-3.5 py-3 text-caption leading-[1.45] text-ink sm:px-4">
    <IconInfo
      :size="16"
      class="mt-px shrink-0 text-g-700"
    />
    <span><slot /></span>
  </p>
</template>
