<template>
  <div class="auth-card">
    <header class="auth-header">
      <span class="mono-label">01 / OPERATIONS LOGIN</span>
      <h2 class="auth-title">{{ t('views.auth.login.title') }}</h2>
    </header>

    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      layout="vertical"
      class="login-form"
      @finish="handleSubmit"
    >
      <!-- Email Input -->
      <div class="form-field">
        <label class="field-label">{{ t('views.auth.login.username') }}</label>
        <a-form-item name="username" class="field-item">
          <a-input
            v-model:value="formData.username"
            size="large"
            placeholder="operator@promanage.sys"
            :class="{ 'error-shake': loginError }"
            @input="loginError = false"
          >
            <template #prefix>
              <MailOutlined class="field-icon" />
            </template>
          </a-input>
        </a-form-item>
      </div>

      <!-- Passphrase Input -->
      <div class="form-field">
        <label class="field-label">{{ t('views.auth.login.password') }}</label>
        <a-form-item name="password" class="field-item">
          <a-input-password
            v-model:value="formData.password"
            size="large"
            placeholder="••••••••••••"
            :class="{ 'error-shake': loginError }"
            @input="loginError = false"
          >
            <template #prefix>
              <LockOutlined class="field-icon" />
            </template>
          </a-input-password>
        </a-form-item>
      </div>

      <div v-if="errorMessage" class="inline-error">
        <ExclamationCircleOutlined /> {{ errorMessage }}
      </div>

      <!-- Row: Remember + Forgot -->
      <div class="form-row">
        <a-checkbox v-model:checked="rememberMe" class="remember-check">
          <span class="remember-text">{{ t('views.auth.login.rememberMe') }}</span>
        </a-checkbox>
        <router-link to="/forgot-password" class="forgot-link">
          {{ t('views.auth.login.forgotPassword') }}
        </router-link>
      </div>

      <!-- Primary CTA -->
      <a-form-item class="submit-item">
        <a-button
          type="primary"
          html-type="submit"
          size="large"
          block
          :loading="loading"
          class="submit-btn"
        >
          {{ t('views.auth.login.submit') }}
          <ArrowRightOutlined />
        </a-button>
      </a-form-item>

      <!-- Divider -->
      <div class="divider-row">
        <div class="divider-line"></div>
        <span class="mono-label">OR</span>
        <div class="divider-line"></div>
      </div>

      <!-- SSO Button -->
      <button type="button" class="sso-btn" @click="message.info('SSO login coming soon')">
        USE SSO · OKTA
      </button>
    </a-form>

    <footer class="auth-footer">
      <p class="footer-text">
        {{ t('views.auth.login.noAccount') }} <router-link to="/register" class="footer-link">{{ t('views.auth.login.registerNow') }}</router-link>
      </p>
    </footer>

    <!-- Bottom Right Info -->
    <div class="secure-badge">
      <span class="secure-text">SECURE_TUNNEL · TLS 1.3</span>
      <span class="secure-dot"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/modules/user'
import { useI18n } from 'vue-i18n'
import {
  MailOutlined,
  LockOutlined,
  ExclamationCircleOutlined,
  ArrowRightOutlined
} from '@ant-design/icons-vue'
import type { FormInstance } from 'ant-design-vue'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const rememberMe = ref(true)
const loginError = ref(false)
const errorMessage = ref('')

const formData = reactive({
  username: '',
  password: ''
})

const rules = computed(() => ({
  username: [
    { required: true, message: t('views.auth.login.username'), trigger: 'blur' },
    { min: 3, message: t('views.auth.login.username'), trigger: 'blur' }
  ],
  password: [
    { required: true, message: t('views.auth.login.password'), trigger: 'blur' },
    { min: 6, message: t('views.auth.login.password'), trigger: 'blur' }
  ]
}))

const handleSubmit = async () => {
  loginError.value = false
  errorMessage.value = ''

  loading.value = true
  const result = await userStore.login(formData.username, formData.password, rememberMe.value)
  if (result.success) {
    message.success(t('views.auth.login.success'))
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.push(redirect)
  } else {
    loginError.value = true
    errorMessage.value = result.error || t('views.auth.login.invalid')
  }
  loading.value = false
}
</script>

<style lang="scss" scoped>
@use "@/assets/styles/variables.scss" as *;

.auth-card {
  width: 100%;
  max-width: 420px;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: 28px;
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  box-shadow: var(--shadow-sm);

  @media (max-width: $breakpoint-sm) {
    padding: 32px 24px;
    border-radius: 20px;
  }
}

.auth-header {
  .mono-label {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .auth-title {
    font-family: 'Lexend', var(--font-display);
    font-size: 28px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 8px 0 0;
    line-height: 1.15;
    letter-spacing: -0.015em;
  }
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.field-item {
  margin-bottom: 0 !important;

  :deep(.ant-input-affix-wrapper) {
    height: 48px;
    background: var(--surface-container) !important;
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

    .field-icon {
      color: var(--text-muted) !important;
      font-size: 16px;
      margin-right: 8px;
    }

    &:hover {
      border-color: var(--accent-primary) !important;
    }

    &:focus,
    &:focus-within {
      border-color: var(--accent-primary) !important;
      box-shadow: 0 0 0 3px var(--accent-primary-dim) !important;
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
    border-color: var(--accent-primary) !important;
    box-shadow: 0 0 0 3px var(--accent-primary-dim) !important;
  }
}

.inline-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--accent-error);
  font-size: 13px;
  padding: 8px 12px;
  background: var(--accent-error-dim);
  border-radius: 6px;
}

.form-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.remember-check {
  :deep(.ant-checkbox-inner) {
    border-color: var(--outline-variant);
    background: var(--surface);

    &::after {
      border-color: var(--accent-primary);
    }
  }

  :deep(.ant-checkbox-checked .ant-checkbox-inner) {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
  }
}

.remember-text {
  font-size: 13px;
  color: var(--text-secondary);
}

.forgot-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--electric-blue);

  &:hover {
    text-decoration: underline;
  }
}

.submit-item {
  margin-bottom: 0 !important;
  margin-top: 4px;
}

.submit-btn {
  height: 48px;
  background: var(--electric-blue);
  border: none;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-inverse);
  box-shadow: 0 12px 32px -8px rgba(14, 165, 233, 0.35);
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 40px -8px rgba(14, 165, 233, 0.45);
    background: #38bdf8;
  }

  &:active {
    transform: scale(0.98);
  }
}

.divider-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 4px 0;

  .divider-line {
    height: 1px;
    flex: 1;
    background: var(--outline-variant);
  }

  .mono-label {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-muted);
    flex-shrink: 0;
  }
}

.sso-btn {
  width: 100%;
  height: 48px;
  background: transparent;
  border: 1px solid var(--outline-variant);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--surface-container);
  }

  &:active {
    transform: scale(0.98);
  }
}

.auth-footer {
  text-align: center;

  .footer-text {
    font-size: 13px;
    color: var(--text-secondary);
    margin: 0;
  }

  .footer-link {
    color: var(--electric-blue);
    font-weight: 600;
    &:hover {
      text-decoration: underline;
    }
  }
}

.secure-badge {
  position: absolute;
  bottom: 24px;
  right: 32px;
  display: flex;
  align-items: center;
  gap: 8px;
  opacity: 0.6;

  .secure-text {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .secure-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-success);
    box-shadow: 0 0 8px rgba(22, 163, 74, 0.4);
  }
}

/* Error shake */
.error-shake {
  animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}
</style>
