<template>
  <div class="bed-management">
    <!-- 楼栋筛选 + 新增按钮 -->
    <el-card class="filter-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-select
            v-model="selectedBuilding"
            placeholder="选择楼栋"
            @change="handleBuildingChange"
            :loading="buildingLoading"
          >
            <el-option
              v-for="item in buildings"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-select
            v-model="selectedFloor"
            placeholder="选择楼层"
            @change="loadBeds"
            :loading="floorLoading"
          >
            <el-option
              v-for="item in floors"
              :key="item"
              :label="item + '层'"
              :value="item"
            />
          </el-select>
        </el-col>
        <el-col :span="12" class="stats">
          <el-button type="success" @click="handleAddBed">
            <el-icon><Plus /></el-icon> 新增床位
          </el-button>
          <el-tag type="success">空闲: {{ stats.available }}</el-tag>
          <el-tag type="primary">已入住: {{ stats.occupied }}</el-tag>
          <el-tag type="danger">维修: {{ stats.maintenance }}</el-tag>
          <el-tag type="warning">清洁: {{ stats.cleaning }}</el-tag>
        </el-col>
      </el-row>
    </el-card>

    <!-- 床位网格 -->
    <el-card class="bed-grid-card" v-loading="loading">
      <div v-if="roomList.length === 0" class="empty-data">
        暂无床位数据
      </div>
      <div v-else class="room-grid">
        <div v-for="room in roomList" :key="room.roomNo" class="room-group">
          <div class="room-header">
            <span>{{ room.roomNo }}房间</span>
            <span class="room-stats">{{ room.beds.length }}张床位</span>
          </div>
          <div class="bed-row">
            <div
              v-for="bed in room.beds"
              :key="bed.id"
              class="bed-item"
              :class="{
                'status-available': bed.status === 1,
                'status-occupied': bed.status === 2,
                'status-maintenance': bed.status === 3,
                'status-cleaning': bed.status === 4,
              }"
              @click="handleBedClick(bed)"
            >
              <div class="bed-no">{{ bed.bedNo }}</div>
              <div class="bed-info">
                <span v-if="bed.status === 1">🟢 空闲</span>
                <span v-else-if="bed.status === 2">🔵 {{ bed.elderName || '已入住' }}</span>
                <span v-else-if="bed.status === 3">🔴 维修中</span>
                <span v-else-if="bed.status === 4">🟡 清洁中</span>
              </div>
              <div class="bed-price" v-if="bed.price">¥{{ bed.price }}/月</div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 新增床位弹窗 -->
    <el-dialog
      title="新增床位"
      v-model="addDialogVisible"
      width="600px"
      @closed="handleAddDialogClosed"
    >
      <el-form :model="addForm" :rules="addRules" ref="addFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="楼栋" prop="building">
              <el-input v-model="addForm.building" placeholder="如：A栋" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="楼层" prop="floor">
              <el-input-number v-model="addForm.floor" :min="1" :max="20" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="房间号" prop="roomNo">
              <el-input v-model="addForm.roomNo" placeholder="如：101" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="床位号" prop="bedNo">
              <el-input v-model="addForm.bedNo" placeholder="如：101-1" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="床位类型" prop="bedType">
              <el-select v-model="addForm.bedType" style="width:100%">
                <el-option label="单人间" :value="1" />
                <el-option label="双人间" :value="2" />
                <el-option label="多人间" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="addForm.status" style="width:100%">
                <el-option label="空闲" :value="1" />
                <el-option label="已入住" :value="2" />
                <el-option label="维修中" :value="3" />
                <el-option label="清洁中" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="价格（月）" prop="price">
          <el-input-number v-model="addForm.price" :min="0" style="width:100%" placeholder="单位：元" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input v-model="addForm.remark" type="textarea" :rows="2" placeholder="选填" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveAdd" :loading="addLoading">保存</el-button>
      </template>
    </el-dialog>

    <!-- 分配床位弹窗 -->
    <el-dialog
      title="分配床位"
      v-model="assignDialogVisible"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="床位编号">
          <el-input v-model="currentBed.bedNo" disabled />
        </el-form-item>
        <el-form-item label="选择老人">
          <el-select
            v-model="selectedElderId"
            filterable
            placeholder="请选择老人"
            style="width: 100%"
            clearable
            :loading="elderLoading"
          >
            <el-option
              v-for="elder in unassignedElders"
              :key="elder.id"
              :label="`${elder.name} (${elder.code}) - ${calculateAge(elder.birthday) || ''}岁`"
              :value="elder.id"
            />
          </el-select>
        </el-form-item>
        <div v-if="unassignedElders.length === 0" class="no-data-tip">
          暂无未分配床位的老人
        </div>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAssign" :loading="assigning">确认分配</el-button>
      </template>
    </el-dialog>

    <!-- 床位详情弹窗 -->
    <el-dialog
      title="床位详情"
      v-model="detailDialogVisible"
      width="400px"
    >
      <div class="bed-detail">
        <div class="detail-item">
          <span class="label">床位编号：</span>
          <span class="value">{{ currentBed.bedNo }}</span>
        </div>
        <div class="detail-item">
          <span class="label">所在位置：</span>
          <span class="value">{{ currentBed.building }} {{ currentBed.floor }}层 {{ currentBed.roomNo }}</span>
        </div>
        <div class="detail-item">
          <span class="label">床位类型：</span>
          <span class="value">{{ getBedTypeText(currentBed.bedType) }}</span>
        </div>
        <div class="detail-item">
          <span class="label">当前状态：</span>
          <span class="value">
            <el-tag :type="getStatusType(currentBed.status)">
              {{ getStatusText(currentBed.status) }}
            </el-tag>
          </span>
        </div>
        <div class="detail-item" v-if="currentBed.status === 2">
          <span class="label">入住老人：</span>
          <span class="value">{{ currentBed.elderName }}</span>
        </div>
        <div class="detail-item" v-if="currentBed.checkInDate">
          <span class="label">入住时间：</span>
          <span class="value">{{ formatDate(currentBed.checkInDate) }}</span>
        </div>
        <div class="detail-item">
          <span class="label">床位价格：</span>
          <span class="value">¥{{ currentBed.price || 0 }}/月</span>
        </div>
        <div class="detail-item" v-if="currentBed.remark">
          <span class="label">备注：</span>
          <span class="value">{{ currentBed.remark }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="currentBed.status === 2"
          type="danger"
          @click="handleReleaseBed"
          :loading="releasing"
        >释放床位</el-button>
        <el-button
          v-if="currentBed.status === 3 || currentBed.status === 4"
          type="success"
          @click="handleSetAvailable"
          :loading="updating"
        >设为空闲</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

defineOptions({
  name: 'BedList'
})

const request = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 5000
})

