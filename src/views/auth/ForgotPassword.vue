<template>
  <div class="forgot-password-page">
     <!-- Top Navbar -->
    <nav class="top-navbar">
      <div class="navbar-left">
        <span class="brand-wordmark">ProManage</span>
        <div class="navbar-links">
          <a href="#" class="navbar-link">{{ t('views.auth.forgotPassword.systemStatus') }}</a>
          <a href="#" class="navbar-link">{{ t('views.auth.forgotPassword.networkLog') }}</a>
        </div>
      </div>
      <div class="navbar-right">
        <LanguageToggle style="margin-right: 12px;" />
        <button class="navbar-icon-btn">
          <span class="material-symbols-outlined">notifications</span>
        </button>
        <button class="navbar-icon-btn">
          <span class="material-symbols-outlined">settings</span>
        </button>
        <button class="navbar-icon-btn">
          <span class="material-symbols-outlined">terminal</span>
        </button>
        <div class="navbar-avatar">
          <img src="/images/placeholder.svg" alt="System Admin Avatar" />
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="main-content">
      <div class="content-wrapper">
        <!-- Primary Reset Card -->
        <div class="reset-card">
          <div class="card-accent-stripe"></div>

          <!-- Step 1: Send Code -->
          <template v-if="step === 1">
            <!-- Step Pills -->
            <div class="step-pills">
              <div class="step-pill active">
                <span class="font-mono-label">IDENTITY_CONFIRMATION</span>
              </div>
              <div class="step-pill muted">
                <span class="font-mono-label">SET NEW CREDENTIALS</span>
              </div>
              <div class="step-pill muted">
                <span class="font-mono-label">FINAL_SYNC</span>
              </div>
            </div>

            <!-- Header -->
            <div class="card-header">
              <h2 class="card-title">{{ t('views.auth.forgotPassword.title') }}</h2>
              <p class="card-subtitle">
                {{ t('views.auth.forgotPassword.subtitle') }}
              </p>
            </div>

            <a-form
              ref="formRef1"
              :model="formData"
              :rules="rulesStep1"
              class="reset-form"
              @finish="handleSendCode"
            >
              <!-- Email Input -->
              <div class="form-field">
                <label class="field-label">{{ t('views.auth.forgotPassword.email') }}</label>
                <a-form-item name="email" class="field-item">
                  <a-input
                    v-model:value="formData.email"
                    :placeholder="t('views.auth.forgotPassword.emailPlaceholder')"
                  >
                    <template #prefix>
                      <MailOutlined class="field-icon" />
                    </template>
                  </a-input>
                </a-form-item>
              </div>

              <!-- Submit Button -->
              <a-form-item class="submit-item">
                <a-button
                  type="primary"
                  html-type="submit"
                  block
                  :loading="loading"
                  class="gradient-btn"
                >
                  {{ t('views.auth.forgotPassword.submit') }}
                  <span class="material-symbols-outlined btn-icon">arrow_forward</span>
                </a-button>
              </a-form-item>
            </a-form>

            <!-- Footer Links -->
            <div class="card-footer">
              <router-link to="/login" class="footer-link">
                <span class="material-symbols-outlined link-icon">arrow_back</span>
                {{ t('views.auth.forgotPassword.backToLogin') }}
              </router-link>
            </div>
          </template>

          <!-- Step 2: Verify & Reset -->
          <template v-else>
            <!-- Step Pills -->
            <div class="step-pills">
              <div class="step-pill success">
                <span class="material-symbols-outlined pill-icon">check_circle</span>
                <span class="font-mono-label">VERIFIED_IDENTITY</span>
              </div>
              <div class="step-pill active">
                <span class="font-mono-label">SET NEW CREDENTIALS</span>
              </div>
              <div class="step-pill muted">
                <span class="font-mono-label">FINAL_SYNC</span>
              </div>
            </div>

            <!-- Header -->
            <div class="card-header">
              <h2 class="card-title">{{ t('views.auth.forgotPassword.titleVerify') }}</h2>
              <p class="card-subtitle">
                {{ t('views.auth.forgotPassword.codeSentTo') }} {{ maskedEmail }} ·
                <span class="countdown-text">{{ t('views.auth.forgotPassword.expiresIn') }} {{ countdownFormatted }}</span>
              </p>
            </div>

            <a-form
              ref="formRef2"
              :model="formData"
              :rules="rulesStep2"
              class="reset-form"
              @finish="handleResetPassword"
            >
              <!-- OTP Input -->
              <div class="form-field">
                <label class="field-label">{{ t('views.auth.forgotPassword.verificationCode') }}</label>
                <a-form-item name="verificationCode" class="otp-form-item">
                  <a-input v-model:value="formData.verificationCode" class="otp-hidden-input" />
                </a-form-item>
                <div class="otp-boxes">
                  <input
                    v-for="(digit, index) in otpDigits"
                    :key="index"
                    v-model="otpDigits[index]"
                    :data-otp-index="index"
                    class="otp-box"
                    maxlength="1"
                    @input="handleOtpInput($event, index)"
                    @keydown="handleOtpKeydown($event, index)"
                  />
                </div>
              </div>

              <!-- New Password -->
              <div class="form-field">
                <label class="field-label">{{ t('views.auth.forgotPassword.newPassword') }}</label>
                <a-form-item name="newPassword" class="field-item">
                  <a-input
                    v-model:value="formData.newPassword"
                    :type="passwordVisible ? 'text' : 'password'"
                    :placeholder="t('views.auth.forgotPassword.newPassword')"
                  >
                    <template #suffix>
                      <span
                        class="material-symbols-outlined visibility-icon"
                        @click="passwordVisible = !passwordVisible"
                      >
                        {{ passwordVisible ? 'visibility_off' : 'visibility' }}
                      </span>
                    </template>
                  </a-input>
                </a-form-item>
              </div>

              <!-- Confirm Password -->
              <div class="form-field">
                <div class="field-label-row">
                  <label class="field-label">{{ t('views.auth.forgotPassword.confirmPassword') }}</label>
                  <span v-if="formData.newPassword" class="strength-label" :class="strengthClass">
                    {{ strengthLabel }}
                  </span>
                </div>
                <a-form-item name="confirmPassword" class="field-item">
                  <a-input
                    v-model:value="formData.confirmPassword"
                    :type="confirmPasswordVisible ? 'text' : 'password'"
                    :placeholder="t('views.auth.forgotPassword.confirmPassword')"
                  >
                    <template #suffix>
                      <span
                        class="material-symbols-outlined visibility-icon"
                        @click="confirmPasswordVisible = !confirmPasswordVisible"
                      >
                        {{ confirmPasswordVisible ? 'visibility_off' : 'visibility' }}
                      </span>
                    </template>
                  </a-input>
                </a-form-item>
                <!-- Strength Meter -->
                <div class="strength-meter">
                  <div
                    v-for="n in 4"
                    :key="n"
                    class="strength-segment"
                    :class="{ active: n <= passwordStrength }"
                  ></div>
                </div>
              </div>

              <!-- Submit Button -->
              <a-form-item class="submit-item">
                <a-button
                  type="primary"
                  html-type="submit"
                  block
                  :loading="loading"
                  class="gradient-btn"
                >
                  {{ t('views.auth.forgotPassword.submitReset') }}
                  <span class="material-symbols-outlined btn-icon">arrow_forward</span>
                </a-button>
              </a-form-item>
            </a-form>

            <!-- Footer Links -->
            <div class="card-footer">
              <button class="footer-link" @click="step = 1">
                <span class="material-symbols-outlined link-icon">refresh</span>
                {{ t('views.auth.forgotPassword.submit') }}
              </button>
              <router-link to="/login" class="footer-link">
                <span class="material-symbols-outlined link-icon">arrow_back</span>
                {{ t('views.auth.forgotPassword.backToLogin') }}
              </router-link>
            </div>
          </template>
        </div>

        <!-- Telemetry Column -->
        <div class="telemetry-column">
          <!-- Recovery Telemetry Card -->
          <div class="telemetry-card">
            <div class="telemetry-stripe"></div>
            <div class="telemetry-header">
              <span class="font-mono-label">{{ t('views.auth.forgotPassword.recoveryTelemetry') }}</span>
              <span class="live-dot"></span>
            </div>
            <div class="telemetry-rows">
              <div class="telemetry-row">
                <span class="telemetry-key">{{ t('views.auth.forgotPassword.channel') }}</span>
                <span class="telemetry-value">{{ t('views.auth.forgotPassword.secureMail') }}</span>
              </div>
              <div class="telemetry-row">
                <span class="telemetry-key">{{ t('views.auth.forgotPassword.ipOrigin') }}</span>
                <span class="telemetry-value">192.168.0.104</span>
              </div>
              <div class="telemetry-row">
                <span class="telemetry-key">{{ t('views.auth.forgotPassword.agent') }}</span>
                <span class="telemetry-value">PROX_CORE_V8</span>
              </div>
              <div class="telemetry-row">
                <span class="telemetry-key">{{ t('views.auth.forgotPassword.ttl') }}</span>
                <span class="telemetry-value primary">{{ countdown }}s</span>
              </div>
              <div class="telemetry-row">
                <span class="telemetry-key">{{ t('views.auth.forgotPassword.attemptRate') }}</span>
                <span class="telemetry-value">1 / 3</span>
              </div>
            </div>
          </div>

          <!-- Secure Protocol Card -->
          <div class="protocol-card">
            <div class="protocol-header">
              <span class="material-symbols-outlined protocol-icon">verified_user</span>
              <span class="protocol-title">{{ t('views.auth.forgotPassword.secureProtocol') }}</span>
            </div>
            <p class="protocol-desc">
              {{ t('views.auth.forgotPassword.protocolDesc') }}
            </p>
            <div class="protocol-badge">
              <span class="material-symbols-outlined badge-icon">lock</span>
              <span class="font-mono-label">{{ t('views.auth.forgotPassword.endToEndActive') }}</span>
            </div>
          </div>

          <!-- Decorative Asset Cell -->
          <div class="decorative-cell">
            <div class="decorative-bg"></div>
            <div class="decorative-overlay"></div>
            <div class="decorative-badge">
              <span class="font-mono-label">{{ t('views.auth.forgotPassword.sysLinkOk') }}</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="page-footer">
      <div class="footer-left">
        <span class="font-mono-label">© 2024 PROMANAGE OPS CORE</span>
        <div class="footer-links">
          <a href="#" class="footer-link-text">{{ t('views.auth.forgotPassword.privacyProtocol') || 'Privacy Protocol' }}</a>
          <a href="#" class="footer-link-text">{{ t('views.auth.forgotPassword.termsOfService') || 'Terms of Service' }}</a>
          <a href="#" class="footer-link-text">{{ t('views.auth.forgotPassword.apiStatus') || 'API Status' }}</a>
        </div>
      </div>
      <div class="footer-right">
        <span class="status-dot"></span>
        <span class="font-mono-label">V.2.4.0-STABLE</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
