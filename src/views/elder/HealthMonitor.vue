<template>
  <div class="health-monitor">
    <!-- 老人选择器 -->
    <el-card class="header-card">
      <div class="elder-selector">
        <span class="label">选择老人：</span>
        <el-select
          v-model="selectedElderId"
          filterable
          clearable
          placeholder="请选择老人"
          @change="handleElderChange"
          style="width: 300px"
          :loading="elderLoading"
        >
          <el-option
            v-for="elder in elderList"
            :key="elder.id"
            :label="`${elder.name} (${elder.code})`"
            :value="elder.id"
          />
        </el-select>
      </div>
    </el-card>

    <div v-if="selectedElderId">
      <!-- 统计卡片 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-value">{{ stats.totalRecords || 0 }}</div>
            <div class="stat-label">总记录数</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card warning">
            <div class="stat-value">{{ stats.abnormalCount || 0 }}</div>
            <div class="stat-label">异常记录</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-value">{{ stats.avgHeartRate || '-' }}</div>
            <div class="stat-label">平均心率(次/分)</div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-value">{{ stats.avgTemperature || '-' }}</div>
            <div class="stat-label">平均体温(℃)</div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 图表卡片 -->
      <el-card class="chart-card">
        <template #header>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <span>健康趋势图</span>
            <div style="display: flex; gap: 10px;">
              <el-select v-model="selectedMetric" @change="loadChartData" size="small" style="width: 140px">
                <el-option label="心率" value="heart_rate" />
                <el-option label="血压-收缩压" value="blood_pressure_systolic" />
                <el-option label="血压-舒张压" value="blood_pressure_diastolic" />
                <el-option label="血糖" value="blood_sugar" />
                <el-option label="体温" value="temperature" />
                <el-option label="血氧" value="oxygen" />
                <el-option label="体重" value="weight" />
              </el-select>
              <el-select v-model="trendDays" @change="loadChartData" size="small" style="width: 120px">
                <el-option label="最近7天" :value="7" />
                <el-option label="最近30天" :value="30" />
                <el-option label="最近90天" :value="90" />
              </el-select>
            </div>
          </div>
        </template>
        <div ref="chartRef" style="height: 400px"></div>
        <div class="chart-tip" v-if="chartUnit">
          <span>单位：{{ chartUnit }}</span>
          <span class="normal-range" v-if="normalRange">正常范围：{{ normalRange }}</span>
        </div>
      </el-card>

      <!-- 记录表格 -->
      <el-card class="table-card">
        <template #header>
          <div class="table-header">
            <span>健康记录列表</span>
            <el-button type="primary" size="small" @click="showAddDialog = true">
              <el-icon><Plus /></el-icon> 添加记录
            </el-button>
          </div>
        </template>
        <el-table :data="tableData" border stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="monitorType" label="监测类型" width="120">
            <template #default="{ row }">
              {{ getMonitorTypeName(row.monitorType) }}
            </template>
          </el-table-column>
          <el-table-column prop="monitorValue" label="监测值" width="150" />
          <el-table-column prop="monitorTime" label="监测时间" width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.monitorTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="notes" label="备注" show-overflow-tooltip />
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.isAbnormal === 1 ? 'danger' : 'success'" size="small">
                {{ row.isAbnormal === 1 ? '异常' : '正常' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="loadData"
          class="pagination"
        />
      </el-card>
    </div>

    <el-empty v-else description="请选择老人查看健康监测记录" />

    <!-- 添加记录弹窗 -->
    <el-dialog title="添加健康监测记录" v-model="showAddDialog" width="500px">
      <el-form :model="addForm" :rules="addRules" ref="addFormRef" label-width="100px">
        <el-form-item label="监测类型" prop="monitorType">
          <el-select v-model="addForm.monitorType" style="width: 100%" @change="onMonitorTypeChange">
            <el-option label="心率(次/分)" value="heart_rate" />
            <el-option label="血压(mmHg)" value="blood_pressure" />
            <el-option label="血糖(mmol/L)" value="blood_sugar" />
            <el-option label="体温(℃)" value="temperature" />
            <el-option label="血氧(%)" value="oxygen" />
            <el-option label="体重(kg)" value="weight" />
          </el-select>
        </el-form-item>
        
        <!-- 血压特殊处理：两个输入框 -->
        <template v-if="addForm.monitorType === 'blood_pressure'">
          <el-form-item label="收缩压" prop="bloodPressureSystolic" required>
            <el-input-number 
              v-model="addForm.bloodPressureSystolic" 
              :min="50" 
              :max="250" 
              style="width: 100%" 
              placeholder="收缩压"
            />
          </el-form-item>
          <el-form-item label="舒张压" prop="bloodPressureDiastolic" required>
            <el-input-number 
              v-model="addForm.bloodPressureDiastolic" 
              :min="30" 
              :max="150" 
              style="width: 100%" 
              placeholder="舒张压"
            />
          </el-form-item>
        </template>
        
        <!-- 其他类型：单个输入框 -->
        <template v-else>
          <el-form-item label="监测值" prop="monitorValue">
            <el-input-number 
              v-model="addForm.monitorValueNum" 
              :min="getMinValue()" 
              :max="getMaxValue()" 
              :precision="getPrecision()"
              style="width: 100%" 
              :placeholder="`请输入${getMonitorTypeName(addForm.monitorType)}值`"
            />
          </el-form-item>
        </template>
        
        <el-form-item label="监测时间" prop="monitorTime">
          <el-date-picker 
            v-model="addForm.monitorTime" 
            type="datetime" 
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input v-model="addForm.notes" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAdd" :loading="adding">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import request from '@/plugins/axios'

const route = useRoute()
const router = useRouter()

// 数据定义
const elderList = ref([])
const selectedElderId = ref(null)
const elderLoading = ref(false)
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const trendDays = ref(30)
const selectedMetric = ref('heart_rate')
const chartRef = ref(null)
let chart = null

// 图表单位映射
const metricUnits = {
  heart_rate: '次/分',
  blood_pressure_systolic: 'mmHg',
  blood_pressure_diastolic: 'mmHg',
  blood_sugar: 'mmol/L',
  temperature: '℃',
  oxygen: '%',
  weight: 'kg'
}

// 正常范围映射
const normalRanges = {
  heart_rate: '60-100 次/分',
  blood_pressure_systolic: '90-140 mmHg',
  blood_pressure_diastolic: '60-90 mmHg',
  blood_sugar: '3.9-6.1 mmol/L',
  temperature: '36.0-37.2 ℃',
  oxygen: '95-100 %',
  weight: '根据身高'
}

const chartUnit = computed(() => metricUnits[selectedMetric.value] || '')
const normalRange = computed(() => normalRanges[selectedMetric.value] || '')

// 统计数据
const stats = ref({
  totalRecords: 0,
  abnormalCount: 0,
  avgHeartRate: null,
  avgTemperature: null,
  trendData: []
})

// 图表数据
const chartData = ref({
  dates: [],
  systolicValues: [],   // 收缩压
  diastolicValues: [],  // 舒张压
  hrValues: [],
  bsValues: [],
  tempValues: [],
  oxygenValues: [],
  weightValues: []
})

// 添加记录弹窗
const showAddDialog = ref(false)
const adding = ref(false)
const addFormRef = ref(null)
const addForm = ref({
  monitorType: 'heart_rate',
  monitorValueNum: null,
  bloodPressureSystolic: null,
  bloodPressureDiastolic: null,
  monitorTime: '',
  notes: ''
})

const addRules = {
  monitorType: [{ required: true, message: '请选择监测类型' }],
  monitorTime: [{ required: true, message: '请选择监测时间' }]
}

// 获取监测类型名称
const getMonitorTypeName = (type) => {
  const map = {
    heart_rate: '心率',
    blood_pressure: '血压',
    blood_pressure_systolic: '收缩压',
    blood_pressure_diastolic: '舒张压',
    blood_sugar: '血糖',
    temperature: '体温',
    oxygen: '血氧',
    weight: '体重'
  }
  return map[type] || type
}

// 获取输入框最小值
const getMinValue = () => {
  const map = {
    heart_rate: 30,
    blood_sugar: 0,
    temperature: 35,
    oxygen: 70,
    weight: 20
  }
  return map[addForm.value.monitorType] || 0
}

// 获取输入框最大值
const getMaxValue = () => {
  const map = {
    heart_rate: 200,
    blood_sugar: 20,
    temperature: 42,
    oxygen: 100,
    weight: 150
  }
  return map[addForm.value.monitorType] || 999
}

// 获取精度
const getPrecision = () => {
  const map = {
    temperature: 1,
    blood_sugar: 1,
    weight: 1
  }
  return map[addForm.value.monitorType] || 0
}

// 监测类型改变时的处理
const onMonitorTypeChange = () => {
  addForm.value.monitorValueNum = null
  addForm.value.bloodPressureSystolic = null
  addForm.value.bloodPressureDiastolic = null
}

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 格式化日期
const formatDateOnly = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// 加载老人列表
const loadElderList = async () => {
  elderLoading.value = true
  try {
    const res = await request.get('/elder/list')
    
    if (res && res.code === 200) {
      const data = res.data || []
      if (Array.isArray(data)) {
        elderList.value = data
      } else {
        elderList.value = []
      }
    } else {
      elderList.value = []
    }
  } catch (error) {
    console.error('加载老人列表异常:', error)
    ElMessage.error('加载老人列表失败')
    elderList.value = []
  } finally {
    elderLoading.value = false
  }
}

// 加载健康记录数据
const loadData = async () => {
  if (!selectedElderId.value) return
  
  loading.value = true
  try {
    const res = await request.get(`/health-monitor/elder/${selectedElderId.value}`)
    
    let allData = []
    if (res && res.code === 200) {
      allData = res.data || []
    }
    
    total.value = allData.length
    const start = (pageNum.value - 1) * pageSize.value
    tableData.value = allData.slice(start, start + pageSize.value)
  } catch (error) {
    console.error('加载健康记录失败:', error)
    ElMessage.error('加载健康记录失败')
  } finally {
    loading.value = false
  }
}

// 加载图表数据
const loadChartData = async () => {
  if (!selectedElderId.value) return
  
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - trendDays.value)
    
    const res = await request.get(`/health-monitor/elder/${selectedElderId.value}`)
    
    let allRecords = []
    if (res && res.code === 200) {
      allRecords = res.data || []
    }
    
    // 过滤时间范围内的记录
    const filteredRecords = allRecords.filter(record => {
      const recordDate = new Date(record.monitorTime)
      return recordDate >= startDate && recordDate <= endDate
    })
    
    // 按日期分组
    const dateMap = new Map()
    filteredRecords.forEach(record => {
      const dateKey = formatDateOnly(new Date(record.monitorTime))
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, [])
      }
      dateMap.get(dateKey).push(record)
    })
    
    const sortedDates = Array.from(dateMap.keys()).sort()
    const systolicValues = []
    const diastolicValues = []
    const hrValues = []
    const bsValues = []
    const tempValues = []
    const oxygenValues = []
    const weightValues = []
    
    for (const date of sortedDates) {
      const records = dateMap.get(date)
      
      // 血压
      const bpRecord = records.find(r => r.monitorType === 'blood_pressure')
      if (bpRecord && bpRecord.monitorValue) {
        const parts = bpRecord.monitorValue.split('/')
        systolicValues.push(parts[0] ? parseFloat(parts[0]) : null)
        diastolicValues.push(parts[1] ? parseFloat(parts[1]) : null)
      } else {
        systolicValues.push(null)
        diastolicValues.push(null)
      }
      
      // 心率
      const hrRecord = records.find(r => r.monitorType === 'heart_rate')
      hrValues.push(hrRecord ? parseFloat(hrRecord.monitorValue) : null)
      
      // 血糖
      const bsRecord = records.find(r => r.monitorType === 'blood_sugar')
      bsValues.push(bsRecord ? parseFloat(bsRecord.monitorValue) : null)
      
      // 体温
      const tempRecord = records.find(r => r.monitorType === 'temperature')
      tempValues.push(tempRecord ? parseFloat(tempRecord.monitorValue) : null)
      
      // 血氧
      const oxygenRecord = records.find(r => r.monitorType === 'oxygen')
      oxygenValues.push(oxygenRecord ? parseFloat(oxygenRecord.monitorValue) : null)
      
      // 体重
      const weightRecord = records.find(r => r.monitorType === 'weight')
      weightValues.push(weightRecord ? parseFloat(weightRecord.monitorValue) : null)
    }
    
    chartData.value = {
      dates: sortedDates,
      systolicValues,
      diastolicValues,
      hrValues,
      bsValues,
      tempValues,
      oxygenValues,
      weightValues
    }
    
    renderChart()
  } catch (error) {
    console.error('加载图表数据失败:', error)
  }
}

