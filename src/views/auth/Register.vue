<template>
  <div class="register-shell">
    <div class="lang-toggle-container">
      <LanguageToggle />
    </div>
    <!-- Ambient bg same as Login (deep space + 2 blurred orbs) -->
    <div class="ambient-bg">
      <div class="decoration-circle circle-1" />
      <div class="decoration-circle circle-2" />
    </div>

    <div class="register-grid">
      <!-- Editorial side panel (hidden < 1024px) -->
      <aside class="editorial-panel">
        <header>
          <span class="mono-label--muted">{{ t('views.auth.register.bannerSub1') }}</span>
          <span class="mono-label--muted">{{ t('views.auth.register.bannerSub2') }}</span>
        </header>
        <section class="what-you-get">
          <span class="mono-label--muted">{{ t('views.auth.register.bannerGetTitle') }}</span>
          <ul>
            <li>
              <span class="mono-data">{{ t('views.auth.register.bannerGetItems.identity.title') }}</span>
              <p>{{ t('views.auth.register.bannerGetItems.identity.desc') }}</p>
            </li>
            <li>
              <span class="mono-data">{{ t('views.auth.register.bannerGetItems.workspace.title') }}</span>
              <p>{{ t('views.auth.register.bannerGetItems.workspace.desc') }}</p>
            </li>
            <li>
              <span class="mono-data">{{ t('views.auth.register.bannerGetItems.hermes.title') }}</span>
              <p>{{ t('views.auth.register.bannerGetItems.hermes.desc') }}</p>
            </li>
          </ul>
        </section>
        <footer class="operator-stats">
          <span class="mono-label--muted">{{ t('views.auth.register.bannerStatsTitle') }}</span>
          <div class="stats-grid">
            <div>
              <span class="mono-label">{{ t('views.auth.register.bannerStats.workspaces') }}</span>
              <span class="metric-numeral--sm">12</span>
            </div>
            <div>
              <span class="mono-label">{{ t('views.auth.register.bannerStats.agents') }}</span>
              <span class="metric-numeral--sm">47</span>
            </div>
            <div>
              <span class="mono-label">{{ t('views.auth.register.bannerStats.avgOnboard') }}</span>
              <span class="metric-numeral--sm">2.4m</span>
            </div>
          </div>
        </footer>
      </aside>

      <!-- Form card -->
      <main class="form-card">
        <div class="form-header">
          <span class="mono-label--accent">{{ t('views.auth.register.step') }}</span>
          <h1>{{ t('views.auth.register.title') }}</h1>
          <p>{{ t('views.auth.register.subtitle') }}</p>
        </div>

        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          layout="vertical"
          class="register-form"
          @finish="handleSubmit"
        >
          <a-form-item name="username" :label="t('views.auth.register.username')">
            <a-input
              v-model:value="formData.username"
              size="large"
              :placeholder="t('views.auth.register.usernamePlaceholder')"
            >
              <template #prefix>
                <UserOutlined />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="email" :label="t('views.auth.register.email')">
            <a-input
              v-model:value="formData.email"
              size="large"
              :placeholder="t('views.auth.register.emailPlaceholder')"
            >
              <template #prefix>
                <MailOutlined />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="password" :label="t('views.auth.register.password')">
            <a-input-password
              v-model:value="formData.password"
              size="large"
              :placeholder="t('views.auth.register.passwordPlaceholder')"
            >
              <template #prefix>
                <LockOutlined />
              </template>
            </a-input-password>
            <div v-if="formData.password" class="strength-meter-container">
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
          </a-form-item>

          <a-form-item name="confirmPassword" :label="t('views.auth.register.confirmPassword')">
            <a-input-password
              v-model:value="formData.confirmPassword"
              size="large"
              :placeholder="t('views.auth.register.confirmPasswordPlaceholder')"
            >
              <template #prefix>
                <SafetyCertificateOutlined />
              </template>
            </a-input-password>
          </a-form-item>

          <a-form-item name="agreement" class="agreement-item">
            <a-checkbox v-model:checked="formData.agreement">
              <span class="agreement-text">
                {{ t('common.agreement') }}
                <a href="#" @click.prevent="showTerms">{{ t('common.terms') }}</a>
                {{ t('common.and') }}
                <a href="#" @click.prevent="showPrivacy">{{ t('common.privacy') }}</a>
              </span>
            </a-checkbox>
          </a-form-item>

          <a-form-item class="submit-item">
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              block
              :loading="loading"
              class="submit-btn"
            >
              {{ t('views.auth.register.submit') }}
            </a-button>
          </a-form-item>
        </a-form>

        <div class="form-footer">
          {{ t('views.auth.register.hasAccount') }}
          <router-link to="/login">{{ t('views.auth.register.loginNow') }}</router-link>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
import LanguageToggle from '@/components/common/LanguageToggle.vue'
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  SafetyCertificateOutlined
} from '@ant-design/icons-vue'
import type { FormInstance } from 'ant-design-vue'
import * as authApi from '@/api/modules/auth'

const { t } = useI18n()
const router = useRouter()

// 表单引用
const formRef = ref<FormInstance>()

// 表单数据
const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

// 加载状态
const loading = ref(false)

// Password strength computed properties
const passwordStrength = computed(() => {
  const len = formData.password.length
  if (len === 0) return 0
  if (len < 6) return 1
  if (len < 8) return 2
  if (len < 12) return 3
  return 4
})