import { MailOutlined } from '@ant-design/icons-vue'
import LanguageToggle from '@/components/common/LanguageToggle.vue'
import type { FormInstance } from 'ant-design-vue'
import * as authApi from '@/api/modules/auth'

const { t } = useI18n()
const router = useRouter()

// 当前步骤：1-发送验证码，2-重置密码
const step = ref(1)

// 表单引用
const formRef1 = ref<FormInstance>()
const formRef2 = ref<FormInstance>()

// 表单数据
const formData = reactive({
  email: '',
  verificationCode: '',
  newPassword: '',
  confirmPassword: ''
})

// 加载状态
const loading = ref(false)

// Password visibility
const passwordVisible = ref(false)
const confirmPasswordVisible = ref(false)

// OTP digits
const otpDigits = reactive(['', '', '', '', '', ''])

const handleOtpInput = (event: Event, index: number) => {
  const target = event.target as HTMLInputElement
  const value = target.value.slice(-1)
  if (value && !/^\d$/.test(value)) {
    otpDigits[index] = ''
    return
  }
  otpDigits[index] = value
  formData.verificationCode = otpDigits.join('')
  if (value && index < 5) {
    const next = document.querySelector(`[data-otp-index="${index + 1}"]`) as HTMLInputElement
    next?.focus()
  }
}

