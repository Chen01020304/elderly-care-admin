<template>
  <div class="login-page">
    <!-- 背景装饰：柔和光晕与爱心 -->
    <div class="bg-decor">
      <div class="heart-shape heart1"></div>
      <div class="heart-shape heart2"></div>
      <div class="circle-blur circle1"></div>
      <div class="circle-blur circle2"></div>
    </div>

    <div class="login-card">
      <!-- 头部关怀区域 -->
      <div class="card-header">
        <div class="logo-area">
          <div class="icon-wrapper">
            <el-icon :size="40" color="#FF8C5A"><Sunny /></el-icon>
          </div>
          <h1 class="title">智慧养老系统</h1>
        </div>
        <p class="subtitle">温暖相伴 · 智慧守护</p>
      </div>

      <!-- 登录表单（逻辑完全保留） -->
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-width="0px"
        @submit.prevent="handleLogin"
        class="login-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入管理员账号"
            clearable
            :prefix-icon="User"
            size="large"
            class="custom-input"
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
            :prefix-icon="Lock"
            size="large"
            class="custom-input"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            class="login-btn"
            :loading="isLoading"
            @click="handleLogin"
            size="large"
          >
            {{ isLoading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 底部提示：温馨文字 -->
      <div class="login-footer">
        <p>❤️ 用心服务每一位长者</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Sunny } from '@element-plus/icons-vue'

const router = useRouter()

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 表单验证规则（保持不变）
const loginRules = reactive({
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 20, message: '账号长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不少于 6 个字符', trigger: 'blur' }
  ]
})

const loginFormRef = ref(null)
const isLoading = ref(false)

// 登录方法：成功后跳转到老人档案（替代原来的首页看板）
const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()
  } catch (error) {
    ElMessage.warning('请完善登录信息')
    return
  }

  isLoading.value = true
  try {
    // 模拟登录请求（替换为真实接口）
    await new Promise(resolve => setTimeout(resolve, 800))
    localStorage.setItem('adminToken', 'admin_' + new Date().getTime())
    ElMessage.success('登录成功！')
    // 核心修改：跳转到老人档案（替代原来的 /dashboard 首页看板）
    router.push('/dashboard/elder/list')
  } catch (err) {
    ElMessage.error('登录失败：账号或密码错误')
  } finally {
    isLoading.value = false
  }
}

// 按回车键触发登录
const handleKeyDown = (e) => {
  if (e.key === 'Enter') {
    handleLogin()
  }
}
document.addEventListener('keydown', handleKeyDown)
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.login-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(145deg, #FFF5E6 0%, #FFE4CC 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  font-family: 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
}

/* 背景装饰元素 */
.bg-decor {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.heart-shape {
  position: absolute;
  width: 80px;
  height: 80px;
  background: rgba(255, 140, 90, 0.08);
  transform: rotate(45deg);
  border-radius: 0 0 20px 0;
}

.heart-shape::before,
.heart-shape::after {
  content: '';
  position: absolute;
  width: 80px;
  height: 80px;
  background: inherit;
  border-radius: 50%;
}

.heart-shape::before {
  top: -40px;
  left: 0;
}

.heart-shape::after {
  top: 0;
  left: -40px;
}

.heart1 {
  top: 15%;
  left: 5%;
  animation: float 18s infinite ease-in-out;
}

.heart2 {
  bottom: 10%;
  right: 5%;
  transform: rotate(45deg) scale(0.8);
  animation: float 22s infinite reverse ease-in-out;
}

.circle-blur {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 200, 150, 0.3);
  filter: blur(60px);
}

.circle1 {
  width: 400px;
  height: 400px;
  top: -150px;
  right: -100px;
}

.circle2 {
  width: 500px;
  height: 500px;
  bottom: -200px;
  left: -150px;
  background: rgba(255, 180, 120, 0.25);
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(45deg);
  }
  50% {
    transform: translateY(-20px) rotate(48deg);
  }
}

/* 登录卡片 */
.login-card {
  position: relative;
  z-index: 2;
  width: 460px;
  padding: 40px 38px 32px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-radius: 48px 32px 48px 32px;
  box-shadow: 0 30px 50px rgba(0, 0, 0, 0.1), 0 8px 20px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.login-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 40px 60px rgba(0, 0, 0, 0.12);
}

/* 头部区域 */
.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-area {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #FFB47A, #FF8C5A);
  border-radius: 50%;
  box-shadow: 0 10px 20px rgba(255, 140, 90, 0.2);
}

.title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #E67E22, #F39C12);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  letter-spacing: 1px;
}

.subtitle {
  margin: 8px 0 0;
  font-size: 14px;
  color: #B87C4E;
  font-weight: 500;
  letter-spacing: 1px;
}

/* 表单样式 */
.login-form {
  margin-top: 10px;
}

.custom-input :deep(.el-input__wrapper) {
  border-radius: 28px;
  background-color: #FFFBF5;
  border: 1px solid #FFE0C0;
  transition: all 0.25s;
  padding: 8px 20px;
  box-shadow: none;
}

.custom-input :deep(.el-input__wrapper:hover) {
  border-color: #FFB47A;
  background-color: #FFFFFF;
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  border-color: #FF8C5A;
  box-shadow: 0 0 0 4px rgba(255, 140, 90, 0.1);
  background-color: #FFFFFF;
}

.custom-input :deep(.el-input__inner) {
  font-size: 15px;
  height: 48px;
  line-height: 48px;
  color: #5A3E2B;
}

.custom-input :deep(.el-input__prefix) {
  margin-right: 12px;
  color: #FF9F6E;
}

/* 按钮样式 */
.login-btn {
  width: 100%;
  margin-top: 12px;
  border-radius: 40px;
  font-size: 16px;
  font-weight: 600;
  height: 52px;
  transition: all 0.3s;
  background: linear-gradient(95deg, #FF8C5A, #FFB47A);
  border: none;
  box-shadow: 0 8px 18px rgba(255, 140, 90, 0.3);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(255, 140, 90, 0.4);
  background: linear-gradient(95deg, #FF9F6E, #FFC28A);
}

.login-btn:active {
  transform: translateY(0);
}

/* 底部区域 */
.login-footer {
  margin-top: 32px;
  text-align: center;
  font-size: 13px;
  color: #C49A6C;
  border-top: 1px solid #FFE9D8;
  padding-top: 20px;
}

.login-footer p {
  margin: 4px 0;
  font-weight: 500;
}

.demo-tip {
  font-size: 12px;
  color: #E6B17E;
  background: #FFF2E6;
  display: inline-block;
  padding: 4px 14px;
  border-radius: 40px;
}

/* 响应式 */
@media (max-width: 576px) {
  .login-card {
    width: 90%;
    padding: 32px 20px;
  }
  .title {
    font-size: 24px;
  }
  .icon-wrapper {
    width: 52px;
    height: 52px;
  }
}
</style>