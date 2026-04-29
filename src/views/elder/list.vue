<template>
  <div class="elder-list">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" @submit.prevent="handleSearch">
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="searchForm.gender" placeholder="全部" clearable style="width: 100px">
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="在住" :value="1" />
            <el-option label="离院" :value="2" />
            <el-option label="临时外出" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="护理等级">
          <el-select v-model="searchForm.careLevel" placeholder="全部" clearable style="width: 120px">
            <el-option label="一级护理" :value="1" />
            <el-option label="二级护理" :value="2" />
            <el-option label="三级护理" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增老人
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-card class="table-card">
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="code" label="老人编号" width="120" sortable="custom" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="70" align="center">
          <template #default="{ row }">
            {{ row.gender === 1 ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="70" sortable="custom" align="center">
          <template #default="{ row }">
            {{ row.age || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="bedNo" label="床位号" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.bedNo" size="small">{{ row.bedNo }}</el-tag>
            <span v-else class="no-bed">未分配</span>
          </template>
        </el-table-column>
        <el-table-column prop="careLevel" label="护理等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getCareLevelType(row.careLevel)" size="small">
              {{ getCareLevelText(row.careLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="admissionDate" label="入住日期" width="120" sortable="custom">
          <template #default="{ row }">
            {{ formatDate(row.admissionDate) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="380">
          <template #default="{ row }">
            <el-button type="text" @click="handleView(row)">查看</el-button>
            <el-button type="text" @click="handleEdit(row)">编辑</el-button>
            <el-button type="text" @click="goToHealthProfile(row)">健康档案</el-button>
            <el-button type="text" @click="goToHealthMonitor(row)">健康监测</el-button>
            <el-button
              type="text"
              @click="handleAssignBed(row)"
              v-if="!row.bedId"
            >分配床位</el-button>
            <el-button
              type="text"
              @click="handleViewBed(row)"
              v-else
            >查看床位</el-button>
            <el-button type="text" @click="handleFamily(row)">家属</el-button>
            <el-button type="text" @click="handleRecords(row)">生活记录</el-button>
            <el-button type="text" style="color: #f56c6c" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="700px"
      @closed="handleDialogClosed"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="老人编号" prop="code">
              <el-input v-model="form.code" :disabled="!!editId" placeholder="不填自动生成" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio :label="1">男</el-radio>
                <el-radio :label="2">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出生日期" prop="birthday">
              <el-date-picker v-model="form.birthday" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="紧急联系人" prop="emergencyContact">
              <el-input v-model="form.emergencyContact" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="紧急电话" prop="emergencyPhone">
              <el-input v-model="form.emergencyPhone" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="护理等级" prop="careLevel">
              <el-select v-model="form.careLevel" style="width: 100%">
                <el-option label="一级护理" :value="1" />
                <el-option label="二级护理" :value="2" />
                <el-option label="三级护理" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入住日期" prop="admissionDate">
              <el-date-picker v-model="form.admissionDate" type="date" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="健康状况" prop="healthStatus">
          <el-input v-model="form.healthStatus" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="既往病史" prop="medicalHistory">
          <el-input v-model="form.medicalHistory" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="过敏史" prop="allergyInfo">
          <el-input v-model="form.allergyInfo" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="饮食禁忌" prop="dietaryRestrictions">
          <el-input v-model="form.dietaryRestrictions" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="常用药品" prop="medicationInfo">
          <el-input v-model="form.medicationInfo" type="textarea" :rows="2" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog title="老人详情" v-model="viewDialogVisible" width="600px">
      <div class="detail-view">
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">老人编号：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.code }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">姓名：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.name }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">性别：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.gender === 1 ? '男' : '女' }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">出生日期：</el-col>
          <el-col :span="16" class="detail-value">{{ formatDate(currentRow.birthday) }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">身份证号：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.idCard }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">联系电话：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.phone }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">紧急联系人：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.emergencyContact }} {{ currentRow.emergencyPhone }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">护理等级：</el-col>
          <el-col :span="16" class="detail-value">{{ getCareLevelText(currentRow.careLevel) }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">入住日期：</el-col>
          <el-col :span="16" class="detail-value">{{ formatDate(currentRow.admissionDate) }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">床位号：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.bedNo || '未分配' }}</el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" class="detail-label">状态：</el-col>
          <el-col :span="16" class="detail-value">
            <el-tag :type="getStatusType(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="currentRow.healthStatus">
          <el-col :span="8" class="detail-label">健康状况：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.healthStatus }}</el-col>
        </el-row>
        <el-row :gutter="20" v-if="currentRow.medicalHistory">
          <el-col :span="8" class="detail-label">既往病史：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.medicalHistory }}</el-col>
        </el-row>
        <el-row :gutter="20" v-if="currentRow.allergyInfo">
          <el-col :span="8" class="detail-label">过敏史：</el-col>
          <el-col :span="16" class="detail-value">{{ currentRow.allergyInfo }}</el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Download } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

defineOptions({
  name: 'ElderList'
})

// 创建axios实例
const request = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 5000
})

// 路由实例
const router = useRouter()

// ========== 响应式状态 ==========
const searchForm = reactive({
  code: '',
  name: '',
  gender: '',
  status: '',
  careLevel: ''
})

const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const sortField = ref('')
const sortOrder = ref('')

const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增老人')
const saving = ref(false)
const editId = ref(null)
const currentRow = ref({})
const form = reactive({      
  code: '',
  name: '',
  gender: 1,
  birthday: '',
  idCard: '',
  phone: '',
  emergencyContact: '',
  emergencyPhone: '',
  careLevel: 1,
  admissionDate: '',
  healthStatus: '',
  medicalHistory: '',
  allergyInfo: '',
  dietaryRestrictions: '',
  medicationInfo: '',
  remark: '',
  status: 1
})

const formRef = ref()

// 表单校验规则
const rules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在2-20个字符', trigger: 'blur' }
  ],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }],
  emergencyPhone: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }],
  idCard: [{ pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '请输入正确的身份证号', trigger: 'blur' }]
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})