const handleOtpKeydown = (event: KeyboardEvent, index: number) => {
  if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
    const prev = document.querySelector(`[data-otp-index="${index - 1}"]`) as HTMLInputElement
    prev?.focus()
  }
}

// Countdown timer
const countdown = ref(600)
const countdownFormatted = computed(() => {
  const m = Math.floor(countdown.value / 60)
    .toString()
    .padStart(2, '0')
  const s = (countdown.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})

let countdownInterval: ReturnType<typeof setInterval>

watch(step, (newStep) => {
  if (newStep === 2) {
    countdown.value = 600
    clearInterval(countdownInterval)
    countdownInterval = setInterval(() => {
      if (countdown.value > 0) countdown.value--
    }, 1000)
  }
})

onUnmounted(() => {
  clearInterval(countdownInterval)
})

// Masked email
const maskedEmail = computed(() => {
  if (!formData.email) return 'o***@***.com'
  const atIndex = formData.email.indexOf('@')
  if (atIndex === -1) return 'o***@***.com'
  const local = formData.email.slice(0, atIndex)
  const domain = formData.email.slice(atIndex + 1)
  if (!local || !domain) return 'o***@***.com'
  return `${local.charAt(0)}***@${domain.slice(0, 3)}***.com`
})

// Password strength
const passwordStrength = computed(() => {
  const len = formData.newPassword.length
  if (len === 0) return 0
  if (len < 6) return 1
  if (len < 8) return 2
  if (len < 12) return 3
  return 4
})

const strengthLabel = computed(() => {
  const s = passwordStrength.value
  if (s === 1) return t('views.auth.register.strengthWeak')
  if (s === 2) return t('views.auth.register.strengthFair')
  if (s === 3) return t('views.auth.register.strengthRobust')
  return t('views.auth.register.strengthOptimal')
})

const strengthClass = computed(() => {
  const s = passwordStrength.value
  if (s <= 1) return 'weak'
  if (s === 2) return 'fair'
  if (s === 3) return 'robust'
  return 'strong'
})

// 自定义验证函数
const validateConfirmPassword = (_rule: unknown, value: string) => {
  if (value && value !== formData.newPassword) {
    return Promise.reject(new Error(t('views.auth.forgotPassword.passwordMismatch')))
  }
  return Promise.resolve()
}

// 步骤1验证规则
const rulesStep1 = computed(() => ({
  email: [
    { required: true, message: t('views.auth.forgotPassword.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('views.auth.forgotPassword.emailInvalid'), trigger: 'blur' }
  ]
}))

// 步骤2验证规则
const rulesStep2 = computed(() => ({
  verificationCode: [
    { required: true, message: t('views.auth.forgotPassword.codeRequired'), trigger: 'blur' },
    { len: 6, message: t('views.auth.forgotPassword.codeLength'), trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: t('views.auth.forgotPassword.passwordRequired'), trigger: 'blur' },
    { min: 6, message: t('views.auth.forgotPassword.passwordMin'), trigger: 'blur' },
    { max: 20, message: t('views.auth.forgotPassword.passwordMax'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('views.auth.forgotPassword.confirmPasswordRequired'), trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}))

// 发送验证码
const handleSendCode = async () => {
  try {
    loading.value = true

    await authApi.sendResetCode(formData.email)

    message.success(t('views.auth.forgotPassword.sendSuccess'))

    // 进入下一步
    step.value = 2
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : t('views.auth.forgotPassword.sendError')
    message.error(errorMsg)
  } finally {
    loading.value = false
  }
}

// 重置密码
const handleResetPassword = async () => {
  try {
    loading.value = true

    await authApi.resetPassword({
      email: formData.email,
      verificationCode: formData.verificationCode,
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword
    })

    message.success(t('views.auth.forgotPassword.resetSuccess'))

    // 跳转到登录页
    router.push('/login')
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : t('views.auth.forgotPassword.resetError')
    message.error(errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
@use "@/assets/styles/variables.scss" as *;

/* ─── Design Tokens ─── */
$bg-base: var(--surface-container-lowest);
$surface: var(--surface);
$primary: var(--electric-blue);
$text-primary: var(--text-primary);
$text-secondary: var(--text-secondary);
$text-muted: var(--text-muted);
$outline-variant: var(--outline-variant);
$success: var(--accent-success);
$danger: var(--accent-error);

/* ─── Page Layout ─── */
.forgot-password-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: $bg-base;
  font-family: 'Inter', var(--font-body), sans-serif;
  color: $text-primary;
}

/* ─── Top Navbar ─── */
.top-navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 48px;
  padding: 0 24px;
  background: $surface;
  border-bottom: 1px solid $outline-variant;
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand-wordmark {
  font-family: 'Lexend', var(--font-display), sans-serif;
  font-size: 18px;
  font-weight: 900;
  color: $primary;
  letter-spacing: -0.03em;
}

.navbar-links {
  display: none;

  @media (min-width: $breakpoint-md) {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-left: 32px;
  }
}

.navbar-link {
  font-size: 14px;
  font-weight: 500;
  color: $text-muted;
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: $primary;
  }
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.navbar-icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  background: none;
  border: none;
  cursor: pointer;
  color: $text-muted;
  transition: color 0.2s ease;

  &:hover {
    color: $primary;
  }

  .material-symbols-outlined {
    font-size: 20px;
  }
}

.navbar-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid $outline-variant;
  background: var(--surface-container-high);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

/* ─── Main Content ─── */
.main-content {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  max-width: 856px;
  width: 100%;

  @media (min-width: $breakpoint-md) {
    flex-direction: row;
  }
}

/* ─── Reset Card ─── */
.reset-card {
  width: 100%;
  max-width: 560px;
  background: $surface;
  border: 1px solid $outline-variant;
  border-radius: 12px;
  padding: 48px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-sm);

  @media (max-width: $breakpoint-sm) {
    padding: 32px 20px;
  }
}

.card-accent-stripe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: $primary;
}

/* ─── Step Pills ─── */
.step-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.step-pill {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 9999px;
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1;

  &.success {
    background: rgba($success, 0.1);
    color: $success;
    border: 1px solid rgba($success, 0.2);
  }

  &.active {
    background: rgba($primary, 0.1);
    color: $primary;
    border: 2px solid $primary;
  }

  &.muted {
    background: var(--surface-container);
    color: var(--text-muted);
    border: 1px solid $outline-variant;
  }
}

.pill-icon {
  font-size: 14px;
}

.font-mono-label {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

/* ─── Card Header ─── */
.card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title {
  font-family: 'Lexend', var(--font-display), sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: $text-primary;
  line-height: 1.15;
  letter-spacing: -0.015em;
  margin: 0;
}

.card-subtitle {
  font-family: 'Inter', var(--font-body), sans-serif;
  font-size: 14px;
  color: $text-secondary;
  line-height: 1.5;
  margin: 0;
}

.countdown-text {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: $primary;
}

/* ─── Form Fields ─── */
.reset-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $text-secondary;
}

.field-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.strength-label {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  &.weak {
    color: $danger;
  }

  &.fair {
    color: #f59e0b;
  }

  &.robust,
  &.strong {
    color: $success;
  }
}

.field-item {
  margin-bottom: 0 !important;

  :deep(.ant-input-affix-wrapper) {
    height: 44px;
    background: var(--surface-container) !important;
    border: 1px solid $outline-variant !important;
    border-radius: 8px;
    padding: 0 12px;
    transition: all 0.2s ease;

    .ant-input {
      background: transparent !important;
      color: $text-primary !important;
      font-size: 14px;
      font-family: 'Inter', var(--font-body), sans-serif;

      &::placeholder {
        color: $text-muted !important;
      }
    }

    .field-icon {
      color: $text-muted !important;
      font-size: 16px;
      margin-right: 8px;
    }

    &:hover {
      border-color: $primary !important;
    }

    &:focus,
    &:focus-within {
      border-color: $primary !important;
      box-shadow: 0 0 0 4px var(--accent-primary-dim) !important;
    }

    /* input autocomplete background fix */
    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus,
    input:-webkit-autofill:active {
      -webkit-box-shadow: 0 0 0 1000px var(--surface-container) inset !important;
      -webkit-text-fill-color: var(--text-primary) !important;
      transition: background-color 5000s ease-in-out 0s;
    }
  }

  :deep(.ant-input-affix-wrapper-focused) {
    border-color: $primary !important;
    box-shadow: 0 0 0 4px var(--accent-primary-dim) !important;
  }
}

.visibility-icon {
  font-size: 18px;
  color: $text-muted;
  cursor: pointer;
  user-select: none;
  transition: color 0.2s ease;

  &:hover {
    color: $primary;
  }
}

/* ─── OTP Input ─── */
.otp-form-item {
  position: relative;
  margin-bottom: 0 !important;
}

.otp-hidden-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
  padding: 0;
  border: none;
}

.otp-boxes {
  display: flex;
  gap: 8px;
}

.otp-box {
  width: 44px;
  height: 44px;
  background: $surface;
  border: 1px solid $outline-variant;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: $text-primary;
  text-align: center;
  transition: all 0.2s ease;
  outline: none;

  &:hover {
    border-color: $primary;
  }

  &:focus {
    border-color: $primary;
    box-shadow: 0 0 0 4px var(--accent-primary-dim);
  }
}

/* ─── Strength Meter ─── */
.strength-meter {
  display: flex;
  gap: 4px;
  height: 4px;
  width: 100%;
  background: var(--surface-container);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 4px;
}

.strength-segment {
  flex: 1;
  height: 100%;
  background: var(--outline-variant);
  border-radius: 2px;
  transition: background 0.3s ease;

  &.active {
    background: $success;
  }
}

/* ─── Gradient Button ─── */
.submit-item {
  margin-bottom: 0 !important;
  margin-top: 4px;
}

.gradient-btn {
  height: 48px;
  background: linear-gradient(to right, $primary, #38bdf8);
  border: none;
  border-radius: 8px;
  font-family: 'Inter', var(--font-body), sans-serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #ffffff;
  box-shadow: 0 4px 6px -1px rgba($primary, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px -2px rgba($primary, 0.3);
    background: linear-gradient(to right, $primary, #38bdf8);
  }

  &:active {
    transform: scale(0.98);
  }

  .btn-icon {
    font-size: 18px;
  }
}

/* ─── Card Footer ─── */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-link {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $text-secondary;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: color 0.2s ease;
  padding: 0;

  &:hover {
    color: $primary;
  }

  .link-icon {
    font-size: 16px;
  }
}

/* ─── Telemetry Column ─── */
.telemetry-column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (min-width: $breakpoint-md) {
    width: 280px;
    flex-shrink: 0;
  }
}

.telemetry-card,
.protocol-card,
.decorative-cell {
  background: $surface;
  border: 1px solid $outline-variant;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  box-shadow: var(--shadow-sm);
}

/* Telemetry Card */
.telemetry-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.telemetry-stripe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: $danger;
}

.telemetry-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid $outline-variant;
  padding-bottom: 12px;
}

.live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: $success;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.telemetry-rows {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.telemetry-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.telemetry-key {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $text-muted;
}

.telemetry-value {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: $text-primary;

  &.primary {
    color: $primary;
  }
}

/* Protocol Card */
.protocol-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--surface-container-low);
  border-color: var(--outline-variant);
}

.protocol-header {
  display: flex;
  align-items: center;
  gap: 12px;
  color: $text-primary;
}

.protocol-icon {
  font-size: 20px;
  color: $primary;
}

.protocol-title {
  font-family: 'Inter', var(--font-body), sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.protocol-desc {
  font-size: 12px;
  line-height: 1.45;
  color: $text-secondary;
  margin: 0;
}

.protocol-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  color: $success;
  padding-top: 4px;

  .badge-icon {
    font-size: 16px;
  }
}

/* Decorative Cell */
.decorative-cell {
  height: 120px;
  position: relative;
  overflow: hidden;
}

.decorative-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, var(--surface-container) 0%, var(--surface-container-high) 100%);
}

