<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <div class="stat-card" @click="goTo('elder/list')">
          <div class="stat-value">{{ stats.totalElders || 0 }}</div>
          <div class="stat-label">总老人数</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" @click="goTo('bed/list')">
          <div class="stat-value">{{ stats.occupancyRate || 0 }}%</div>
          <div class="stat-label">床位入住率</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" @click="goTo('appointment/list')">
          <div class="stat-value">{{ stats.todayAppointments || 0 }}</div>
          <div class="stat-label">今日预约</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" @click="goTo('evaluation/list')">
          <div class="stat-value">{{ stats.avgScore || 0 }}</div>
          <div class="stat-label">综合评分</div>
        </div>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-card class="quick-card">
      <template #header>
        <span>快捷入口</span>
      </template>
      <div class="quick-grid">
        <div class="quick-item" @click="goTo('elder/list')">
          <el-icon><User /></el-icon>
          <span>老人档案</span>
        </div>
        <div class="quick-item" @click="goTo('bed/list')">
          <el-icon><Grid /></el-icon>
          <span>床位管理</span>
        </div>
        <div class="quick-item" @click="goTo('elder/health-monitor')">
          <el-icon><Heart /></el-icon>
          <span>健康监测</span>
        </div>
        <div class="quick-item" @click="goTo('visitor/qrcode')">
          <el-icon><Ticket /></el-icon>
          <span>访客二维码</span>
        </div>
        <div class="quick-item" @click="goTo('contract/manage')">
          <el-icon><Document /></el-icon>
          <span>入住签约</span>
        </div>
        <div class="quick-item" @click="goTo('moveout/application')">
          <el-icon><Top /></el-icon>
          <span>退住申请</span>
        </div>
        <div class="quick-item" @click="goTo('appointment/list')">
          <el-icon><Calendar /></el-icon>
          <span>预约审核</span>
        </div>
        <div class="quick-item" @click="goTo('evaluation/list')">
          <el-icon><Star /></el-icon>
          <span>评价管理</span>
        </div>
      </div>
    </el-card>

    <!-- 健康趋势图 -->
    <el-card class="chart-card">
      <template #header>
        <span>健康趋势（最近7天）</span>
      </template>
      <div ref="chartRef" style="height: 350px"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import request from '@/plugins/axios'

const router = useRouter()
const stats = ref({})
const chartRef = ref(null)
let chart = null

const goTo = (path) => {
  router.push(`/dashboard/${path}`)
}

const loadStats = async () => {
  try {
    const res = await request.get('/dashboard/admin')
    if (res.data.code === 200) {
      stats.value = res.data.data
    }
  } catch (error) {
    console.error('加载统计失败', error)
    // 模拟数据
    stats.value = {
      totalElders: 128,
      occupancyRate: 85,
      todayAppointments: 12,
      avgScore: 4.8
    }
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  if (chart) chart.dispose()
  chart = echarts.init(chartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['4/20', '4/21', '4/22', '4/23', '4/24', '4/25', '4/26'] },
    yAxis: { type: 'value', name: '记录数' },
    series: [{ name: '健康记录', type: 'line', data: [45, 52, 48, 60, 55, 58, 62], smooth: true }]
  })
}

onMounted(() => {
  loadStats()
  renderChart()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}
.stats-row {
  margin-bottom: 20px;
}
.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  color: white;
  cursor: pointer;
  transition: transform 0.3s;
}
.stat-card:hover {
  transform: translateY(-3px);
}
.stat-value {
  font-size: 32px;
  font-weight: bold;
}
.quick-card {
  margin-bottom: 20px;
}
.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border-radius: 8px;
  background: #f5f7fa;
  cursor: pointer;
  transition: all 0.3s;
}
.quick-item:hover {
  background: #ecf5ff;
  transform: translateY(-2px);
}
.quick-item .el-icon {
  font-size: 28px;
  color: #409eff;
  margin-bottom: 8px;
}
.quick-item span {
  color: #333;
}
.chart-card {
  margin-bottom: 20px;
}
</style>