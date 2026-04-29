<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 全局登录态校验（也可移到路由文件的全局守卫）
onMounted(() => {
  // 从 localStorage 获取 Token（根据你的实际存储方式调整）
  const token = localStorage.getItem('user_token')
  // 获取当前路由名称/路径，判断是否需要强制登录
  const currentRoute = router.currentRoute.value
  // 白名单：无需登录即可访问的页面（仅登录页）
  const whiteList = ['login']
  
  // 非登录页 + 无Token → 强制跳登录页
  if (!whiteList.includes(currentRoute.name) && !token) {
    router.push('/login')
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
}

#app {
  height: 100%;
}
</style>