// 加载统计数据
const loadStats = async () => {
  if (!selectedElderId.value) return
  
  try {
    const res = await request.get(`/health-monitor/statistics/${selectedElderId.value}`, {
      params: { days: trendDays.value }
    })
    
    if (res && res.code === 200 && res.data) {
      stats.value = res.data
    }
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

// 渲染图表
const renderChart = () => {
  if (!chartRef.value) return
  if (chart) chart.dispose()
  chart = echarts.init(chartRef.value)
  
  const { dates, systolicValues, diastolicValues, hrValues, bsValues, tempValues, oxygenValues, weightValues } = chartData.value
  const metricName = getMonitorTypeName(selectedMetric.value)
  
  // 根据选择的指标获取数据
  let values = []
  let yAxisName = ''
  
  switch (selectedMetric.value) {
    case 'heart_rate':
      values = hrValues
      yAxisName = '心率 (次/分)'
      break
    case 'blood_pressure_systolic':
      values = systolicValues
      yAxisName = '收缩压 (mmHg)'
      break
    case 'blood_pressure_diastolic':
      values = diastolicValues
      yAxisName = '舒张压 (mmHg)'
      break
    case 'blood_sugar':
      values = bsValues
      yAxisName = '血糖 (mmol/L)'
      break
    case 'temperature':
      values = tempValues
      yAxisName = '体温 (℃)'
      break
    case 'oxygen':
      values = oxygenValues
      yAxisName = '血氧 (%)'
      break
    case 'weight':
      values = weightValues
      yAxisName = '体重 (kg)'
      break
    default:
      values = hrValues
      yAxisName = '心率 (次/分)'
  }
  
  if (dates.length === 0 || values.every(v => v === null)) {
    chart.setOption({
      title: {
        show: true,
        text: `暂无${metricName}数据，请先添加记录`,
        left: 'center',
        top: 'center',
        textStyle: { color: '#999', fontSize: 14 }
      }
    })
    return
  }
  
  // 计算Y轴范围
  const validValues = values.filter(v => v !== null)
  let yAxisMin = 0
  let yAxisMax = 100
  
  if (validValues.length > 0) {
    const minValue = Math.min(...validValues, 0)
    const maxValue = Math.max(...validValues, 0)
    yAxisMin = minValue > 0 ? Math.floor(minValue * 0.9) : 0
    yAxisMax = Math.ceil(maxValue * 1.1)
  }
  
  // 找出异常点（基于正常范围）
  const abnormalPoints = []
  for (let i = 0; i < values.length; i++) {
    const value = values[i]
    if (value === null) continue
    
    let isAbnormal = false
    switch (selectedMetric.value) {
      case 'heart_rate':
        isAbnormal = value < 60 || value > 100
        break
      case 'blood_pressure_systolic':
        isAbnormal = value < 90 || value > 140
        break
      case 'blood_pressure_diastolic':
        isAbnormal = value < 60 || value > 90
        break
      case 'blood_sugar':
        isAbnormal = value < 3.9 || value > 6.1
        break
      case 'temperature':
        isAbnormal = value < 36.0 || value > 37.2
        break
      case 'oxygen':
        isAbnormal = value < 95
        break
    }
    
    if (isAbnormal) {
      abnormalPoints.push({ value, index: i })
    }
  }
  
  // 标记异常点的数据
  const abnormalData = new Array(dates.length).fill(null)
  abnormalPoints.forEach(point => {
    abnormalData[point.index] = point.value
  })
  
  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        let result = `${params[0].axisValue}<br/>`
        result += `${metricName}: ${params[0].value !== null ? params[0].value : '无数据'} ${chartUnit.value}`
        return result
      }
    },
    legend: {
      data: [metricName, '异常值'],
      top: 0,
      right: 10,
      itemWidth: 30,
      itemHeight: 14
    },
    grid: {
      left: '10%',
      right: '8%',
      top: '15%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      name: '日期',
      nameLocation: 'middle',
      nameGap: 35,
      axisLabel: {
        rotate: 30,
        interval: 0,
        fontSize: 11,
        margin: 10
      },
      axisLine: { lineStyle: { color: '#999' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      name: yAxisName,
      nameLocation: 'middle',
      nameGap: 45,
      min: yAxisMin,
      max: yAxisMax,
      splitLine: { lineStyle: { type: 'dashed', color: '#e0e0e0' } },
      axisLabel: {
        fontSize: 11
      }
    },
    series: [
      {
        name: metricName,
        type: 'line',
        data: values,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        connectNulls: false,
        lineStyle: { width: 2, color: '#409eff' },
        itemStyle: { color: '#409eff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.02)' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          color: '#409eff',
          fontSize: 11,
          formatter: (params) => params.value !== null ? params.value : '',
          offset: [0, -8]
        }
      },
      {
        name: '异常值',
        type: 'scatter',
        data: abnormalData,
        symbol: 'circle',
        symbolSize: 12,
        itemStyle: {
          color: '#f56c6c',
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'top',
          color: '#f56c6c',
          fontSize: 11,
          fontWeight: 'bold',
          formatter: (params) => params.value !== null ? `${params.value} ⚠` : '',
          offset: [0, -12]
        }
      }
    ]
  })
}

