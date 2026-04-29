<template>
  <div class="contract-manage">
    <el-card class="header-card">
      <div class="header-info">
        <h2>入住签约管理</h2>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新建合同
        </el-button>
      </div>
    </el-card>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="老人">
          <el-select v-model="searchForm.elderId" filterable clearable placeholder="请选择老人" @change="loadData">
            <el-option v-for="elder in elderOptions" :key="elder.id" :label="elder.name" :value="elder.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同状态">
          <el-select v-model="searchForm.status" clearable placeholder="全部" @change="loadData">
            <el-option label="生效中" :value="1" />
            <el-option label="已到期" :value="2" />
            <el-option label="已终止" :value="3" />
            <el-option label="试住中" :value="4" />
          </el-select>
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
        <el-table-column prop="contractNo" label="合同编号" width="180" />
        <el-table-column prop="elderName" label="老人" width="120" />
        <el-table-column prop="bedNo" label="床号" width="100" />
        <el-table-column label="合同类型" width="100">
          <template #default="{ row }">{{ ['入住协议', '试住协议', '续约协议'][row.contractType - 1] }}</template>
        </el-table-column>
        <el-table-column label="护理等级" width="100">
          <template #default="{ row }">{{ ['一级', '二级', '三级'][row.careLevel - 1] }}</template>
        </el-table-column>
        <el-table-column prop="monthlyFee" label="月费用(元)" width="100" />
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="warning" link @click="handleTerminate(row)" v-if="row.status === 1">终止</el-button>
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

    <!-- 新建/编辑弹窗 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="选择老人" prop="elderId">
          <el-select v-model="form.elderId" filterable placeholder="请选择老人" style="width: 100%">
            <el-option v-for="elder in elderOptions" :key="elder.id" :label="elder.name" :value="elder.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="选择床位" prop="bedId">
          <el-select v-model="form.bedId" filterable placeholder="请选择床位" style="width: 100%">
            <el-option v-for="bed in bedOptions" :key="bed.id" :label="`${bed.bedNo} (${bed.building}${bed.floor}层)`" :value="bed.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同类型" prop="contractType">
          <el-radio-group v-model="form.contractType">
            <el-radio :value="1">入住协议</el-radio>
            <el-radio :value="2">试住协议</el-radio>
            <el-radio :value="3">续约协议</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="护理等级" prop="careLevel">
          <el-radio-group v-model="form.careLevel">
            <el-radio :value="1">一级护理</el-radio>
            <el-radio :value="2">二级护理</el-radio>
            <el-radio :value="3">三级护理</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="月费用" prop="monthlyFee">
              <el-input-number v-model="form.monthlyFee" :min="0" :step="500" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="押金" prop="deposit">
              <el-input-number v-model="form.deposit" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker v-model="form.startDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker v-model="form.endDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="签约人" prop="signerName">
          <el-input v-model="form.signerName" placeholder="请输入签约人姓名" />
        </el-form-item>
        <el-form-item label="签约人关系" prop="signerRelation">
          <el-input v-model="form.signerRelation" placeholder="如：儿子/女儿" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog title="合同详情" v-model="viewDialogVisible" width="550px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="合同编号">{{ currentRow.contractNo }}</el-descriptions-item>
        <el-descriptions-item label="老人">{{ currentRow.elderName }}</el-descriptions-item>
        <el-descriptions-item label="床号">{{ currentRow.bedNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同类型">{{ ['入住协议', '试住协议', '续约协议'][currentRow.contractType - 1] }}</el-descriptions-item>
        <el-descriptions-item label="护理等级">{{ ['一级', '二级', '三级'][currentRow.careLevel - 1] }}</el-descriptions-item>
        <el-descriptions-item label="月费用">{{ currentRow.monthlyFee }}元</el-descriptions-item>
        <el-descriptions-item label="押金">{{ currentRow.deposit || 0 }}元</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ currentRow.startDate }} 至 {{ currentRow.endDate }}</el-descriptions-item>
        <el-descriptions-item label="签约人">{{ currentRow.signerName }}({{ currentRow.signerRelation }})</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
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
const elderOptions = ref([])
const bedOptions = ref([])

