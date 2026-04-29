<template>
  <div class="family-list">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" @submit.prevent="handleSearch">
        <el-form-item label="家属姓名">
          <el-input v-model="searchForm.name" placeholder="请输入家属姓名" clearable />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="searchForm.phone" placeholder="请输入联系电话" clearable />
        </el-form-item>
        <el-form-item label="老人姓名">
          <el-select 
            v-model="searchForm.elderId" 
            filterable 
            clearable 
            placeholder="请选择老人"
            style="width: 150px"
          >
            <el-option
              v-for="item in elderOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关系">
          <el-select v-model="searchForm.relation" placeholder="全部" clearable style="width: 100px">
            <el-option label="儿子" value="儿子" />
            <el-option label="女儿" value="女儿" />
            <el-option label="配偶" value="配偶" />
            <el-option label="父亲" value="父亲" />
            <el-option label="母亲" value="母亲" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 100px">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleAdd">
            <template #icon><Plus /></template>
            新增家属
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
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="name" label="家属姓名" width="120" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="relation" label="与老人关系" width="120" />
        <el-table-column prop="elderName" label="关联老人" width="120" />
        <el-table-column prop="isPrimary" label="主联系人" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isPrimary === 1 ? 'success' : 'info'" size="small">
              {{ row.isPrimary === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="() => handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.lastLoginTime) || '从未登录' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button
              v-if="row.isPrimary !== 1"
              type="success"
              link
              @click="handleSetPrimary(row)"
            >设为主联系人</el-button>
            <el-button type="warning" link @click="handleResetPwd(row)">重置密码</el-button>
            <el-button
              v-if="row.status === 1"
              type="danger"
              link
              @click="handleDisable(row)"
            >禁用</el-button>
            <el-button
              v-else
              type="success"
              link
              @click="handleEnable(row)"
            >启用</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="500px"
      @closed="handleDialogClosed"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="关联老人" prop="elderId">
          <el-select
            v-model="form.elderId"
            filterable
            placeholder="请选择老人"
            style="width: 100%"
            :disabled="!!editId"
          >
            <el-option
              v-for="item in elderOptions"
              :key="item.id"
              :label="`${item.name} (${item.code})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="家属姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入家属姓名" />
        </el-form-item>

        <el-form-item label="关系" prop="relation">
          <el-select v-model="form.relation" placeholder="请选择关系" style="width: 100%">
            <el-option label="儿子" value="儿子" />
            <el-option label="女儿" value="女儿" />
            <el-option label="配偶" value="配偶" />
            <el-option label="父亲" value="父亲" />
            <el-option label="母亲" value="母亲" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>

        <el-form-item label="登录密码" prop="password" v-if="!editId">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入登录密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="是否主联系人" prop="isPrimary">
          <el-radio-group v-model="form.isPrimary">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
          <div class="form-tip">主联系人会收到重要通知</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog title="家属详情" v-model="viewDialogVisible" width="500px">
      <div class="detail-view">
        <el-row>
          <el-col :span="7" class="detail-label">家属姓名：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.name }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">联系电话：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.phone }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">关联老人：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.elderName }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">关系：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.relation }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">主联系人：</el-col>
          <el-col :span="17" class="detail-value">
            <el-tag :type="currentRow.isPrimary === 1 ? 'success' : 'info'" size="small">
              {{ currentRow.isPrimary === 1 ? '是' : '否' }}
            </el-tag>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">状态：</el-col>
          <el-col :span="17" class="detail-value">
            <el-tag :type="currentRow.status === 1 ? 'success' : 'danger'">
              {{ currentRow.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">最后登录：</el-col>
          <el-col :span="17" class="detail-value">{{ formatDateTime(currentRow.lastLoginTime) || '从未登录' }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">创建时间：</el-col>
          <el-col :span="17" class="detail-value">{{ formatDateTime(currentRow.createTime) }}</el-col>
        </el-row>
      </div>
    </el-dialog>

    <!-- 重置密码弹窗 -->
    <el-dialog title="重置密码" v-model="passwordDialogVisible" width="400px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef">
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitResetPwd" :loading="resetting">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import request from '@/plugins/axios'

defineOptions({
  name: 'FamilyList'
})

// ========== 响应式状态 ==========
const searchForm = reactive({
  name: '',
  phone: '',
  elderId: '',      // 改为 elderId
  relation: '',
  status: ''
})

const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const elderOptions = ref([])

const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const passwordDialogVisible = ref(false)
const dialogTitle = ref('新增家属')
const saving = ref(false)
const resetting = ref(false)
const editId = ref(null)
const currentRow = ref({})

const form = reactive({
  elderId: '',
  name: '',
  relation: '',
  phone: '',
  password: '',
  isPrimary: 0
})

const passwordForm = reactive({
  newPassword: '',
  confirmPassword: ''
})

const formRef = ref(null)
const passwordFormRef = ref(null)

// 表单验证规则
const rules = {
  elderId: [{ required: true, message: '请选择关联老人', trigger: 'change' }],
  name: [
    { required: true, message: '请输入家属姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在2-20个字符', trigger: 'blur' }
  ],
  relation: [{ required: true, message: '请选择关系', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ]
}

const passwordRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// ========== 真实 API 调用 ==========

/**
 * 获取家属列表（使用条件查询接口）
 */
async function getFamilyList(params) {
  return request({
    url: '/family/search',
    method: 'post',
    data: params
  })
}

/**
 * 获取老人列表
 */
async function getElderList(params) {
  return request({
    url: '/elder/list',
    method: 'get',
    params
  })
}

/**
 * 新增家属
 */
async function addFamily(data) {
  return request({
    url: '/family/add',
    method: 'post',
    data
  })
}

/**
 * 更新家属
 */
async function updateFamily(data) {
  return request({
    url: '/family/update',
    method: 'put',
    data
  })
}

/**
 * 删除家属
 */
async function deleteFamily(id) {
  return request({
    url: `/family/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 设置主联系人
 */
async function setPrimaryFamily(familyId, elderId) {
  return request({
    url: '/family/setPrimary',
    method: 'post',
    params: { familyId, elderId }
  })
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
  loadElderOptions()
})

// ========== 方法 ==========
async function loadData() {
  loading.value = true
  try {
    // 构建查询参数
    const queryData = {}
    if (searchForm.name) queryData.name = searchForm.name
    if (searchForm.phone) queryData.phone = searchForm.phone
    if (searchForm.elderId) queryData.elderId = parseInt(searchForm.elderId)
    if (searchForm.relation) queryData.relation = searchForm.relation
    if (searchForm.status !== '') queryData.status = searchForm.status

    console.log('请求参数:', queryData)
    
    const res = await getFamilyList(queryData)
    console.log('家属列表响应:', res)
    
    // 解析数据
    let allData = []
    if (res && res.code === 200) {
      allData = res.data || []
    } else if (res && Array.isArray(res)) {
      allData = res
    } else if (res && res.data && Array.isArray(res.data)) {
      allData = res.data
    }
    
    total.value = allData.length
    const start = (pageNum.value - 1) * pageSize.value
    const end = start + pageSize.value
    tableData.value = allData.slice(start, end)
    
    console.log(`加载完成: 总数=${total.value}, 显示=${tableData.value.length}条`)
  } catch (error) {
    console.error('加载失败', error)
    ElMessage.error('加载失败')
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

async function loadElderOptions() {
  try {
    const res = await getElderList({ pageSize: 1000 })
    console.log('老人列表响应:', res)
    
    let list = []
    if (res && res.code === 200) {
      list = res.data || []
    } else if (res && Array.isArray(res)) {
      list = res
    } else if (res && res.data && Array.isArray(res.data)) {
      list = res.data
    }
    
    elderOptions.value = list
    console.log('老人列表加载完成:', elderOptions.value.length, '条')
  } catch (error) {
    console.error('加载老人列表失败', error)
  }
}

function handleSearch() {
  pageNum.value = 1
  loadData()
}

function resetSearch() {
  Object.assign(searchForm, {
    name: '',
    phone: '',
    elderId: '',
    relation: '',
    status: ''
  })
  handleSearch()
}

function handleAdd() {
  dialogTitle.value = '新增家属'
  editId.value = null
  Object.assign(form, {
    elderId: '',
    name: '',
    relation: '',
    phone: '',
    password: '',
    isPrimary: 0
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑家属'
  editId.value = row.id
  Object.assign(form, {
    elderId: row.elderId,
    name: row.name,
    relation: row.relation,
    phone: row.phone,
    password: '',
    isPrimary: row.isPrimary
  })
  dialogVisible.value = true
}

function handleView(row) {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

async function handleSetPrimary(row) {
  ElMessageBox.confirm(`确定将【${row.name}】设为主联系人吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await setPrimaryFamily(row.id, row.elderId)
      if (res && res.code === 200) {
        ElMessage.success('设置成功')
        loadData()
      } else {
        ElMessage.error(res?.message || '设置失败')
      }
    } catch (error) {
      console.error('设置失败', error)
      ElMessage.error('设置失败')
    }
  }).catch(() => {})
}

function handleDisable(row) {
  ElMessageBox.confirm(`确定禁用家属【${row.name}】吗？禁用后将无法登录`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await updateFamily({ id: row.id, status: 0 })
      if (res && res.code === 200) {
        ElMessage.success('已禁用')
        row.status = 0
      } else {
        ElMessage.error(res?.message || '操作失败')
      }
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

function handleEnable(row) {
  ElMessageBox.confirm(`确定启用家属【${row.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await updateFamily({ id: row.id, status: 1 })
      if (res && res.code === 200) {
        ElMessage.success('已启用')
        row.status = 1
      } else {
        ElMessage.error(res?.message || '操作失败')
      }
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定删除家属【${row.name}】吗？删除后不可恢复`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await deleteFamily(row.id)
      if (res && res.code === 200) {
        ElMessage.success('删除成功')
        loadData()
      } else {
        ElMessage.error(res?.message || '删除失败')
      }
    } catch (error) {
      console.error('删除失败', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

async function handleSave() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    if (editId.value) {
      const updateData = {
        id: editId.value,
        elderId: form.elderId,
        name: form.name,
        relation: form.relation,
        phone: form.phone,
        isPrimary: form.isPrimary
      }
      if (form.password) {
        updateData.password = form.password
      }
      const res = await updateFamily(updateData)
      if (res && res.code === 200) {
        ElMessage.success('修改成功')
      } else {
        throw new Error(res?.message || '修改失败')
      }
    } else {
      if (!form.password) {
        ElMessage.warning('请设置登录密码')
        return
      }
      const res = await addFamily(form)
      if (res && res.code === 200) {
        ElMessage.success('新增成功')
      } else {
        throw new Error(res?.message || '新增失败')
      }
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('保存失败', error)
    ElMessage.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

function handleDialogClosed() {
  formRef.value?.clearValidate()
}

async function handleStatusChange(row) {
  try {
    const res = await updateFamily({ id: row.id, status: row.status })
    if (res && res.code !== 200) {
      throw new Error(res?.message || '操作失败')
    }
    ElMessage.success(row.status === 1 ? '已启用' : '已禁用')
  } catch (error) {
    console.error('状态变更失败', error)
    ElMessage.error('操作失败')
    row.status = row.status === 1 ? 0 : 1
  }
}

function handleResetPwd(row) {
  currentRow.value = { ...row }
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

async function handleSubmitResetPwd() {
  const valid = await passwordFormRef.value?.validate().catch(() => false)
  if (!valid) return

  resetting.value = true
  try {
    const res = await updateFamily({
      id: currentRow.value.id,
      password: passwordForm.newPassword
    })
    if (res && res.code === 200) {
      ElMessage.success('密码重置成功')
      passwordDialogVisible.value = false
    } else {
      ElMessage.error(res?.message || '重置失败')
    }
  } catch (error) {
    console.error('重置失败', error)
    ElMessage.error('重置失败')
  } finally {
    resetting.value = false
  }
}

function handleSizeChange(val) {
  pageSize.value = val
  loadData()
}

function handleCurrentChange(val) {
  pageNum.value = val
  loadData()
}

function formatDateTime(date) {
  if (!date) return null
  return new Date(date).toLocaleString('zh-CN')
}
</script>

<style scoped>
.family-list {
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

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}
</style>