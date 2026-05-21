<template>
  <div class="auth-layout">
    <div class="lang-toggle-container">
      <LanguageToggle />
    </div>

    <!-- LEFT 60% (Editorial) -->
    <section class="editorial-panel">
      <!-- Decorative background elements -->
      <div class="editorial-bg">
        <div class="bg-glow" :style="parallaxStyle"></div>
      </div>

      <!-- Header: Wordmark & Badge -->
      <header class="editorial-header">
        <span class="wordmark">PROMANAGE</span>
        <span class="version-badge">v2.6.0</span>
      </header>

      <!-- Center Content: Headline & Subhead -->
      <div class="editorial-center">
        <h1 class="display-title">COMMAND_DECK</h1>
        <p class="display-subtitle">
          {{ $t('views.auth.login.editorialSubtitle') }}
        </p>
      </div>

      <!-- Lower: 2x2 Bento Grid -->
      <div class="bento-grid">
        <div class="bento-cell">
          <div class="cell-stripe primary"></div>
          <span class="cell-label">ACTIVE_PROJECTS · 12</span>
          <span class="cell-value">12</span>
        </div>
        <div class="bento-cell">
          <div class="cell-stripe secondary"></div>
          <span class="cell-label">AGENT.UPTIME · 99.94%</span>
          <span class="cell-value">99.94%</span>
        </div>
        <div class="bento-cell">
          <div class="cell-stripe success"></div>
          <span class="cell-label">PIPELINES_GREEN · 47/48</span>
          <span class="cell-value">47/48</span>
        </div>
        <div class="bento-cell">
          <div class="cell-stripe warning"></div>
          <span class="cell-label">LATEST_DEPLOY · 4m AGO</span>
          <span class="cell-value">4m AGO</span>
        </div>
      </div>
    </section>

    <!-- RIGHT 40% (Auth Panel) -->
    <section class="auth-panel">
      <router-view />
    </section>

    <!-- Side Decoration (Implicit HUD Element) -->
    <div class="side-hud">
      <div class="hud-bar"></div>
      <div class="hud-bar accent"></div>
      <div class="hud-bar"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import LanguageToggle from '@/components/common/LanguageToggle.vue'

// Parallax logic for immersive background
const parallaxStyle = ref({ transform: 'translate(-50%, -50%) rotateX(10deg) rotateY(-10deg)' })

const handleMouseMove = (e: MouseEvent) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 10
  const y = (e.clientY / window.innerHeight - 0.5) * 10
  parallaxStyle.value.transform = `translate(-50%, -50%) rotateX(${10 - y}deg) rotateY(${-10 + x}deg)`
}

onMounted(() => {
  if (window.innerWidth > 1024) {
    window.addEventListener('mousemove', handleMouseMove)
  }
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
})
</script>

<style lang="scss" scoped>
@use "@/assets/styles/variables.scss" as *;

.lang-toggle-container {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 100;
}

.auth-layout {
  min-height: 100vh;
  display: flex;
  background-color: var(--surface-container-lowest);
  font-family: var(--font-body);
  position: relative;
  overflow: hidden;
  width: 100%;
}

/* ─── LEFT EDITORIAL PANEL ─── */
.editorial-panel {
  width: 60%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  padding: 48px 64px 48px 48px;

  @media (max-width: $breakpoint-lg) {
    display: none;
  }
}

.editorial-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0.05;

  .bg-glow {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 600px;
    height: 600px;
    background: var(--electric-blue);
    filter: blur(120px);
    border-radius: 50%;
    transition: transform 0.1s ease-out;
  }
}

.editorial-header {
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.wordmark {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 900;
  color: var(--text-primary);
  letter-spacing: -0.03em;
}

.version-badge {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--electric-blue);
  padding: 2px 8px;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: 4px;
}

.editorial-center {
  margin: auto 0;
  max-width: 600px;
  position: relative;
  z-index: 1;
}

.display-title {
  font-family: 'Lexend Exa', var(--font-display);
  font-size: clamp(3.5rem, 1rem + 4vw, 4.5rem);
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.05;
  letter-spacing: -0.02em;
  margin-bottom: 16px;
}

.display-subtitle {
  font-family: var(--font-body);
  font-size: 16px;
  color: var(--text-secondary);
  max-width: 480px;
  line-height: 1.5;
}

/* Bento Grid */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  max-width: 480px;
  margin-top: 48px;
  position: relative;
  z-index: 1;
}

.bento-cell {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: 8px;
  padding: 16px;
  height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  overflow: hidden;
  transition: transform 80ms cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    transform: translateY(-2px);
  }
}

.cell-stripe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;

  &.primary { background: var(--electric-blue); }
  &.secondary { background: var(--electric-blue); }
  &.success { background: var(--accent-success); }
  &.warning { background: var(--accent-warning); }
}

.cell-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.cell-value {
  font-family: 'Lexend', var(--font-display);
  font-size: 22px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.25;
}

/* ─── RIGHT AUTH PANEL ─── */
.auth-panel {
  width: 40%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 32px;
  background: var(--surface-container-lowest);

  @media (max-width: $breakpoint-lg) {
    width: 100%;
    padding: 24px;
  }
}

/* Side Decoration */
.side-hud {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  pointer-events: none;
  opacity: 0.3;

  @media (max-width: $breakpoint-sm) {
    display: none;
  }
}

.hud-bar {
  flex: 1;
  width: 2px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0 auto;

  &.accent {
    flex: 0 0 40px;
    background: var(--electric-blue);
  }
}
</style>
