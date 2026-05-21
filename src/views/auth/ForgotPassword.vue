<template>
  <main class="form-card">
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
      </div>

      <!-- Header -->
      <div class="form-header">
        <span class="mono-label--accent">STEP 01</span>
        <h1>{{ t('views.auth.forgotPassword.title') }}</h1>
        <p>{{ t('views.auth.forgotPassword.subtitle') }}</p>
      </div>

      <a-form
        ref="formRef1"
        :model="formData"
        :rules="rulesStep1"
        layout="vertical"
        class="reset-form"
        @finish="handleSendCode"
      >
        <!-- Email Input -->
        <a-form-item name="email" :label="t('views.auth.forgotPassword.email')">
          <a-input
            v-model:value="formData.email"
            size="large"
            :placeholder="t('views.auth.forgotPassword.emailPlaceholder')"
          >
            <template #prefix>
              <MailOutlined />
            </template>
          </a-input>
        </a-form-item>

        <!-- Submit Button -->
        <a-form-item class="submit-item">
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
            class="submit-btn"
          >
            {{ t('views.auth.forgotPassword.submit') }}
          </a-button>
        </a-form-item>
      </a-form>

      <!-- Footer Links -->
      <div class="form-footer">
        <router-link to="/login">
          {{ t('views.auth.forgotPassword.backToLogin') }}
        </router-link>
      </div>
    </template>

    <!-- Step 2: Verify & Reset -->
    <template v-else>
      <!-- Step Pills -->
      <div class="step-pills">
        <div class="step-pill success">
          <span class="font-mono-label">VERIFIED_IDENTITY</span>
        </div>
        <div class="step-pill active">
          <span class="font-mono-label">SET NEW CREDENTIALS</span>
        </div>
      </div>

      <!-- Header -->
      <div class="form-header">
        <span class="mono-label--accent">STEP 02</span>
        <h1>{{ t('views.auth.forgotPassword.titleVerify') }}</h1>
        <p>
          {{ t('views.auth.forgotPassword.codeSentTo') }} {{ maskedEmail }} ·
          <span class="countdown-text">{{ t('views.auth.forgotPassword.expiresIn') }} {{ countdownFormatted }}</span>
        </p>
      </div>

      <a-form
        ref="formRef2"
        :model="formData"
        :rules="rulesStep2"
        layout="vertical"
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
        <a-form-item name="newPassword" :label="t('views.auth.forgotPassword.newPassword')">
          <a-input-password
            v-model:value="formData.newPassword"
            size="large"
            :placeholder="t('views.auth.forgotPassword.newPassword')"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <!-- Confirm Password -->
        <a-form-item name="confirmPassword" :label="t('views.auth.forgotPassword.confirmPassword')">
          <template #extra>
            <div v-if="formData.newPassword" class="strength-meter-container">
              <div class="strength-label-row">
                <span class="strength-label" :class="strengthClass">
                  {{ strengthLabel }}
                </span>
              </div>
              <div class="strength-meter">
                <div
                  v-for="n in 4"
                  :key="n"
                  class="strength-segment"
                  :class="{ active: n <= passwordStrength }"
                ></div>
              </div>
            </div>
          </template>
          <a-input-password
            v-model:value="formData.confirmPassword"
            size="large"
            :placeholder="t('views.auth.forgotPassword.confirmPassword')"
          >
            <template #prefix>
              <SafetyCertificateOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <!-- Submit Button -->
        <a-form-item class="submit-item">
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
            class="submit-btn"
          >
            {{ t('views.auth.forgotPassword.submitReset') }}
          </a-button>
        </a-form-item>
      </a-form>

      <!-- Footer Links -->
      <div class="form-footer">
        <div style="display: flex; justify-content: space-between; width: 100%;">
          <a href="#" style="color: var(--text-tertiary);" @click.prevent="step = 1">
            {{ t('views.auth.forgotPassword.submit') }}
          </a>
          <router-link to="/login">
            {{ t('views.auth.forgotPassword.backToLogin') }}
          </router-link>
        </div>
      </div>
    </template>
  </main>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
import { MailOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons-vue'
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
    message.success(t('views.auth.forgotPassword.resetSuccess') || '密码重置成功')
    router.push('/login')
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : t('views.auth.forgotPassword.resetError')
    message.error(errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
@use "@/assets/styles/variables.scss" as *;

.form-card {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 48px;
  box-shadow: var(--shadow-md);
  width: 100%;
  max-width: 460px;

  @media (max-width: 640px) {
    padding: 32px 24px;
  }

  .step-pills {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;

    .step-pill {
      flex: 1;
      height: 4px;
      background: var(--surface-container-highest);
      border-radius: 2px;
      position: relative;

      .font-mono-label {
        position: absolute;
        top: 8px;
        left: 0;
        font-family: var(--font-mono);
        font-size: 8px;
        color: var(--text-muted);
        white-space: nowrap;
        opacity: 0;
        transition: opacity 0.3s;
      }

      &.active {
        background: var(--electric-blue);
        .font-mono-label {
          opacity: 1;
          color: var(--electric-blue);
        }
      }

      &.success {
        background: var(--accent-success);
        .font-mono-label {
          opacity: 1;
          color: var(--accent-success);
        }
      }
    }
  }

  .form-header {
    margin-bottom: var(--space-6);
    margin-top: 24px;

    .mono-label--accent {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--electric-blue);
      display: block;
      margin-bottom: var(--space-2);
    }

    h1 {
      color: var(--text-primary);
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 600;
      letter-spacing: -0.015em;
      margin: 0 0 var(--space-2);
    }

    p {
      color: var(--text-tertiary);
      font-size: 14px;
      margin: 0;
    }
  }

  .reset-form {
    :deep(.ant-form-item) {
      margin-bottom: 20px;
    }

    :deep(.ant-form-item-label > label) {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      color: var(--text-secondary);
    }

    :deep(.ant-input-affix-wrapper) {
      height: 48px;
      background: var(--surface-container-low) !important;
      border: 1px solid var(--outline-variant) !important;
      border-radius: 8px;
      padding: 0 16px;
      transition: all 0.2s ease;

      .ant-input {
        background: transparent !important;
        color: var(--text-primary) !important;
        font-size: 14px;

        &::placeholder {
          color: var(--text-muted) !important;
        }
      }

      .anticon {
        color: var(--text-muted) !important;
        font-size: 16px;
        margin-right: 8px;
      }

      &:hover {
        border-color: var(--electric-blue) !important;
      }

      &:focus,
      &:focus-within {
        border-color: var(--electric-blue) !important;
        box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15) !important;
      }
    }
  }

  .submit-btn {
    height: 48px;
    background: var(--electric-blue);
    border-color: var(--electric-blue);
    color: #ffffff;
    font-weight: 600;
    border-radius: 8px;
    font-size: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.2s ease;

    &:hover {
      background: #38bdf8 !important;
      border-color: #38bdf8 !important;
    }
  }

  .form-footer {
    margin-top: var(--space-6);
    text-align: center;
    font-size: 13px;
    color: var(--text-tertiary);

    a {
      color: var(--electric-blue);
      font-weight: 600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;

  .field-label {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-secondary);
  }

  .otp-form-item {
    margin-bottom: 0 !important;
    height: 0;
    overflow: hidden;
  }

  .otp-boxes {
    display: flex;
    justify-content: space-between;
    gap: 8px;

    .otp-box {
      width: 48px;
      height: 48px;
      background: var(--surface-container-low);
      border: 1px solid var(--outline-variant);
      border-radius: 8px;
      text-align: center;
      font-family: var(--font-mono);
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
      transition: all 0.2s ease;

      &:focus {
        outline: none;
        border-color: var(--electric-blue);
        box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
      }
    }
  }
}

.countdown-text {
  font-family: var(--font-mono);
  color: var(--accent-warning);
}

/* Password Strength Meter */
.strength-meter-container {
  margin-top: 8px;
  width: 100%;

  .strength-label-row {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 4px;

    .strength-label {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.05em;

      &.weak { color: var(--accent-error); }
      &.fair { color: var(--accent-warning); }
      &.robust { color: var(--electric-blue); }
      &.strong { color: var(--accent-success); }
    }
  }

  .strength-meter {
    display: flex;
    gap: 4px;
    height: 4px;

    .strength-segment {
      flex: 1;
      background: var(--surface-container-highest);
      border-radius: 2px;
      transition: background 0.3s ease;

      &.active {
        .weak & { background: var(--accent-error); }
        .fair & { background: var(--accent-warning); }
        .robust & { background: var(--electric-blue); }
        .strong & { background: var(--accent-success); }
      }
    }
  }
}
</style>