// 老人切换
const handleElderChange = (elderId) => {
  if (elderId) {
    pageNum.value = 1
    loadData()
    loadStats()
    loadChartData()
    router.replace({ query: { id: elderId } })
  }
}

// 添加记录
const handleAdd = async () => {
  if (!addForm.value.monitorType) {
    ElMessage.warning('请选择监测类型')
    return
  }
  if (!addForm.value.monitorTime) {
    ElMessage.warning('请选择监测时间')
    return
  }
  
  let monitorValue = ''
  if (addForm.value.monitorType === 'blood_pressure') {
    if (!addForm.value.bloodPressureSystolic || !addForm.value.bloodPressureDiastolic) {
      ElMessage.warning('请完整填写血压值')
      return
    }
    monitorValue = `${addForm.value.bloodPressureSystolic}/${addForm.value.bloodPressureDiastolic}`
  } else {
    if (addForm.value.monitorValueNum === null || addForm.value.monitorValueNum === '') {
      ElMessage.warning(`请输入${getMonitorTypeName(addForm.value.monitorType)}值`)
      return
    }
    monitorValue = addForm.value.monitorValueNum.toString()
  }
  
  adding.value = true
  try {
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
    
    const data = {
      elderId: selectedElderId.value,
      monitorType: addForm.value.monitorType,
      monitorValue: monitorValue,
      monitorTime: addForm.value.monitorTime,
      notes: addForm.value.notes,
      recorderId: adminInfo.id || 1,
      recorderName: adminInfo.name || '管理员'
    }
    
    const res = await request.post('/health-monitor/record', data)
    
    if (res && res.code === 200) {
      ElMessage.success('添加成功')
      showAddDialog.value = false
      addForm.value = {
        monitorType: 'heart_rate',
        monitorValueNum: null,
        bloodPressureSystolic: null,
        bloodPressureDiastolic: null,
        monitorTime: '',
        notes: ''
      }
      await loadData()
      await loadStats()
      await loadChartData()
    } else {
      ElMessage.error(res?.message || '添加失败')
    }
  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error('添加失败：' + (error.response?.data?.message || error.message))
  } finally {
    adding.value = false
  }
}