// ========== API请求方法 ==========
async function getElderList(params) {
  try {
    let res
    if (Object.keys(params).filter(key => key !== 'pageNum' && key !== 'pageSize').length > 0) {
      res = await request.post('/elder/search', params)
    } else {
      res = await request.get('/elder/list', { params })
    }
    
    if (res.data.code === 200) {
      const dataList = res.data.data || []
      return {
        list: dataList,
        total: dataList.length
      }
    } else {
      ElMessage.error(res.data.msg || '查询老人列表失败')
      return { list: [], total: 0 }
    }
  } catch (error) {
    console.error('获取老人列表失败:', error)
    ElMessage.error('获取老人列表失败，请检查后端服务')
    return { list: [], total: 0 }
  }
}

async function addElder(data) {
  const res = await request.post('/elder/add', data)
  return res.data
}

async function updateElder(data) {
  const res = await request.put('/elder/update', data)
  return res.data
}

async function deleteElder(id) {
  const res = await request.delete(`/elder/delete/${id}`)
  return res.data
}

// ========== 业务方法 ==========
async function loadData() {
  loading.value = true
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value
    }
    
    if (searchForm.code) params.code = searchForm.code
    if (searchForm.name) params.name = searchForm.name
    if (searchForm.gender) params.gender = searchForm.gender
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.careLevel) params.careLevel = searchForm.careLevel
    if (sortField.value) {
      params.sortField = sortField.value
      params.sortOrder = sortOrder.value
    }

    const res = await getElderList(params)
    const sortedList = res.list.sort((a, b) => b.id - a.id)
    const start = (pageNum.value - 1) * pageSize.value
    const end = start + pageSize.value
    tableData.value = sortedList.slice(start, end)
    total.value = res.total
  } catch (error) {
    console.error('加载失败:', error)
    ElMessage.error('加载失败，请检查后端服务是否启动')
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pageNum.value = 1
  loadData()
}

function resetSearch() {
  Object.assign(searchForm, {
    code: '',
    name: '',
    gender: '',
    status: '',
    careLevel: ''
  })
  pageNum.value = 1
  loadData()
}

