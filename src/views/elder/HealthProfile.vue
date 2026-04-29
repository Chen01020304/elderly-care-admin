<template>
  <div class="health-profile">
    <el-card class="header-card">
      <!-- 老人选择器 -->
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
        <el-button v-if="selectedElderId" type="primary" plain @click="handleEdit">
          编辑健康档案
        </el-button>
        <el-button v-if="selectedElderId && profileList.length > 0" type="info" plain @click="showHistoryDialog = true">
          历史记录 ({{ profileList.length }})
        </el-button>
      </div>
    </el-card>

    <div v-if="selectedElderId && elderInfo.id">
      <el-card class="info-card">
        <div class="header-info">
          <div class="avatar">
            <el-avatar :size="60" :src="defaultAvatar" />
          </div>
          <div class="info">
            <h2>{{ elderInfo.name || '-' }}</h2>
            <p>编号：{{ elderInfo.code || '-' }} | 性别：{{ elderInfo.gender === 1 ? '男' : '女' }} | 年龄：{{ age }}岁</p>
            <p>床位：{{ elderInfo.bedNo || '未分配' }} | 状态：{{ getStatusText(elderInfo.status) }}</p>
          </div>
        </div>
      </el-card>

      <!-- 最新档案提示 -->
      <el-alert 
        v-if="profileList.length > 1" 
        title="提示" 
        type="info" 
        :closable="false"
        show-icon
        style="margin-bottom: 20px"
      >
        <template #default>
          当前显示最新一条健康档案，点击“历史记录”可查看全部 {{ profileList.length }} 条记录
        </template>
      </el-alert>

      <el-row :gutter="20">
        <!-- 基本信息 -->
        <el-col :span="12">
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <span>基本信息</span>
                <span v-if="profile.updateTime" class="update-time">更新于：{{ formatDate(profile.updateTime) }}</span>
              </div>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="血型">{{ profile.bloodType || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="身高">{{ profile.height ? profile.height + ' cm' : '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="体重">{{ profile.weight ? profile.weight + ' kg' : '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="BMI">{{ profile.bmi || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="吸烟史">{{ profile.smokingHistory || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="饮酒史">{{ profile.drinkingHistory || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="运动习惯">{{ profile.exerciseHabit || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="饮食偏好">{{ profile.dietPreference || '未填写' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>

        <!-- 健康信息 -->
        <el-col :span="12">
          <el-card class="info-card">
            <template #header>
              <div class="card-header">
                <span>健康信息</span>
              </div>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="过敏史">{{ profile.allergies || '无' }}</el-descriptions-item>
              <el-descriptions-item label="慢性病史">{{ profile.chronicDiseases || '无' }}</el-descriptions-item>
              <el-descriptions-item label="手术史">{{ profile.surgicalHistory || '无' }}</el-descriptions-item>
              <el-descriptions-item label="家族病史">{{ profile.familyHistory || '无' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <!-- 紧急联系人 -->
          <el-card class="info-card" style="margin-top: 20px">
            <template #header>
              <div class="card-header">
                <span>紧急联系人</span>
              </div>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="联系人">{{ profile.emergencyContactName || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="联系电话">{{ profile.emergencyContactPhone || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="关系">{{ profile.emergencyContactRelation || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="主治医生">{{ profile.primaryDoctor || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="主治医院">{{ profile.primaryHospital || '未填写' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-empty v-else description="请选择老人查看健康档案" />

    <!-- 编辑弹窗 -->
    <el-dialog title="编辑健康档案" v-model="editDialogVisible" width="650px" @closed="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="血型" prop="bloodType">
              <el-select v-model="form.bloodType" style="width: 100%" clearable>
                <el-option label="A型" value="A" />
                <el-option label="B型" value="B" />
                <el-option label="AB型" value="AB" />
                <el-option label="O型" value="O" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身高(cm)" prop="height">
              <el-input-number v-model="form.height" :min="50" :max="250" style="width: 100%" controls-position="right" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="体重(kg)" prop="weight">
              <el-input-number v-model="form.weight" :min="20" :max="200" style="width: 100%" controls-position="right" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="吸烟史" prop="smokingHistory">
              <el-select v-model="form.smokingHistory" style="width: 100%" clearable>
                <el-option label="从不" value="从不" />
                <el-option label="偶尔" value="偶尔" />
                <el-option label="经常" value="经常" />
                <el-option label="已戒烟" value="已戒烟" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="饮酒史" prop="drinkingHistory">
              <el-select v-model="form.drinkingHistory" style="width: 100%" clearable>
                <el-option label="从不" value="从不" />
                <el-option label="偶尔" value="偶尔" />
                <el-option label="经常" value="经常" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运动习惯" prop="exerciseHabit">
              <el-input v-model="form.exerciseHabit" placeholder="如：每天散步30分钟" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="饮食偏好" prop="dietPreference">
          <el-input v-model="form.dietPreference" placeholder="如：清淡、忌辛辣" />
        </el-form-item>
        <el-form-item label="过敏史" prop="allergies">
          <el-input v-model="form.allergies" type="textarea" :rows="2" placeholder="请详细描述过敏史" />
        </el-form-item>
        <el-form-item label="慢性病史" prop="chronicDiseases">
          <el-input v-model="form.chronicDiseases" type="textarea" :rows="2" placeholder="请详细描述慢性病史" />
        </el-form-item>
        <el-form-item label="手术史" prop="surgicalHistory">
          <el-input v-model="form.surgicalHistory" type="textarea" :rows="2" placeholder="请详细描述手术史" />
        </el-form-item>
        <el-form-item label="家族病史" prop="familyHistory">
          <el-input v-model="form.familyHistory" type="textarea" :rows="2" placeholder="请详细描述家族病史" />
        </el-form-item>
        <el-form-item label="紧急联系人">
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <el-input v-model="form.emergencyContactName" placeholder="姓名" style="flex: 1" />
            <el-input v-model="form.emergencyContactPhone" placeholder="电话" style="flex: 1" />
            <el-input v-model="form.emergencyContactRelation" placeholder="关系" style="flex: 1" />
          </div>
        </el-form-item>
        <el-form-item label="主治医生" prop="primaryDoctor">
          <el-input v-model="form.primaryDoctor" placeholder="主治医生姓名" />
        </el-form-item>
        <el-form-item label="主治医院" prop="primaryHospital">
          <el-input v-model="form.primaryHospital" placeholder="主治医院名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 历史记录弹窗 -->
    <el-dialog title="健康档案历史记录" v-model="showHistoryDialog" width="700px">
      <el-table :data="profileList" border stripe v-loading="historyLoading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="updateTime" label="更新时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.updateTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="height" label="身高" width="100" align="center">
          <template #default="{ row }">{{ row.height ? row.height + ' cm' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="weight" label="体重" width="100" align="center">
          <template #default="{ row }">{{ row.weight ? row.weight + ' kg' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="bmi" label="BMI" width="80" align="center" />
        <el-table-column prop="bloodType" label="血型" width="80" align="center" />
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="selectHistoryRecord(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '@/plugins/axios'

const route = useRoute()
const router = useRouter()
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// 数据定义
const elderList = ref([])
const selectedElderId = ref(null)
const elderInfo = ref({})
const profile = ref({})           // 当前显示的健康档案（最新一条）
const profileList = ref([])       // 所有健康档案列表
const editDialogVisible = ref(false)
const showHistoryDialog = ref(false)
const saving = ref(false)
const historyLoading = ref(false)
const formRef = ref(null)
const elderLoading = ref(false)

// 表单数据
const form = ref({
  id: null,
  bloodType: '',
  height: null,
  weight: null,
  allergies: '',
  chronicDiseases: '',
  surgicalHistory: '',
  familyHistory: '',
  smokingHistory: '',
  drinkingHistory: '',
  exerciseHabit: '',
  dietPreference: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  emergencyContactRelation: '',
  primaryDoctor: '',
  primaryHospital: ''
})

// 表单验证规则
const rules = {
  height: [{ type: 'number', min: 50, max: 250, message: '身高范围50-250cm' }],
  weight: [{ type: 'number', min: 20, max: 200, message: '体重范围20-200kg' }]
}

// 计算年龄
const age = computed(() => {
  if (!elderInfo.value.birthday) return '-'
  const birth = new Date(elderInfo.value.birthday)
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) {
    age--
  }
  return age
})

// 状态文本
const getStatusText = (status) => {
  const map = { 1: '在住', 2: '离院', 3: '临时外出' }
  return map[status] || '未知'
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 加载老人列表
const loadElderList = async () => {
  elderLoading.value = true
  try {
    const res = await request.get('/elder/list')
    console.log('老人列表响应:', res)
    
    // res 已经是 response.data，直接判断 code
    if (res && res.code === 200) {
      const data = res.data || []
      if (Array.isArray(data)) {
        elderList.value = data
        console.log('老人列表加载成功，共', elderList.value.length, '人')
      } else {
        elderList.value = []
      }
    } else {
      elderList.value = []
    }
    
    if (elderList.value.length === 0) {
      ElMessage.warning('暂无老人数据，请先添加老人')
    }
  } catch (error) {
    console.error('加载老人列表异常:', error)
    ElMessage.error('加载老人列表失败')
    elderList.value = []
  } finally {
    elderLoading.value = false
  }
}

// 加载老人信息和健康档案
const loadData = async (elderId) => {
  if (!elderId) return
  
  console.log('loadData: 加载老人ID:', elderId)
  
  try {
    // 1. 加载老人基本信息
    const elderRes = await request.get(`/elder/${elderId}`)
    console.log('老人信息响应:', elderRes)
    
    // 修复：直接使用 elderRes，因为它已经是 response.data
    if (elderRes && elderRes.code === 200) {
      elderInfo.value = elderRes.data || {}
      console.log('老人信息加载成功:', elderInfo.value.name)
    } else {
      console.error('老人信息解析失败')
      return
    }
    
    // 2. 加载健康档案列表
    const profileRes = await request.get(`/elder-health-profile/${elderId}`)
    console.log('健康档案列表响应:', profileRes)
    
    let list = []
    if (profileRes && profileRes.code === 200) {
      list = profileRes.data || []
    }
    
    profileList.value = list
    
    if (list.length > 0) {
      // 显示最新一条（按update_time倒序，第一条即最新）
      profile.value = list[0]
      console.log('健康档案加载成功，共', list.length, '条，显示最新一条')
    } else {
      profile.value = {}
      console.log('无健康档案记录')
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载失败')
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.clearValidate()
  }
  form.value = {
    id: null,
    bloodType: '',
    height: null,
    weight: null,
    allergies: '',
    chronicDiseases: '',
    surgicalHistory: '',
    familyHistory: '',
    smokingHistory: '',
    drinkingHistory: '',
    exerciseHabit: '',
    dietPreference: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    primaryDoctor: '',
    primaryHospital: ''
  }
}

// 老人切换
const handleElderChange = (elderId) => {
  if (elderId) {
    loadData(elderId)
    router.replace({ query: { id: elderId } })
  } else {
    elderInfo.value = {}
    profile.value = {}
    profileList.value = []
  }
}

// 编辑
const handleEdit = () => {
  if (!selectedElderId.value) {
    ElMessage.warning('请先选择老人')
    return
  }
  // 如果有现有档案，复制到表单；否则使用空表单
  if (profile.value && Object.keys(profile.value).length > 0) {
    form.value = { ...profile.value }
  } else {
    resetForm()
  }
  editDialogVisible.value = true
}

// 选择历史记录查看
const selectHistoryRecord = (record) => {
  profile.value = record
  showHistoryDialog.value = false
  ElMessage.success(`已切换到 ${formatDate(record.updateTime)} 的记录`)
}

// 保存
const handleSave = async () => {
  if (!selectedElderId.value) {
    ElMessage.warning('请先选择老人')
    return
  }
  
  saving.value = true
  try {
    const data = {
      elderId: parseInt(selectedElderId.value),
      bloodType: form.value.bloodType,
      height: form.value.height,
      weight: form.value.weight,
      allergies: form.value.allergies,
      chronicDiseases: form.value.chronicDiseases,
      surgicalHistory: form.value.surgicalHistory,
      familyHistory: form.value.familyHistory,
      smokingHistory: form.value.smokingHistory,
      drinkingHistory: form.value.drinkingHistory,
      exerciseHabit: form.value.exerciseHabit,
      dietPreference: form.value.dietPreference,
      emergencyContactName: form.value.emergencyContactName,
      emergencyContactPhone: form.value.emergencyContactPhone,
      emergencyContactRelation: form.value.emergencyContactRelation,
      primaryDoctor: form.value.primaryDoctor,
      primaryHospital: form.value.primaryHospital
    }
    console.log('保存数据:', data)
    
    const res = await request.post('/elder-health-profile/save', data)
    console.log('保存响应:', res)
    console.log('res.code:', res?.code)
    
    // 修复：res 已经是后端返回的对象，直接判断 res.code
    if (res && res.code === 200) {
      ElMessage.success('保存成功')
      editDialogVisible.value = false
      // 重新加载数据
      await loadData(selectedElderId.value)
    } else {
      ElMessage.error(res?.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败：' + (error.response?.data?.message || error.message))
  } finally {
    saving.value = false
  }
}

// 从URL获取参数
const getUrlElderId = () => {
  return route.query.id || route.query.elderId || route.params.id || route.params.elderId || null
}

// 初始化
onMounted(async () => {
  console.log('页面加载，路由信息:', route)
  
  await loadElderList()
  
  if (elderList.value.length > 0) {
    const urlId = getUrlElderId()
    if (urlId) {
      const idNum = parseInt(urlId)
      const exists = elderList.value.some(e => e.id === idNum)
      if (exists) {
        selectedElderId.value = idNum
        await loadData(idNum)
      } else {
        selectedElderId.value = elderList.value[0].id
        await loadData(selectedElderId.value)
        router.replace({ query: { id: selectedElderId.value } })
      }
    } else {
      selectedElderId.value = elderList.value[0].id
      await loadData(selectedElderId.value)
      router.replace({ query: { id: selectedElderId.value } })
    }
  } else {
    console.warn('没有老人数据')
  }
})
</script>

<style scoped>
.health-profile {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-card {
  margin-bottom: 20px;
}

.elder-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.elder-selector .label {
  font-size: 14px;
  color: #606266;
}

.info-card {
  margin-bottom: 20px;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header {
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.update-time {
  font-size: 12px;
  color: #999;
  font-weight: normal;
}

.info {
  flex: 1;
}

.info h2 {
  margin: 0 0 10px 0;
}

.info p {
  margin: 5px 0;
  color: #666;
}
</style>