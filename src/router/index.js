import { createRouter, createWebHashHistory } from 'vue-router' 

const routes = [
  {
    path: '/',
    redirect: '/login' 
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/dashboard',
    component: () => import('@/views/layout/index.vue'),
    meta: { requiresAuth: true },
    children: [

      {
        path: '',
        name: 'ElderList',
        component: () => import('@/views/elder/list.vue'),
        meta: { title: '老人档案' }
      },
      {
        path: 'elder/list', 
        name: 'ElderListAlias',
        component: () => import('@/views/elder/list.vue'),
        meta: { title: '老人档案' }
      },
      {
        path: 'bed/list',
        name: 'BedList',
        component: () => import('@/views/bed/list.vue'),
        meta: { title: '床位管理' }
      },
      {
        path: 'life-record/list',
        name: 'LifeRecordList',
        component: () => import('@/views/life-record/LifeRecordList.vue'),
        meta: { title: '生活记录' }
      },
      {
        path: 'appointment/list',
        name: 'AppointmentList',
        component: () => import('@/views/appointment/list.vue'),
        meta: { title: '预约审核' }
      },
      {
        path: 'evaluation/list',
        name: 'EvaluationList',
        component: () => import('@/views/evaluation/EvaluationList.vue'),
        meta: { title: '评价管理' }
      },
      {
        path: 'family/list',
        name: 'FamilyList',
        component: () => import('@/views/family/FamilyList.vue'),
        meta: { title: '家属管理' }
      },
     

// 老人健康档案 - 支持路径参数
{
  path: 'elder/health-profile/:id?',
  name: 'ElderHealthProfile',
  component: () => import('@/views/elder/HealthProfile.vue'),
  meta: { title: '健康档案' }
},
// 健康监测 - 支持路径参数
{
  path: 'elder/health-monitor/:id?',
  name: 'ElderHealthMonitor',
  component: () => import('@/views/elder/HealthMonitor.vue'),
  meta: { title: '健康监测' }
},
// 访客二维码
{
  path: 'visitor/qrcode',
  name: 'VisitorQrcode',
  component: () => import('@/views/visitor/QrcodeManage.vue'),
  meta: { title: '访客二维码' }
},
// 入住签约
{
  path: 'contract/manage',
  name: 'ContractManage',
  component: () => import('@/views/contract/ContractManage.vue'),
  meta: { title: '入住签约' }
},
// 退住申请
{
  path: 'moveout/application',
  name: 'MoveOutApplication',
  component: () => import('@/views/moveout/Application.vue'),
  meta: { title: '退住申请' }
}
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('adminToken')
  if (to.meta.title) {
    document.title = to.meta.title + ' - 智慧养老系统'
  }
  
  if (to.path === '/login') {
    if (token && from.path !== '/login' && from.path !== '/') {
      next('/dashboard') 
    } else {
      next()
    }
    return
  }
  
  if (to.matched.some(record => record.meta.requiresAuth) && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router