const strengthLabel = computed(() => {
  const s = passwordStrength.value
  if (s === 0) return ''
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
  if (value && value !== formData.password) {
    return Promise.reject(new Error(t('views.auth.register.passwordMismatch')))
  }
  return Promise.resolve()
}

// 表单验证规则
const rules = computed(() => ({
  username: [
    { required: true, message: t('views.auth.register.usernameRequired'), trigger: 'blur' },
    { min: 3, message: t('views.auth.register.usernameMin'), trigger: 'blur' },
    { max: 20, message: t('views.auth.register.usernameMax'), trigger: 'blur' }
  ],
  email: [
    { required: true, message: t('views.auth.register.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('views.auth.register.emailInvalid'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('views.auth.register.passwordRequired'), trigger: 'blur' },
    { min: 6, message: t('views.auth.register.passwordMin'), trigger: 'blur' },
    { max: 20, message: t('views.auth.register.passwordMax'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('views.auth.register.confirmPasswordRequired'), trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  agreement: [
    {
      validator: (_rule: unknown, value: boolean) => {
        if (!value) {
          return Promise.reject(new Error(t('views.auth.register.agreementRequired')))
        }
        return Promise.resolve()
      },
      trigger: 'change'
    }
  ]
}))

// 提交注册
const handleSubmit = async () => {
  try {
    loading.value = true

    // 调用注册API
    await authApi.register({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword
    })

    message.success(t('views.auth.register.success'))

    // 跳转到登录页面
    router.push('/login')
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : t('views.auth.register.error')
    message.error(errorMsg)
  } finally {
    loading.value = false
  }
}

// 显示服务条款
const showTerms = () => {
  message.info(t('views.auth.register.termsDev'))
}

// 显示隐私政策
const showPrivacy = () => {
  message.info(t('views.auth.register.privacyDev'))
}
</script>

<style lang="scss" scoped>
@use "@/assets/styles/variables.scss" as *;

.lang-toggle-container {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 100;
}

/* ==================== Styling Design Tokens ==================== */
$surface: var(--surface);
$surface-container: var(--surface-container);
$surface-container-low: var(--surface-container-low);
$surface-container-lowest: var(--surface-container-lowest);
$surface-container-high: var(--surface-container-high);
$text-primary: var(--text-primary);
$text-secondary: var(--text-secondary);
$text-muted: var(--text-muted);
$outline: var(--outline);
$outline-variant: var(--outline-variant);
$accent-primary: var(--accent-primary);
$accent-primary-dim: var(--accent-primary-dim);

.register-shell {
  min-height: 100vh;
  background: var(--bg-base);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  overflow: hidden;
}

.ambient-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;

  .decoration-circle {
    position: absolute;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.25;

    &.circle-1 {
      width: 600px;
      height: 600px;
      background: #1e3a8a;
      top: -200px;
      left: -100px;
      animation: float 20s ease-in-out infinite;
    }
    &.circle-2 {
      width: 500px;
      height: 500px;
      background: #312e81;
      bottom: -150px;
      right: -100px;
      animation: float 25s ease-in-out infinite reverse;
    }
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-30px) scale(1.05); }
}

.register-grid {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 5fr 7fr;
  width: 100%;
  max-width: 1120px;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.editorial-panel {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-10);
  color: var(--text-secondary);
  padding-right: 48px;

  @media (max-width: 1024px) {
    display: none;
  }

  header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);

    .mono-label--muted {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
  }

  .what-you-get {
    .mono-label--muted {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    ul {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      margin-top: var(--space-4);
    }

    li {
      padding: var(--space-4);
      border-radius: var(--radius-lg);
      background: var(--surface-container-low);
      border: 1px solid var(--outline-variant);
    }

    .mono-data {
      font-family: var(--font-mono);
      font-size: 14px;
      color: var(--electric-blue);
      font-weight: 600;
      letter-spacing: 0.04em;
    }

    p {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--text-tertiary);
    }
  }

  .operator-stats {
    .mono-label--muted {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--space-3);
      margin-top: var(--space-3);

      > div {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: var(--space-3);
        background: var(--surface-container-low);
        border-radius: var(--radius-lg);
        border: 1px solid var(--outline-variant);

        .mono-label {
          font-family: var(--font-mono);
          font-size: 9px;
          font-weight: 500;
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .metric-numeral--sm {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
          color: var(--text-primary);
        }
      }
    }
  }
}

.form-card {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 48px;
  box-shadow: var(--shadow-md);
  width: 100%;

  @media (max-width: 640px) {
    padding: 32px 24px;
  }

  .form-header {
    margin-bottom: var(--space-6);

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

  .register-form {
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

      /* input autocomplete background fix */
      input:-webkit-autofill,
      input:-webkit-autofill:hover,
      input:-webkit-autofill:focus,
      input:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px var(--surface-container-low) inset !important;
        -webkit-text-fill-color: var(--text-primary) !important;
        transition: background-color 5000s ease-in-out 0s;
      }
    }

    :deep(.ant-input-affix-wrapper-focused) {
      border-color: var(--electric-blue) !important;
      box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15) !important;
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

  .agreement-text {
    font-size: 13px;
    color: var(--text-tertiary);

    a {
      color: var(--electric-blue);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  :deep(.ant-checkbox-inner) {
    border-color: var(--outline-variant);
    background: var(--surface-container-lowest);

    &::after {
      border-color: var(--electric-blue);
    }
  }

  :deep(.ant-checkbox-checked .ant-checkbox-inner) {
    background: var(--electric-blue);
    border-color: var(--electric-blue);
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

/* Password Strength Meter */
.strength-meter-container {
  margin-top: 8px;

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
