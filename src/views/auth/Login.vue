<template>
  <div class="login-wrapper v2-outpost">
    <!-- Visual Outpost (Left) -->
    <div class="login-visual">
      <div class="visual-bg-container">
        <!-- 3D Kanban Slice Placeholder -->
        <div class="kanban-slice-3d" :style="parallaxStyle">
          <div v-for="i in 5" :key="i" class="kanban-column-ghost">
            <template v-for="j in 3" :key="j">
              <div class="kanban-card-ghost"></div>
              <!-- Add pulsing connector between cards -->
              <div v-if="j < 3" class="kanban-connector"></div>
            </template>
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
          <TransitionGroup name="status-fade">
            <div 
              v-for="(label, index) in statusItems" 
              v-show="statusIndex >= index - 1"
              :key="label"
              class="status-item" 
              :class="{ 'active': statusIndex >= index, 'scanning': statusIndex === index - 1 }"
            >
              <div v-if="statusIndex >= index" class="status-indicator"></div>
              <span class="status-code">{{ label }}</span>
              <check-outlined v-if="statusIndex >= index" class="status-check" />
              <loading-outlined v-else-if="statusIndex === index - 1" class="status-spinner" />
            </div>
          </TransitionGroup>
        </div>
      </div>
    </div>

    <!-- Command Center (Right) -->
    <div class="login-form-container">
      <div class="mobile-branding">
        <img src="/logo.svg" alt="Logo" class="pulse-logo" />
        <span class="brand-text">ProManage</span>
      </div>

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
import { 
  UserOutlined, 
  LockOutlined, 
  CheckOutlined, 
  ExclamationCircleOutlined,
  LoadingOutlined
} from '@ant-design/icons-vue'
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
const scanTimer = ref<number | null>(null)

const statusItems = [
  'CLUSTER_MOUNTED',
  'HERMES_CORE_ONLINE',
  'AUDIT_LINK_ENCRYPTED'
]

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
  scanTimer.value = window.setInterval(() => {
    if (statusIndex.value < statusItems.length - 1) {
      statusIndex.value++
    } else {
      if (scanTimer.value) {
        clearInterval(scanTimer.value)
        scanTimer.value = null
      }
    }
  }, 800)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  if (scanTimer.value) {
    clearInterval(scanTimer.value)
  }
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
  
  @media (max-width: 1024px) {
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
    background: rgba(255, 255, 255, 0.03);
    border-left: 2px solid var(--tactical-cyan);
    backdrop-filter: blur(10px);
    width: 280px;
    
    .status-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      font-family: var(--font-mono);
      font-size: var(--font-size-xs);
      color: rgba(255, 255, 255, 0.3);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      height: 24px;
      
      &.active {
        color: var(--tactical-cyan);
        text-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
      }

      &.scanning {
        color: rgba(255, 255, 255, 0.6);
        background: linear-gradient(90deg, rgba(6, 182, 212, 0.1), transparent);
        padding-left: 4px;
      }
      
      .status-indicator {
        width: 4px;
        height: 4px;
        background: var(--tactical-cyan);
        box-shadow: 0 0 8px var(--tactical-cyan);
        animation: status-pulse 1.5s infinite;
      }

      .status-code {
        letter-spacing: 1px;
        flex: 1;
      }

      .status-check {
        font-size: 14px;
        color: var(--tactical-cyan);
        animation: check-pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }

      .status-spinner {
        font-size: 12px;
        color: var(--tactical-cyan);
      }
    }
  }

  /* Status Fade Transition */
  .status-fade-enter-active,
  .status-fade-leave-active {
    transition: all 0.5s ease;
  }
  .status-fade-enter-from {
    opacity: 0;
    transform: translateX(-10px);
  }

  @keyframes status-pulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.2); }
  }

  @keyframes check-pop {
    0% { transform: scale(0); }
    100% { transform: scale(1); }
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

    @media (max-width: 1024px) {
      display: none;
    }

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
            left: 0;
            width: 50%;
            height: 100%;
            background: linear-gradient(
              to right,
              transparent,
              rgba(14, 165, 233, 0.2),
              transparent
            );
            transform: translateX(-100%);
            animation: pulse-sweep 4s infinite cubic-bezier(0.4, 0, 0.2, 1);
          }
        }

        .kanban-connector {
          width: 4px;
          height: 4px;
          background: var(--tactical-cyan);
          border-radius: 50%;
          align-self: center;
          box-shadow: 0 0 8px var(--tactical-cyan);
          animation: pulse-light 2s infinite ease-in-out;
          z-index: 2;
        }
      }
    }
  }
}

@keyframes pulse-light {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.5);
    opacity: 1;
    box-shadow: 0 0 15px var(--tactical-cyan);
  }
}

