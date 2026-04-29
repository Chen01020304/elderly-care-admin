<template>
  <el-container class="layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '200px'">
      <div class="logo" :class="{ 'logo-collapse': isCollapse }">
        <img src="@/assets/logo.png" alt="logo" @error="handleImgError" />
        <span v-if="!isCollapse">智慧养老</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        background-color="#304156"
        text-color="#fff"
        active-text-color="#409EFF"
        class="el-menu-vertical"
      >
        <!-- 仪表盘 -->
        <el-menu-item index="/dashboard">
          <template #icon><DataAnalysis /></template>
          <template #title>仪表盘</template>
        </el-menu-item>

        <!-- 老人管理 -->
        <el-sub-menu index="elder">
          <template #title>
            <el-icon><User /></el-icon>
            <span>老人管理</span>
          </template>
          <el-menu-item index="/dashboard/elder/list">老人档案</el-menu-item>
          <el-menu-item index="/dashboard/elder/health-profile">健康档案</el-menu-item>
          <el-menu-item index="/dashboard/elder/health-monitor">健康监测</el-menu-item>
        </el-sub-menu>

        <!-- 床位管理 -->
        <el-menu-item index="/dashboard/bed/list">
          <template #icon><Grid /></template>
          <template #title>床位管理</template>
        </el-menu-item>

        <!-- 访客二维码 -->
        <el-menu-item index="/dashboard/visitor/qrcode">
          <template #icon><Ticket /></template>
          <template #title>访客二维码</template>
        </el-menu-item>

        <!-- 入住签约 -->
        <el-menu-item index="/dashboard/contract/manage">
          <template #icon><Document /></template>
          <template #title>入住签约</template>
        </el-menu-item>

        <!-- 退住申请 -->
        <el-menu-item index="/dashboard/moveout/application">
          <template #icon><Top /></template>
          <template #title>退住申请</template>
        </el-menu-item>

        <!-- 生活记录 -->
        <el-menu-item index="/dashboard/life-record/list">
          <template #icon><Camera /></template>
          <template #title>生活记录</template>
        </el-menu-item>

        <!-- 预约审核 -->
        <el-menu-item index="/dashboard/appointment/list">
          <template #icon><Calendar /></template>
          <template #title>预约审核</template>
        </el-menu-item>

        <!-- 评价管理 -->
        <el-menu-item index="/dashboard/evaluation/list">
          <template #icon><Star /></template>
          <template #title>评价管理</template>
        </el-menu-item>

        <!-- 家属管理 -->
        <el-menu-item index="/dashboard/family/list">
          <template #icon><CustomService /></template>
          <template #title>家属管理</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 右侧内容区 -->
    <el-container>
      <el-header>
        <div class="header-left">
          <Fold
            class="collapse-btn"
            @click="toggleSidebar"
            :class="{ 'is-collapse': isCollapse }"
          />
          <el-breadcrumb separator="/">
            <el-breadcrumb-item>{{ breadcrumb }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <span class="user-name">{{ userInfo.name || '管理员' }}</span>
              <ArrowDown />
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <User />
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item command="password">
                  <Lock />
                  修改密码
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <SwitchButton />
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted
} from 'vue'
import {
  ElMessage,
  ElMessageBox
} from 'element-plus'

// 图标组件
import {
  DataAnalysis,
  User,
  Camera,
  Calendar,
  Star,
  CustomService,
  Fold,
  ArrowDown,
  Lock,
  SwitchButton,
  Grid,
  Ticket,
  Document,
  Top
} from '@element-plus/icons-vue'

import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)

defineOptions({
  name: 'AdminLayout'
})

// 获取用户信息
const userInfo = ref(JSON.parse(localStorage.getItem('adminInfo') || '{}'))

// 计算当前激活菜单
const activeMenu = computed(() => {
  const { path } = route
  // 根路径 /dashboard 匹配仪表盘
  if (path === '/dashboard' || path === '/') {
    return '/dashboard'
  }
  // 老人管理子菜单
  if (path.includes('/dashboard/elder/')) {
    return path
  }
  if (path.includes('/dashboard/bed/')) {
    return '/dashboard/bed/list'
  }
  return path
})

// 面包屑文字
const breadcrumb = computed(() => {
  const path = route.path
  const meta = route.meta
  
  if (path === '/dashboard' || path === '/') return '仪表盘'
  if (path.includes('/dashboard/elder/list')) return '老人档案'
  if (path.includes('/dashboard/elder/health-profile')) return '健康档案'
  if (path.includes('/dashboard/elder/health-monitor')) return '健康监测'
  if (path.includes('/dashboard/bed/list')) return '床位管理'
  if (path.includes('/dashboard/visitor/qrcode')) return '访客二维码'
  if (path.includes('/dashboard/contract/manage')) return '入住签约'
  if (path.includes('/dashboard/moveout/application')) return '退住申请'
  if (path.includes('/dashboard/life-record/list')) return '生活记录'
  if (path.includes('/dashboard/appointment/list')) return '预约审核'
  if (path.includes('/dashboard/evaluation/list')) return '评价管理'
  if (path.includes('/dashboard/family/list')) return '家属管理'
  
  return meta?.title || '智慧养老'
})

// 切换侧边栏
function toggleSidebar() {
  isCollapse.value = !isCollapse.value
}

// 处理 logo 图片加载失败
function handleImgError(e) {
  e.target.style.display = 'none'
}

// 下拉菜单命令
function handleCommand(command) {
  if (command === 'logout') {
    logout()
  } else if (command === 'profile') {
    router.push('/dashboard/profile')
  } else if (command === 'password') {
    router.push('/dashboard/password')
  }
}

// 退出登录
function logout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminInfo')
    router.push('/login')
    ElMessage.success('已退出登录')
  }).catch(() => {})
}

// 监听路由变化
onMounted(() => {
  router.afterEach(() => {
    // 确保菜单激活状态正确
  })
})
</script>

<style scoped>
.layout {
  height: 100vh;
}

.el-aside {
  background: #304156;
  transition: width 0.3s;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  padding-left: 20px;
  background: #2b3a4a;
  color: white;
  font-size: 18px;
  font-weight: bold;
  transition: all 0.3s;
}

.logo.logo-collapse {
  padding-left: 12px;
}

.logo img {
  width: 32px;
  height: 32px;
  margin-right: 10px;
}

.el-header {
  background: white;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  transition: transform 0.3s;
}

.collapse-btn.is-collapse {
  transform: rotate(180deg);
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f5f5;
}

.user-name {
  margin: 0 8px;
  font-size: 14px;
}

.el-main {
  background: #f0f2f5;
  padding: 20px !important;
  height: calc(100vh - 60px);
  overflow-y: auto;
}

/* 菜单样式优化 */
:deep(.el-menu-vertical) {
  border-right: none;
  height: calc(100vh - 60px);
}

:deep(.el-menu--collapse .el-sub-menu .el-sub-menu__title span),
:deep(.el-menu--collapse .el-menu-item span) {
  display: none;
}

:deep(.el-menu--collapse .el-sub-menu .el-sub-menu__icon-arrow) {
  display: none !important;
}

/* 修复子菜单激活样式 */
:deep(.el-sub-menu .el-menu-item.is-active) {
  color: #409EFF !important;
  background-color: rgba(64, 158, 255, 0.1) !important;
}

/* 菜单项图标间距 */
:deep(.el-menu-item .el-icon) {
  margin-right: 5px;
  width: 24px;
  text-align: center;
}

:deep(.el-sub-menu .el-sub-menu__title .el-icon) {
  margin-right: 5px;
  width: 24px;
  text-align: center;
}
</style>