.decorative-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, var(--surface) 0%, transparent 100%);
}

.decorative-badge {
  position: absolute;
  bottom: 12px;
  left: 12px;

  span {
    background: var(--surface);
    padding: 4px 8px;
    border-radius: 4px;
    color: $text-primary;
    border: 1px solid var(--outline-variant);
  }
}

/* ─── Page Footer ─── */
.page-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 12px 24px;
  border-top: 1px solid $outline-variant;
  background: $surface;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;

  .font-mono-label {
    color: $text-muted;
  }
}

.footer-links {
  display: flex;
  gap: 16px;
}

.footer-link-text {
  font-family: 'JetBrains Mono', var(--font-mono), monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $text-muted;
  text-decoration: underline;
  transition: color 0.2s ease;

  &:hover {
    color: $primary;
  }
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 8px;

  .font-mono-label {
    color: $text-muted;
  }
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: $success;
}

/* ─── Responsive ─── */
@media (max-width: $breakpoint-md) {
  .content-wrapper {
    flex-direction: column;
    align-items: center;
  }

  .telemetry-column {
    width: 100%;
    max-width: 560px;
  }

  .page-footer {
    flex-direction: column;
    text-align: center;
  }
}

@media (max-width: $breakpoint-sm) {
  .reset-card {
    padding: 32px 20px;
  }

  .card-title {
    font-size: 24px;
  }

  .step-pills {
    gap: 6px;
  }

  .step-pill {
    font-size: 10px;
    padding: 3px 8px;
  }

  .card-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
