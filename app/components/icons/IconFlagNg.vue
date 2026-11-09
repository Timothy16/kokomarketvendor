<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 22 })
</script>

<!-- Nigeria flag in a circle, matching IconFlagKe. -->
<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 22 22"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <clipPath id="flag-ng-clip">
        <circle
          cx="11"
          cy="11"
          r="11"
        />
      </clipPath>
    </defs>
    <g clip-path="url(#flag-ng-clip)">
      <rect
        width="7.33"
        height="22"
        fill="#008751"
      />
      <rect
        x="7.33"
        width="7.34"
        height="22"
        fill="#FFFFFF"
      />
      <rect
        x="14.67"
        width="7.33"
        height="22"
        fill="#008751"
      />
    </g>
    <circle
      cx="11"
      cy="11"
      r="10.5"
      fill="none"
      stroke="rgba(0,0,0,0.08)"
    />
  </svg>
</template>