function handleSortChange({ prop, order }) {
  sortField.value = prop
  sortOrder.value = order === 'ascending' ? 'asc' : order === 'descending' ? 'desc' : ''
  loadData()
}

function handleAdd() {
  dialogTitle.value = '新增老人'
  editId.value = null
  Object.assign(form, {
    code: '',
    name: '',
    gender: 1,
    birthday: '',
    idCard: '',
    phone: '',
    emergencyContact: '',
    emergencyPhone: '',
    careLevel: 1,
    admissionDate: '',
    healthStatus: '',
    medicalHistory: '',
    allergyInfo: '',
    dietaryRestrictions: '',
    medicationInfo: '',
    remark: '',
    status: 1
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑老人'
  editId.value = row.id
  Object.assign(form, { ...row })
  dialogVisible.value = true
}

function handleView(row) {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定删除老人【${row.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await deleteElder(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        loadData()
      } else {
        ElMessage.error(res.msg || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }).catch(() => {})
}

// 跳转到健康档案
function goToHealthProfile(row) {
  router.push(`/dashboard/elder/health-profile?id=${row.id}`)
}

// 跳转到健康监测
function goToHealthMonitor(row) {
  router.push(`/dashboard/elder/health-monitor?id=${row.id}`)
}

function handleAssignBed(row) {
  router.push(`/dashboard/bed/list?elderId=${row.id}`)
}

function handleViewBed(row) {
  router.push(`/dashboard/bed/list?bedId=${row.bedId}`)
}

function handleFamily(row) {
  router.push(`/dashboard/family/list?elderId=${row.id}`)
}

function handleRecords(row) {
  router.push(`/dashboard/life-record/list?elderId=${row.id}`)
}

async function handleSave() {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
  } catch {
    ElMessage.warning('请完善必填信息后再提交')
    return
  }

  saving.value = true
  try {
    let res
    if (editId.value) {
      res = await updateElder({ ...form, id: editId.value })
    } else {
      res = await addElder({ ...form, status: form.status || 1 })
    }

    if (res.code === 200) {
      ElMessage.success(editId.value ? '修改成功' : '新增成功')
      dialogVisible.value = false
      pageNum.value = 1
      loadData()
    } else {
      ElMessage.error(res.msg || (editId.value ? '修改失败' : '新增失败'))
    }
  } catch (error) {
    console.error('保存失败:', error)
    const errMsg = error.response?.data?.msg || '保存失败，可能是编号重复或网络问题'
    ElMessage.error(errMsg)
  } finally {
    saving.value = false
  }
}

function handleDialogClosed() {
  formRef.value?.clearValidate()
}

function handleSizeChange(val) {
  pageSize.value = val
  loadData()
}

function handleCurrentChange(val) {
  pageNum.value = val
  loadData()
}

// 工具函数
function formatDate(date) {
  if (!date) return '-'
  const d = new Date(date)
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('zh-CN')
}

function getCareLevelText(level) {
  const map = { 1: '一级护理', 2: '二级护理', 3: '三级护理' }
  return map[level] || '-'
}

function getCareLevelType(level) {
  const map = { 1: 'success', 2: 'warning', 3: 'danger' }
  return map[level] || 'info'
}

function getStatusText(status) {
  const map = { 1: '在住', 2: '离院', 3: '临时外出' }
  return map[status] || '-'
}

function getStatusType(status) {
  const map = { 1: 'success', 2: 'info', 3: 'warning' }
  return map[status] || 'info'
}
</script>

<style scoped>
.elder-list {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.no-bed {
  color: #999;
  font-size: 12px;
}

.detail-view {
  padding: 10px;
}

.detail-view .el-row {
  margin-bottom: 15px;
  padding: 0 10px;
}

.detail-label {
  color: #666;
  font-weight: bold;
  text-align: right;
  padding-right: 10px;
}

.detail-value {
  color: #333;
}

.el-table .el-button {
  margin: 0 3px;
}

.el-table .el-button + .el-button {
  margin-left: 3px;
}
</style>