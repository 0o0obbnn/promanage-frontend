<template>
  <div
    class="bento-cell"
    :class="[
      colSpan ? `col-span-${colSpan}` : null,
      rowSpan ? `row-span-${rowSpan}` : null,
      `bento-cell--${variant}`,
      {
        'bento-cell--glow': glow,
        'bento-cell--hoverable': hoverable,
        'bento-cell--accent': accentColor,
        'glowing-border': glowingBorder,
      },
    ]"
    :style="accentStyle"
  >
    <div v-if="accentColor" class="bento-cell__accent-bar" :style="accentBarStyle" />
    <div class="bento-cell__content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type BentoVariant = 'card' | 'row' | 'panel'

interface Props {
  colSpan?: number
  rowSpan?: number
  accentColor?: string
  glow?: boolean
  hoverable?: boolean
  variant?: BentoVariant
  glowingBorder?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  colSpan: 12,
  rowSpan: 1,
  glow: false,
  hoverable: true,
  variant: 'card',
  glowingBorder: false,
})

const accentStyle = computed(() => {
  if (!props.accentColor) return {}
  return {
    '--accent-color': props.accentColor,
  }
})

const accentBarStyle = computed(() => {
  if (!props.accentColor) return {}
  return {
    backgroundColor: props.accentColor,
  }
})
</script>

<style scoped lang="scss">
.bento-cell {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.19, 1, 0.22, 1);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.04);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.04);
    pointer-events: none;
    z-index: 1;
  }

  &__accent-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    z-index: 2;
  }

  &__content {
    position: relative;
    z-index: 0;
    height: 100%;
  }

  /* card: default Bento card style */
  &--card {
    /* uses base above */
  }

  /* row: Stitch project matrix editorial row (Unit 01/02/03 list) */
  &--row {
    background: rgba(26, 26, 31, 0.15);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 0.5px solid rgba(255, 255, 255, 0.1);
    border-radius: var(--radius-sm);
    box-shadow: none;

    &::before {
      content: none;
    }
  }

  /* panel: status rail subsection (no rounded corners, sharper edges) */
  &--panel {
    background: var(--surface-container-low);
    border: 1px solid var(--outline-variant);
    border-radius: 0;
    box-shadow: none;

    &::before {
      content: none;
    }
  }

  &--hoverable:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 1px 2px rgba(255, 255, 255, 0.08),
      0 10px 15px -3px rgba(0, 0, 0, 0.3);
  }

  &--hoverable.bento-cell--row:hover {
    transform: none;
  }

  &--glow {
    box-shadow: 0 0 20px rgba(167, 139, 250, 0.15);
  }
}

[data-theme='light'] .bento-cell--row {
  background: rgba(255, 255, 255, 0.65);
  border-color: rgba(0, 0, 0, 0.08);
}

/* Grid column spans */
@for $i from 1 through 12 {
  .col-span-#{$i} {
    grid-column: span #{$i} / span #{$i};
  }
}

/* Grid row spans */
@for $i from 1 through 6 {
  .row-span-#{$i} {
    grid-row: span #{$i} / span #{$i};
  }
}
</style>
