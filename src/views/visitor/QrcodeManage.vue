<template>
  <div class="qrcode-manage">
    <el-card class="header-card">
      <div class="header-info">
        <h2>访客二维码管理</h2>
        <el-button type="primary" @click="showGenerateDialog = true">
          <el-icon><Plus /></el-icon> 生成二维码
        </el-button>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.total || 0 }}</div>
          <div class="stat-label">总生成数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card success">
          <div class="stat-value">{{ stats.active || 0 }}</div>
          <div class="stat-label">有效中</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-value">{{ stats.used || 0 }}</div>
          <div class="stat-label">已使用</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card warning">
          <div class="stat-value">{{ stats.expired || 0 }}</div>
          <div class="stat-label">已过期</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="老人">
          <el-select v-model="searchForm.elderId" filterable clearable placeholder="请选择老人" @change="loadData">
            <el-option v-for="elder in elderOptions" :key="elder.id" :label="elder.name" :value="elder.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="访客电话">
          <el-input v-model="searchForm.visitorPhone" placeholder="请输入访客电话" clearable @keyup.enter="loadData" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-card class="table-card">
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="qrcodeNo" label="二维码编号" width="200" />
        <el-table-column prop="elderName" label="被访老人" width="120" />
        <el-table-column prop="visitorName" label="访客姓名" width="100" />
        <el-table-column prop="visitorPhone" label="访客电话" width="120" />
        <el-table-column prop="visitDate" label="探访日期" width="120" />
        <el-table-column prop="timeSlot" label="时间段" width="120" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expireTime" label="过期时间" width="160" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewQrcode(row)">查看二维码</el-button>
            <el-button v-if="row.status === 1" type="danger" link @click="handleCancel(row)">取消</el-button>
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

    <!-- 生成二维码弹窗 -->
    <el-dialog title="生成访客二维码" v-model="showGenerateDialog" width="500px">
      <el-form :model="generateForm" :rules="generateRules" ref="generateFormRef" label-width="100px">
        <el-form-item label="选择老人" prop="elderId">
          <el-select v-model="generateForm.elderId" filterable placeholder="请选择老人" style="width: 100%">
            <el-option v-for="elder in elderOptions" :key="elder.id" :label="elder.name" :value="elder.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="访客姓名" prop="visitorName">
          <el-input v-model="generateForm.visitorName" placeholder="请输入访客姓名" />
        </el-form-item>
        <el-form-item label="访客电话" prop="visitorPhone">
          <el-input v-model="generateForm.visitorPhone" placeholder="请输入访客电话" />
        </el-form-item>
        <el-form-item label="探访日期" prop="visitDate">
          <el-date-picker v-model="generateForm.visitDate" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="时间段" prop="timeSlot">
          <el-select v-model="generateForm.timeSlot" style="width: 100%">
            <el-option label="09:00-11:00" value="09:00-11:00" />
            <el-option label="14:00-16:00" value="14:00-16:00" />
            <el-option label="19:00-20:00" value="19:00-20:00" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showGenerateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleGenerate" :loading="generating">生成</el-button>
      </template>
    </el-dialog>

    <!-- 二维码预览弹窗 -->
    <el-dialog title="访客二维码" v-model="showQrcodeDialog" width="400px" center>
      <div class="qrcode-preview">
        <img v-if="currentQrcode.qrcodeUrl" :src="currentQrcode.qrcodeUrl" />
        <div class="qrcode-info">
          <p>编号：{{ currentQrcode.qrcodeNo }}</p>
          <p>有效期至：{{ formatDateTime(currentQrcode.expireTime) }}</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import request from '@/plugins/axios'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const stats = ref({ total: 0, active: 0, used: 0, expired: 0 })
const elderOptions = ref([])

const searchForm = ref({
  elderId: '',
  visitorPhone: ''
})

const showGenerateDialog = ref(false)
const showQrcodeDialog = ref(false)
const generating = ref(false)
const generateFormRef = ref(null)
const currentQrcode = ref({})

const generateForm = ref({
  elderId: '',
  visitorName: '',
  visitorPhone: '',
  visitDate: '',
  timeSlot: ''
})