const searchForm = ref({ elderId: '', status: '' })
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新建合同')
const saving = ref(false)
const editId = ref(null)
const currentRow = ref({})

const form = ref({
  elderId: '',
  bedId: '',
  contractType: 1,
  careLevel: 1,
  monthlyFee: 3000,
  deposit: 5000,
  startDate: '',
  endDate: '',
  signerName: '',
  signerRelation: ''
})

const rules = {
  elderId: [{ required: true, message: '请选择老人' }],
  contractType: [{ required: true, message: '请选择合同类型' }],
  startDate: [{ required: true, message: '请选择开始日期' }],
  endDate: [{ required: true, message: '请选择结束日期' }]
}

const getStatusText = (status) => {
  const map = { 1: '生效中', 2: '已到期', 3: '已终止', 4: '试住中' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 1: 'success', 2: 'info', 3: 'danger', 4: 'warning' }
  return map[status] || 'info'
}

const loadElderOptions = async () => {
  try {
    const res = await request.get('/elder/list')
    if (res.data.code === 200) {
      elderOptions.value = res.data.data || []
    }
  } catch (error) {
    console.error('加载老人列表失败', error)
  }
}

const loadBedOptions = async () => {
  try {
    const res = await request.get('/bed/available')
    if (res.data.code === 200) {
      bedOptions.value = res.data.data || []
    }
  } catch (error) {
    console.error('加载床位列表失败', error)
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {}
    if (searchForm.value.elderId) params.elderId = searchForm.value.elderId
    if (searchForm.value.status !== '') params.status = searchForm.value.status
    const res = await request.post('/admission-contract/list', params)
    if (res.data.code === 200) {
      const allData = res.data.data || []
      total.value = allData.length
      const start = (pageNum.value - 1) * pageSize.value
      tableData.value = allData.slice(start, start + pageSize.value)
    }
  } catch (error) {
    console.error('加载失败', error)
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value = { elderId: '', status: '' }
  loadData()
}

const handleAdd = () => {
  dialogTitle.value = '新建合同'
  editId.value = null
  form.value = {
    elderId: '',
    bedId: '',
    contractType: 1,
    careLevel: 1,
    monthlyFee: 3000,
    deposit: 5000,
    startDate: '',
    endDate: '',
    signerName: '',
    signerRelation: ''
  }
  dialogVisible.value = true
}

const handleView = (row) => {
  currentRow.value = row
  viewDialogVisible.value = true
}

const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  saving.value = true
  try {
    const res = await request.post('/admission-contract/create', form.value)
    if (res.data.code === 200) {
      ElMessage.success('创建成功')
      dialogVisible.value = false
      loadData()
    } else {
      ElMessage.error(res.data.message || '创建失败')
    }
  } catch (error) {
    ElMessage.error('创建失败')
  } finally {
    saving.value = false
  }
}

const handleTerminate = async (row) => {
  ElMessageBox.prompt('请输入终止原因', '终止合同', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '请输入终止原因'
  }).then(async ({ value }) => {
    const res = await request.post(`/admission-contract/terminate/${row.id}`, null, {
      params: { reason: value }
    })
    if (res.data.code === 200) {
      ElMessage.success('已终止')
      loadData()
    }
  }).catch(() => {})
}

const handleDelete = async (row) => {
  ElMessageBox.confirm('确定删除该合同吗？', '提示', { type: 'warning' }).then(async () => {
    const res = await request.delete(`/admission-contract/delete/${row.id}`)
    if (res.data.code === 200) {
      ElMessage.success('删除成功')
      loadData()
    }
  }).catch(() => {})
}

const formRef = ref(null)

onMounted(() => {
  loadElderOptions()
  loadBedOptions()
  loadData()
})
</script>

<style scoped>
.contract-manage {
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
.search-card, .table-card {
  margin-bottom: 20px;
}
.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>