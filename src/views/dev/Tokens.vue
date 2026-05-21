<template>
  <div class="tokens-page">
    <header class="tokens-page__header">
      <div>
        <h1 class="tokens-page__title">Stitch Bento Editorial — Tokens & Atoms</h1>
        <p class="tokens-page__subtitle">PHASE 0 / VISUAL TOKEN ALIGNMENT — DEV PREVIEW</p>
      </div>
      <span class="tokens-page__tag">/dev/tokens</span>
    </header>

    <section class="tokens-page__section">
      <h2 class="tokens-page__section-title">Section 01 — CyberProgress</h2>
      <div class="tokens-grid">
        <div class="demo-block">
          <CyberProgress :value="84" label="PROGRESS — P-102" tone="primary" />
        </div>
        <div class="demo-block">
          <CyberProgress :value="42" label="CRITICAL TASK — P-215" tone="secondary" />
        </div>
        <div class="demo-block">
          <CyberProgress :value="91" label="PHASE TESTING — P-098" tone="warning" />
        </div>
        <div class="demo-block">
          <CyberProgress :value="15" label="R&D ONGOING — P-334" tone="danger" />
        </div>
      </div>
    </section>

    <section class="tokens-page__section">
      <h2 class="tokens-page__section-title">Section 02 — UnitNumberLabel</h2>
      <div class="tokens-grid tokens-grid--3">
        <div class="demo-block">
          <UnitNumberLabel :index="1" code="P-102" caption="UNIT ACTIVE" size="sm" />
        </div>
        <div class="demo-block">
          <UnitNumberLabel :index="2" code="P-215" caption="UNIT ACTIVE" size="md" />
        </div>
        <div class="demo-block">
          <UnitNumberLabel :index="3" code="P-098" caption="UNIT ACTIVE" size="lg" />
        </div>
      </div>
    </section>

    <section class="tokens-page__section">
      <h2 class="tokens-page__section-title">Section 03 — BentoCell variants</h2>
      <div class="bento-grid">
        <BentoCell :col-span="4" variant="card" :glowing-border="true">
          <div class="cell-demo">
            <span class="cell-demo__label">VARIANT</span>
            <span class="cell-demo__value">card + glowingBorder</span>
          </div>
        </BentoCell>
        <BentoCell :col-span="4" variant="row" :glowing-border="true">
          <div class="cell-demo cell-demo--row">
            <UnitNumberLabel :index="1" code="P-102" size="sm" />
            <div class="cell-demo__body">
              <p class="cell-demo__title">阿尔法核心架构重构</p>
              <p class="cell-demo__meta">STA: 2024.11.01 · END: 2025.03.15</p>
            </div>
            <div class="cell-demo__progress">
              <CyberProgress :value="84" label="PROGRESS" />
            </div>
          </div>
        </BentoCell>
        <BentoCell :col-span="4" variant="panel">
          <div class="cell-demo">
            <span class="cell-demo__label">VARIANT</span>
            <span class="cell-demo__value">panel (sharp corners)</span>
          </div>
        </BentoCell>
      </div>
    </section>

    <section class="tokens-page__section">
      <h2 class="tokens-page__section-title">Section 04 — Shadow & Glow Tokens</h2>
      <div class="tokens-grid">
        <div class="swatch swatch--cyber-progress">
          <span class="swatch__label">--shadow-cyber-progress</span>
        </div>
        <div class="swatch swatch--glowing-border">
          <span class="swatch__label">--shadow-glowing-border</span>
        </div>
        <div class="swatch swatch--glow-primary">
          <span class="swatch__label">--shadow-glow-primary</span>
        </div>
        <div class="swatch swatch--glow-error">
          <span class="swatch__label">--shadow-glow-error</span>
        </div>
      </div>
    </section>

    <section class="tokens-page__section">
      <h2 class="tokens-page__section-title">Section 05 — Typography</h2>
      <div class="typo-grid">
        <p class="typo-row">
          <span class="typo-row__label">font-display</span>
          <span class="typo-row__sample" style="font-family: var(--font-display);">ProManage Mission Control</span>
        </p>
        <p class="typo-row">
          <span class="typo-row__label">font-body</span>
          <span class="typo-row__sample" style="font-family: var(--font-body);">The quick brown fox jumps over the lazy dog</span>
        </p>
        <p class="typo-row">
          <span class="typo-row__label">font-body-mono</span>
          <span class="typo-row__sample" style="font-family: var(--font-body-mono);">PROMANAGE / MISSION_CONTROL_V3</span>
        </p>
        <p class="typo-row">
          <span class="typo-row__label">font-mono-label</span>
          <span class="typo-row__sample font-mono-label">unit active · sync online · 08 nodes</span>
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import BentoCell from '@/components/bento/BentoCell.vue'
import CyberProgress from '@/components/bento/CyberProgress.vue'
import UnitNumberLabel from '@/components/bento/UnitNumberLabel.vue'
</script>

<style scoped lang="scss">
.tokens-page {
  padding: var(--space-8);
  min-height: 100vh;
  background: var(--surface-container-lowest);
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  gap: var(--space-8);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 1px solid var(--outline-variant);
    padding-bottom: var(--space-4);
  }

  &__title {
    font-family: var(--font-display);
    font-size: var(--font-size-3xl);
    color: var(--text-primary);
    letter-spacing: -0.02em;
  }

  &__subtitle {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-tertiary);
    margin-top: 4px;
  }

  &__tag {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--primary);
    border: 1px solid var(--primary);
    padding: 4px 8px;
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__section-title {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-tertiary);
    border-left: 2px solid var(--primary);
    padding-left: var(--space-2);
  }
}

.tokens-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);

  &--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--space-4);
}

.demo-block {
  padding: var(--space-4);
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
}

.cell-demo {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  &__label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-tertiary);
  }

  &__value {
    font-family: var(--font-display);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
  }

  &--row {
    flex-direction: row;
    align-items: center;
    gap: var(--space-6);
  }

  &__body {
    flex: 1;
  }

  &__title {
    color: var(--text-primary);
    font-size: var(--font-size-base);
    margin-bottom: 2px;
  }

  &__meta {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-tertiary);
  }

  &__progress {
    width: 220px;
  }
}

.swatch {
  height: 100px;
  display: flex;
  align-items: flex-end;
  padding: var(--space-3);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);

  &__label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-primary);
  }

  &--cyber-progress {
    box-shadow: var(--shadow-cyber-progress);
    border-color: var(--accent-primary);
  }

  &--glowing-border {
    box-shadow: var(--shadow-glowing-border);
    border-color: var(--primary);
  }

  &--glow-primary {
    box-shadow: var(--shadow-glow-primary);
  }

  &--glow-error {
    box-shadow: var(--shadow-glow-error);
    border-color: var(--accent-error);
  }
}

.typo-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.typo-row {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-4);
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  align-items: center;

  &__label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-tertiary);
  }

  &__sample {
    color: var(--text-primary);
    font-size: var(--font-size-base);
  }
}
</style>