@keyframes pulse-sweep {
  0% { transform: translateX(-100%); }
  40% { transform: translateX(300%); }
  100% { transform: translateX(300%); }
}

.login-form-container {
  flex: 0 0 480px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  background: #020617;
  position: relative;
  
  @media (max-width: 1024px) {
    flex: 1;
    padding: var(--space-4);
    background: radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%);
  }

  .mobile-branding {
    display: none;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-10);
    z-index: 10;
    
    @media (max-width: 1024px) {
      display: flex;
    }
    
    .pulse-logo {
      width: 40px;
      height: 40px;
      filter: drop-shadow(0 0 10px var(--tactical-cyan));
    }
    
    .brand-text {
      font-family: var(--font-display);
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      letter-spacing: -0.01em;
      color: white;
    }
  }
}

.login-card.glass-panel {
  width: 100%;
  max-width: 380px;
  padding: var(--space-8) var(--space-6);
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border: 1px solid transparent;
  border-image: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(56, 189, 248, 0.3)) 1;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  position: relative;
  overflow: hidden;

  @media (max-width: 480px) {
    padding: var(--space-6) var(--space-4);
    background: rgba(15, 23, 42, 0.8); // Slightly darker for better readability on small screens
    backdrop-filter: blur(20px);
  }

  /* Industrial Accent: 45-degree corner notch */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 24px;
    height: 24px;
    background: var(--tactical-cyan);
    clip-path: polygon(100% 0, 100% 100%, 0 0);
    opacity: 0.2;
    z-index: 1;
  }
  
  .form-header {
    margin-bottom: var(--space-8);
    text-align: center;
    position: relative;
    z-index: 2;
    
    h2 {
      font-size: var(--font-size-3xl);
      color: #ffffff;
      margin-bottom: var(--space-2);
      font-family: var(--font-display);
      letter-spacing: 1px;
    }
    
    p {
      color: rgba(255, 255, 255, 0.7);
      font-size: var(--font-size-base);
    }
  }

  .login-form {
    position: relative;
    z-index: 2;

    :deep(.ant-input-affix-wrapper) {
      border-radius: 0; // Sharp industrial look
      padding: 10px 14px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(30, 41, 59, 0.4);
      transition: all 0.3s ease;
      
      .anticon {
        color: rgba(255, 255, 255, 0.4);
      }

      input {
        background: transparent;
        color: #ffffff;
        &::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
      }
      
      &:hover {
        border-color: rgba(14, 165, 233, 0.5);
      }
      
      &:focus, &:focus-within {
        border-color: var(--electric-blue);
        box-shadow: 0 0 15px rgba(14, 165, 233, 0.2);
        
        /* Scanner Sweep Animation */
        &::after {
          content: '';
          position: absolute;
          top: -1px;
          left: -1px;
          right: -1px;
          bottom: -1px;
          border: 1px solid var(--electric-blue);
          animation: scanner-sweep 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          pointer-events: none;
        }
      }
    }
  }

  @keyframes scanner-sweep {
    0% { clip-path: inset(0 100% 0 0); opacity: 1; }
    100% { clip-path: inset(0 0 0 0); opacity: 0; }
  }

  .inline-error {
    color: #f87171;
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
    
    :deep(.ant-checkbox-wrapper) {
      color: rgba(255, 255, 255, 0.6);
      &:hover .ant-checkbox-inner {
        border-color: var(--electric-blue);
      }
    }

    .forgot-link {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-medium);
      color: var(--electric-blue);
      &:hover {
        color: var(--tactical-cyan);
      }
    }
  }
  
  .submit-item {
    margin-bottom: var(--space-6);
    
    .submit-btn {
      border-radius: 2px; // Sharp industrial look
      height: 46px;
      font-weight: 600;
      letter-spacing: 2px;
      text-transform: uppercase;
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      border: none;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.2),
          transparent
        );
        transform: translateX(-100%);
        transition: none;
      }
      
      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 0 20px rgba(14, 165, 233, 0.6);
        background: linear-gradient(135deg, #0fb5ff 0%, #0ea5e9 100%);
        
        &::before {
          transform: translateX(200%);
          transition: transform 0.6s ease;
        }
      }

      &:active {
        transform: scale(0.98);
        box-shadow: inset 0 4px 12px rgba(0, 0, 0, 0.4);
      }
    }
  }

  .form-footer {
    text-align: center;
    font-size: var(--font-size-sm);
    color: rgba(255, 255, 255, 0.4);
    
    a {
      font-weight: var(--font-weight-medium);
      color: var(--electric-blue);
      &:hover {
        color: var(--tactical-cyan);
      }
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