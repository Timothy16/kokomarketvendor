<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 22 })
</script>

<!-- Kenya flag, simplified to its stripes as in the design system's phone field. -->
<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 22 22"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <clipPath id="flag-ke-clip">
        <circle
          cx="11"
          cy="11"
          r="11"
        />
      </clipPath>
    </defs>
    <g clip-path="url(#flag-ke-clip)">
      <rect
        width="22"
        height="6.2"
        fill="#000000"
      />
      <rect
        y="6.2"
        width="22"
        height="1.1"
        fill="#FFFFFF"
      />
      <rect
        y="7.3"
        width="22"
        height="7.4"
        fill="#BB0000"
      />
      <rect
        y="14.7"
        width="22"
        height="1.1"
        fill="#FFFFFF"
      />
      <rect
        y="15.8"
        width="22"
        height="6.2"
        fill="#006600"
      />
    </g>
    <circle
      cx="11"
      cy="11"
      r="10.5"
      fill="none"
      stroke="rgba(0,0,0,0.06)"
    />
  </svg>
</template>
