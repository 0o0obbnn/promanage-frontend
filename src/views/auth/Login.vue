<template>
  <div class="login-wrapper v2-outpost">
    <!-- Visual Outpost (Left) -->
    <div class="login-visual">
      <div class="visual-bg-container">
        <!-- 3D Kanban Slice Placeholder -->
        <div class="kanban-slice-3d" :style="parallaxStyle">
          <div v-for="i in 5" :key="i" class="kanban-column-ghost">
            <div v-for="j in 3" :key="j" class="kanban-card-ghost"></div>
          </div>
        </div>
      </div>
      
      <div class="visual-content">
        <div class="logo-area">
          <img src="/logo.svg" alt="Logo" class="pulse-logo" />
          <span class="brand-text">ProManage</span>
        </div>
        <h1 class="display-title">INITIATE<br/>PROTOCOL</h1>
        <div class="system-status-panel">
          <div class="status-item" :class="{ 'active': statusIndex >= 0 }">
            <span class="status-code">CLUSTER_MOUNTED</span>
            <check-outlined v-if="statusIndex >= 0" />
          </div>
          <div class="status-item" :class="{ 'active': statusIndex >= 1 }">
            <span class="status-code">HERMES_CORE_ONLINE</span>
            <check-outlined v-if="statusIndex >= 1" />
          </div>
          <div class="status-item" :class="{ 'active': statusIndex >= 2 }">
            <span class="status-code">AUDIT_LINK_ENCRYPTED</span>
            <check-outlined v-if="statusIndex >= 2" />
          </div>
        </div>
      </div>
    </div>

    <!-- Command Center (Right) -->
    <div class="login-form-container">
      <div class="login-card glass-panel">
        <div class="form-header">
          <h2>欢迎回来</h2>
          <p>请输入您的账号密码登录系统</p>
        </div>

        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          layout="vertical"
          class="login-form"
          @finish="handleSubmit"
        >
          <a-form-item name="username">
            <a-input
              v-model:value="formData.username"
              size="large"
              placeholder="请输入用户名 (如: admin)"
              :class="{ 'error-shake': loginError }"
              @input="loginError = false"
            >
              <template #prefix>
                <user-outlined />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item name="password">
            <a-input-password
              v-model:value="formData.password"
              size="large"
              placeholder="请输入密码"
              :class="{ 'error-shake': loginError }"
              @input="loginError = false"
            >
              <template #prefix>
                <lock-outlined />
              </template>
            </a-input-password>
          </a-form-item>

          <div v-if="errorMessage" class="inline-error">
            <exclamation-circle-outlined /> {{ errorMessage }}
          </div>

          <div class="form-actions">
            <a-checkbox v-model:checked="rememberMe">保持登录状态</a-checkbox>
            <router-link to="/forgot-password" class="forgot-link">忘记密码?</router-link>
          </div>

          <a-form-item class="submit-item">
            <a-button
              type="primary"
              html-type="submit"
              size="large"
              block
              :loading="loading"
              class="submit-btn hover-lift"
            >
              立即登录
            </a-button>
          </a-form-item>
        </a-form>
        
        <div class="form-footer">
          还没有账号？<router-link to="/register">立即注册</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/modules/user'
import { UserOutlined, LockOutlined, CheckOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'
import type { FormInstance } from 'ant-design-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const rememberMe = ref(true)
const loginError = ref(false)
const errorMessage = ref('')
const statusIndex = ref(-1)

const formData = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '长度至少3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
  ]
}

// Parallax logic for 3D background
const parallaxStyle = ref({ transform: 'translate(-50%, -50%) rotateX(20deg) rotateY(-20deg)' })

const handleMouseMove = (e: MouseEvent) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 20
  const y = (e.clientY / window.innerHeight - 0.5) * 20
  parallaxStyle.value.transform = `translate(-50%, -50%) rotateX(${20 - y}deg) rotateY(${-20 + x}deg)`
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  
  // Simulation for system scan animation
  const timer = setInterval(() => {
    if (statusIndex.value < 2) {
      statusIndex.value++
    } else {
      clearInterval(timer)
    }
  }, 600)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
})

const handleSubmit = async () => {
  loginError.value = false
  errorMessage.value = ''
  
    loading.value = true
    const result = await userStore.login(formData.username, formData.password, rememberMe.value)
    if (result.success) {
      message.success('登录成功，欢迎回来')
      const redirect = (route.query.redirect as string) || '/dashboard'
      router.push(redirect)
    } else {
      loginError.value = true
      errorMessage.value = result.error || '用户名或密码不正确'
    }
    loading.value = false
}
</script>

<style lang="scss" scoped>
.login-wrapper {
  display: flex;
  min-height: 100vh;
  width: 100vw;
  background-color: var(--bg-primary);
  overflow: hidden;
}