// 删除记录
const handleDelete = async (row) => {
  ElMessageBox.confirm('确定删除这条记录吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      const res = await request.delete(`/health-monitor/delete/${row.id}`)
      if (res && res.code === 200) {
        ElMessage.success('删除成功')
        await loadData()
        await loadStats()
        await loadChartData()
      } else {
        ElMessage.error(res?.message || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

// 窗口大小改变时重新调整图表
const handleResize = () => {
  if (chart) chart.resize()
}

// 从URL获取参数
const getUrlElderId = () => {
  return route.query.id || route.query.elderId || route.params.id || route.params.elderId || null
}

// 初始化
onMounted(async () => {
  await loadElderList()
  
  if (elderList.value.length > 0) {
    const urlId = getUrlElderId()
    if (urlId) {
      const idNum = parseInt(urlId)
      const exists = elderList.value.some(e => e.id === idNum)
      if (exists) {
        selectedElderId.value = idNum
      } else {
        selectedElderId.value = elderList.value[0].id
      }
    } else {
      selectedElderId.value = elderList.value[0].id
    }
    
    if (selectedElderId.value) {
      await loadData()
      await loadStats()
      await loadChartData()
    }
  }
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chart) chart.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.health-monitor {
  padding: 20px;
}

.header-card {
  margin-bottom: 20px;
}

.elder-selector {
  display: flex;
  align-items: center;
  gap: 15px;
}

.elder-selector .label {
  font-size: 14px;
  color: #606266;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-3px);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
}

.stat-card.warning .stat-value {
  color: #f56c6c;
}

.stat-label {
  color: #666;
  margin-top: 8px;
}

.chart-card {
  margin-bottom: 20px;
}

.chart-tip {
  margin-top: 12px;
  font-size: 12px;
  color: #999;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.normal-range {
  color: #67c23a;
}

.table-card {
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>