const generateRules = {
  elderId: [{ required: true, message: '请选择老人' }],
  visitorName: [{ required: true, message: '请输入访客姓名' }],
  visitorPhone: [{ required: true, message: '请输入访客电话' }],
  visitDate: [{ required: true, message: '请选择探访日期' }],
  timeSlot: [{ required: true, message: '请选择时间段' }]
}

const getStatusText = (status) => {
  const map = { 1: '有效', 2: '已使用', 3: '已过期', 4: '已取消' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 1: 'success', 2: 'info', 3: 'warning', 4: 'danger' }
  return map[status] || 'info'
}

const loadElderOptions = async () => {
  try {
    const res = await request.get('/elder/list')
    console.log('老人列表响应:', res)
    // 修复响应解析：res 已经是 response.data
    if (res && res.code === 200) {
      elderOptions.value = res.data || []
    }
  } catch (error) {
    console.error('加载老人列表失败', error)
  }
}

const loadStats = async () => {
  try {
    const res = await request.get('/visitor-qrcode/statistics')
    console.log('统计数据响应:', res)
    if (res && res.code === 200) {
      stats.value = res.data || { total: 0, active: 0, used: 0, expired: 0 }
    }
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

const loadData = async () => {
  loading.value = true
  try {
    let url = '/visitor-qrcode/list'
    let params = {}
    if (searchForm.value.elderId) {
      url = `/visitor-qrcode/elder/${searchForm.value.elderId}`
    } else if (searchForm.value.visitorPhone) {
      url = `/visitor-qrcode/visitor/${searchForm.value.visitorPhone}`
    }
    const res = await request.get(url)
    console.log('列表响应:', res)
    
    let allData = []
    if (res && res.code === 200) {
      allData = res.data || []
    }
    total.value = allData.length
    const start = (pageNum.value - 1) * pageSize.value
    tableData.value = allData.slice(start, start + pageSize.value)
  } catch (error) {
    console.error('加载失败', error)
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value = { elderId: '', visitorPhone: '' }
  loadData()
}

const handleGenerate = async () => {
  const valid = await generateFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  generating.value = true
  try {
    // 格式化日期
    const visitDate = generateForm.value.visitDate 
      ? new Date(generateForm.value.visitDate).toISOString().split('T')[0]
      : ''
    
    const data = {
      elderId: generateForm.value.elderId,
      visitorName: generateForm.value.visitorName,
      visitorPhone: generateForm.value.visitorPhone,
      visitDate: visitDate,
      timeSlot: generateForm.value.timeSlot
    }
    
    const res = await request.post('/visitor-qrcode/generate', data)
    console.log('生成响应:', res)
    
    if (res && res.code === 200) {
      ElMessage.success('生成成功')
      showGenerateDialog.value = false
      generateForm.value = { elderId: '', visitorName: '', visitorPhone: '', visitDate: '', timeSlot: '' }
      loadData()
      loadStats()
    } else {
      ElMessage.error(res?.message || '生成失败')
    }
  } catch (error) {
    console.error('生成失败:', error)
    ElMessage.error('生成失败：' + (error.response?.data?.message || error.message))
  } finally {
    generating.value = false
  }
}

const viewQrcode = (row) => {
  currentQrcode.value = row
  showQrcodeDialog.value = true
}

const handleCancel = async (row) => {
  ElMessageBox.confirm('确定取消该二维码吗？取消后将失效', '提示', { type: 'warning' }).then(async () => {
    try {
      const res = await request.post(`/visitor-qrcode/cancel/${row.id}`)
      if (res && res.code === 200) {
        ElMessage.success('已取消')
        loadData()
        loadStats()
      }
    } catch (error) {
      ElMessage.error('取消失败')
    }
  }).catch(() => {})
}

const formatDateTime = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

onMounted(() => {
  loadElderOptions()
  loadStats()
  loadData()
})
</script>

<style scoped>
.qrcode-manage {
  padding: 20px;
}
.header-card {
  margin-bottom: 20px;
}
.header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.stats-row {
  margin-bottom: 20px;
}
.stat-card {
  text-align: center;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
}
.stat-card.success .stat-value {
  color: #67c23a;
}
.stat-card.warning .stat-value {
  color: #e6a23c;
}
.qrcode-preview {
  text-align: center;
}
.qrcode-preview img {
  width: 200px;
  height: 200px;
  margin-bottom: 20px;
}
.search-card, .table-card {
  margin-bottom: 20px;
}
.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>