.login-visual {
  flex: 1;
  position: relative;
  background: linear-gradient(rgba(15, 23, 42, 0.7), rgba(30, 27, 75, 0.7)), url('/images/auth-bg.png') no-repeat center center;
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-12);
  color: white;
  overflow: hidden;
  
  @media (max-width: 992px) {
    display: none;
  }

  .decoration-circle {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.5;
    z-index: 0;
  }
  
  .circle-1 {
    width: 400px;
    height: 400px;
    background: #4f46e5;
    top: -100px;
    left: -100px;
    animation: float 15s ease-in-out infinite;
  }
  
  .circle-2 {
    width: 300px;
    height: 300px;
    background: #0ea5e9;
    bottom: -50px;
    right: 10%;
    animation: float 20s ease-in-out infinite reverse;
  }

  .visual-content {
    position: relative;
    z-index: 2;
    max-width: 560px;
  }

  .logo-area {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-12);
    
    .pulse-logo {
      width: 48px;
      height: 48px;
      filter: drop-shadow(0 0 15px var(--tactical-cyan));
    }
    
    .brand-text {
      font-family: var(--font-display);
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      letter-spacing: -0.02em;
      color: white;
    }
  }

  .display-title {
    font-size: clamp(3rem, 8vw, 5rem);
    font-weight: 800;
    line-height: 0.9;
    margin-bottom: var(--space-10);
    letter-spacing: -0.05em;
    font-family: var(--font-display);
    background: linear-gradient(to bottom, #fff 30%, rgba(255,255,255,0.3));
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .system-status-panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    background: rgba(255, 255, 255, 0.05);
    border-left: 2px solid var(--tactical-cyan);
    backdrop-filter: blur(10px);
    
    .status-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: var(--font-size-xs);
      color: rgba(255, 255, 255, 0.4);
      transition: all 0.3s ease;
      
      &.active {
        color: var(--tactical-cyan);
        text-shadow: 0 0 8px var(--tactical-cyan);
      }
      
      .status-code {
        letter-spacing: 1px;
      }
    }
  }

  .visual-bg-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
    perspective: 2000px;
    overflow: hidden;

    .kanban-slice-3d {
      position: absolute;
      top: 50%;
      left: 50%;
      transform-style: preserve-3d;
      display: flex;
      gap: 30px;
      opacity: 0.25;
      pointer-events: none;
      transition: transform 0.2s cubic-bezier(0.1, 0.7, 0.1, 1);

      .kanban-column-ghost {
        display: flex;
        flex-direction: column;
        gap: 20px;
        transform: translateZ(20px);

        &:nth-child(even) {
          transform: translateZ(50px);
        }

        .kanban-card-ghost {
          width: 220px;
          height: 120px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(14, 165, 233, 0.2);
          border-radius: var(--radius-lg);
          position: relative;
          overflow: hidden;
          box-shadow: 0 0 20px rgba(14, 165, 233, 0.05);

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), transparent);
          }

          &::after {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 50%;
            height: 100%;
            background: linear-gradient(
              to right,
              transparent,
              rgba(14, 165, 233, 0.2),
              transparent
            );
            animation: pulse-sweep 4s infinite cubic-bezier(0.4, 0, 0.2, 1);
          }
        }
      }
    }
  }
}

@keyframes pulse-sweep {
  0% { left: -100%; }
  40% { left: 150%; }
  100% { left: 150%; }
}

.login-form-container {
  flex: 0 0 480px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  background: var(--bg-secondary);
  position: relative;
  
  @media (max-width: 992px) {
    flex: 1;
  }
}

.login-card.glass-panel {
  width: 100%;
  max-width: 380px;
  padding: var(--space-8) var(--space-6);
  border-radius: var(--radius-xl);
  /* Override glass-card for light theme side panel integration */
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  
  .form-header {
    margin-bottom: var(--space-8);
    text-align: center;
    
    h2 {
      font-size: var(--font-size-3xl);
      color: var(--text-primary);
      margin-bottom: var(--space-2);
    }
    
    p {
      color: var(--text-tertiary);
      font-size: var(--font-size-base);
    }
  }

  .login-form {
    :deep(.ant-input-affix-wrapper) {
      border-radius: var(--radius-md);
      padding: 10px 14px;
      border: 1px solid var(--border-default);
      background: var(--bg-tertiary);
      
      .anticon {
        color: var(--text-muted);
      }
      
      &:focus, &:focus-within {
        border-color: var(--accent-primary);
        box-shadow: 0 0 0 2px var(--accent-primary-dim);
      }
    }
  }

  .inline-error {
    color: var(--accent-error);
    font-size: var(--font-size-sm);
    margin-top: -12px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 6px;
    animation: fadeIn 0.3s ease;
  }

  .form-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-6);
    
    .forgot-link {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
    }
  }
  
  .submit-item {
    margin-bottom: var(--space-6);
    
    .submit-btn {
      border-radius: var(--radius-md);
      height: 44px;
      font-weight: var(--font-weight-medium);
      letter-spacing: 0.5px;
    }
  }

  .form-footer {
    text-align: center;
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    
    a {
      font-weight: var(--font-weight-medium);
      color: var(--accent-primary);
    }
  }
}

.error-shake {
  animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}

@keyframes float {
  0% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
  100% { transform: translateY(0) scale(1); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>