// ========== 响应式状态 ==========
const buildings = ref([])
const floors = ref([])
const selectedBuilding = ref('')
const selectedFloor = ref(null)
const buildingLoading = ref(false)
const floorLoading = ref(false)

const allBeds = ref([])
const roomList = ref([])
const loading = ref(false)

const stats = ref({
  available: 0,
  occupied: 0,
  maintenance: 0,
  cleaning: 0
})

// 新增弹窗
const addDialogVisible = ref(false)
const addForm = ref({
  building: '',
  floor: 1,
  roomNo: '',
  bedNo: '',
  bedType: 1,
  status: 1,
  price: 0,
  remark: ''
})
const addFormRef = ref(null)
const addLoading = ref(false)
const addRules = {
  building: [{ required: true, message: '请输入楼栋', trigger: 'blur' }],
  floor: [{ required: true, message: '请输入楼层', trigger: 'blur' }],
  roomNo: [{ required: true, message: '请输入房间号', trigger: 'blur' }],
  bedNo: [{ required: true, message: '请输入床位号', trigger: 'blur' }],
  bedType: [{ required: true, message: '请选择床位类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const assignDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentBed = ref({})
const unassignedElders = ref([])
const selectedElderId = ref(null)
const assigning = ref(false)
const elderLoading = ref(false)
const releasing = ref(false)
const updating = ref(false)

// ========== 生命周期 ==========
onMounted(() => {
  loadBuildings()
  loadStats()
})

// ========== API 方法（核心修复） ==========
async function getAllBuildings() {
  try {
    const res = await request.get('/bed/buildings')
    return res.data.data || []
  } catch (error) {
    console.error('获取楼栋列表失败:', error)
    return []
  }
}

async function getFloorsByBuilding(building) {
  try {
    const res = await request.get('/bed/floors', { params: { building } })
    return res.data.data || []
  } catch (error) {
    console.error('获取楼层列表失败:', error)
    return []
  }
}

async function getBedByBuilding(building, floor) {
  try {
    const res = await request.get('/bed/building', { params: { building, floor } })
    return res.data.data || []
  } catch (error) {
    console.error('获取床位列表失败:', error)
    return []
  }
}

async function getBedStatistics() {
  try {
    const res = await request.get('/bed/statistics')
    return res.data.data || {}
  } catch (error) {
    console.error('加载床位统计数据失败:', error)
    return {}
  }
}

async function assignBed(bedId, elderId) {
  try {
    const res = await request.post('/bed/assign', null, { params: { bedId, elderId } })
    return res.data
  } catch (error) {
    console.error('分配床位失败:', error)
    throw error
  }
}

async function releaseBed(bedId) {
  try {
    const res = await request.post(`/bed/release/${bedId}`)
    return res.data
  } catch (error) {
    console.error('释放床位失败:', error)
    throw error
  }
}

async function updateBedStatus(id, status, elderId) {
  try {
    const params = { id, status }
    if (elderId !== null) params.elderId = elderId
    const res = await request.put('/bed/status', null, { params })
    return res.data
  } catch (error) {
    console.error('更新床位状态失败:', error)
    throw error
  }
}

async function addBed(data) {
  try {
    const res = await request.post('/bed/add', data)
    return res.data
  } catch (error) {
    console.error('新增床位失败:', error)
    throw error
  }
}

/**
 * 修复：获取未分配床位的老人列表
 * 1. 正确解析后端返回的纯数组格式
 * 2. 调整筛选参数，兼容后端字段
 */
async function getElderList(params = {}) {
  try {
    // 修复：使用POST请求更适合复杂筛选，参数改为bedId为空
    const filterParams = {
      ...params,
      bedId: null // 未分配床位的老人：bedId为空
    }
    const res = await request.post('/elder/search', filterParams)
    
    // 修复：正确解析纯数组格式
    if (res.data.code === 200) {
      return res.data.data || []
    } else {
      ElMessage.warning('查询老人列表失败：' + res.data.msg)
      return []
    }
  } catch (error) {
    console.error('加载老人列表失败:', error)
    ElMessage.error('加载老人列表失败，请检查后端服务')
    return []
  }
}

// ========== 业务方法 ==========
function handleAddBed() {
  addForm.value = {
    building: selectedBuilding.value || '',
    floor: selectedFloor.value || 1,
    roomNo: '',
    bedNo: '',
    bedType: 1,
    status: 1,
    price: 0,
    remark: ''
  }
  addDialogVisible.value = true
}

async function handleSaveAdd() {
  if (!addFormRef.value) return
  try {
    await addFormRef.value.validate()
  } catch {
    ElMessage.warning('请完善必填信息')
    return
  }
  addLoading.value = true
  try {
    const res = await addBed(addForm.value)
    if (res.code === 200) {
      ElMessage.success('新增床位成功')
      addDialogVisible.value = false
      await loadBeds()
      await loadStats()
      await loadBuildings()
    } else {
      ElMessage.error(res.msg || '新增床位失败')
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '新增失败')
  } finally {
    addLoading.value = false
  }
}

function handleAddDialogClosed() {
  addFormRef.value?.clearValidate()
}

async function loadBuildings() {
  buildingLoading.value = true
  try {
    const res = await getAllBuildings()
    buildings.value = res
    if (buildings.value.length > 0 && !selectedBuilding.value) {
      selectedBuilding.value = buildings.value[0]
      await loadFloors()
    }
  } catch (error) {
    ElMessage.error('加载楼栋失败')
  } finally {
    buildingLoading.value = false
  }
}

async function loadFloors() {
  if (!selectedBuilding.value) return
  floorLoading.value = true
  try {
    const res = await getFloorsByBuilding(selectedBuilding.value)
    floors.value = res
    if (floors.value.length > 0 && !selectedFloor.value) {
      selectedFloor.value = floors.value[0]
      await loadBeds()
    }
  } catch (error) {
    ElMessage.error('加载楼层失败')
  } finally {
    floorLoading.value = false
  }
}

async function loadBeds() {
  if (!selectedBuilding.value || !selectedFloor.value) return
  loading.value = true
  try {
    const res = await getBedByBuilding(selectedBuilding.value, selectedFloor.value)
    allBeds.value = res
    groupBedsByRoom()
  } catch (error) {
    ElMessage.error('加载床位失败')
  } finally {
    loading.value = false
  }
}

async function loadStats() {
  try {
    const res = await getBedStatistics()
    stats.value = {
      available: res.available || 0,
      occupied: res.occupied || 0,
      maintenance: res.maintenance || 0,
      cleaning: res.cleaning || 0
    }
  } catch (e) {
    console.error('加载床位统计数据失败:', e)
    ElMessage.warning('加载床位统计数据失败')
  }
}

function groupBedsByRoom() {
  const map = new Map()
  allBeds.value.forEach(bed => {
    if (!map.has(bed.roomNo)) {
      map.set(bed.roomNo, { roomNo: bed.roomNo, beds: [] })
    }
    map.get(bed.roomNo).beds.push(bed)
  })
  roomList.value = Array.from(map.values()).sort((a, b) => a.roomNo.localeCompare(b.roomNo))
}

function handleBuildingChange() {
  selectedFloor.value = null
  floors.value = []
  loadFloors()
}

/**
 * 修复：加载未分配床位的老人列表
 */
async function loadUnassignedElders() {
  elderLoading.value = true
  try {
    // 修复1：使用正确的筛选条件（状态为在住 + 无床位）
    const res = await getElderList({
      status: 1, // 在住状态
      bedId: null // 无床位
    })
    // 修复2：直接赋值数组，不再解析list属性
    unassignedElders.value = res
    console.log('未分配床位的老人列表:', unassignedElders.value) // 调试用
  } catch (error) {
    ElMessage.error('加载老人失败：' + error.message)
  } finally {
    elderLoading.value = false
  }
}

async function handleBedClick(bed) {
  currentBed.value = { ...bed }
  if (bed.status === 1) {
    // 空闲床位：加载老人列表准备分配
    await loadUnassignedElders()
    assignDialogVisible.value = true
  } else {
    // 非空闲床位：显示详情
    detailDialogVisible.value = true
  }
}

async function handleAssign() {
  if (!selectedElderId.value) {
    ElMessage.warning('请选择老人')
    return
  }
  assigning.value = true
  try {
    const res = await assignBed(currentBed.value.id, selectedElderId.value)
    if (res.code === 200) {
      ElMessage.success('分配成功')
      assignDialogVisible.value = false
      await loadBeds()
      await loadStats()
      selectedElderId.value = null
    } else {
      ElMessage.error(res.msg || '分配失败')
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.msg || '分配失败')
  } finally {
    assigning.value = false
  }
}

async function handleReleaseBed() {
  ElMessageBox.confirm('确定释放该床位吗？释放后老人将变为无床位状态').then(async () => {
    releasing.value = true
    try {
      const res = await releaseBed(currentBed.value.id)
      if (res.code === 200) {
        ElMessage.success('释放成功')
        detailDialogVisible.value = false
        await loadBeds()
        await loadStats()
      } else {
        ElMessage.error(res.msg || '释放失败')
      }
    } catch (error) {
      ElMessage.error('释放失败')
    } finally {
      releasing.value = false
    }
  }).catch(() => {})
}

async function handleSetAvailable() {
  ElMessageBox.confirm('确定将该床位设为空闲状态吗？').then(async () => {
    updating.value = true
    try {
      const res = await updateBedStatus(currentBed.value.id, 1, null)
      if (res.code === 200) {
        ElMessage.success('已设为空闲')
        detailDialogVisible.value = false
        await loadBeds()
        await loadStats()
      } else {
        ElMessage.error(res.msg || '更新失败')
      }
    } catch (error) {
      ElMessage.error('更新失败')
    } finally {
      updating.value = false
    }
  }).catch(() => {})
}

// 工具函数：计算年龄
function calculateAge(birthday) {
  if (!birthday) return ''
  const birthDate = new Date(birthday)
  if (isNaN(birthDate.getTime())) return ''
  const now = new Date()
  let age = now.getFullYear() - birthDate.getFullYear()
  const monthDiff = now.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

function getBedTypeText(type) {
  const map = { 1: '单人间', 2: '双人间', 3: '多人间' }
  return map[type] || '未知'
}

function getStatusText(status) {
  const map = { 1: '空闲', 2: '已入住', 3: '维修中', 4: '清洁中' }
  return map[status] || '未知'
}

function getStatusType(status) {
  const map = { 1: 'success', 2: 'primary', 3: 'danger', 4: 'warning' }
  return map[status] || 'info'
}

function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.bed-management {
  padding: 20px;
}
.filter-card {
  margin-bottom: 20px;
}
.stats {
  text-align: right;
}
.stats .el-tag {
  margin-left: 10px;
}
.stats .el-button {
  margin-right: 15px;
}
.bed-grid-card {
  min-height: 500px;
}
.empty-data {
  text-align: center;
  padding: 50px;
  color: #999;
}
.room-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.room-group {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}
.room-header {
  background: #f5f7fa;
  padding: 10px 15px;
  font-weight: bold;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
}
.room-stats {
  color: #909399;
  font-size: 12px;
  font-weight: normal;
}
.bed-row {
  display: flex;
  flex-wrap: wrap;
  padding: 15px;
  gap: 15px;
}
.bed-item {
  width: 160px;
  height: 100px;
  border-radius: 4px;
  padding: 10px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.bed-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
.status-available {
  background: #f0f9eb;
  border: 1px solid #67c23a;
}
.status-occupied {
  background: #ecf5ff;
  border: 1px solid #409eff;
}
.status-maintenance {
  background: #fef0f0;
  border: 1px solid #f56c6c;
}
.status-cleaning {
  background: #fdf6ec;
  border: 1px solid #e6a23c;
}
.bed-no {
  font-size: 16px;
  font-weight: bold;
}
.bed-info {
  font-size: 14px;
}
.bed-price {
  font-size: 12px;
  color: #f56c6c;
}
.no-data-tip {
  color: #999;
  font-size: 12px;
  margin-top: 5px;
}
.bed-detail {
  padding: 10px;
}
.detail-item {
  margin-bottom: 15px;
  display: flex;
}
.detail-item .label {
  width: 100px;
  color: #666;
}
.detail-item .value {
  flex: 1;
  color: #333;
}
</style>