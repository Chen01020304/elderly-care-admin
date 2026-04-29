<template>
  <div class="moveout-application">
    <el-card class="header-card">
      <div class="header-info">
        <h2>退住申请管理</h2>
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
        <el-form-item label="申请状态">
          <el-select v-model="searchForm.status" clearable placeholder="全部" @change="loadData">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
            <el-option label="已取消" :value="3" />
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
        <el-table-column prop="applicationNo" label="申请编号" width="180" />
        <el-table-column prop="elderName" label="老人" width="120" />
        <el-table-column prop="expectedMoveOutDate" label="预计退住日期" width="120" />
        <el-table-column prop="reasonType" label="原因类型" width="120" />
        <el-table-column prop="reason" label="退住原因" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="160" />
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <template v-if="row.status === 0">
              <el-button type="success" link @click="handleApprove(row)">通过</el-button>
              <el-button type="danger" link @click="handleReject(row)">拒绝</el-button>
            </template>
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

    <!-- 详情弹窗 -->
    <el-dialog title="退住申请详情" v-model="viewDialogVisible" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="申请编号">{{ currentRow.applicationNo }}</el-descriptions-item>
        <el-descriptions-item label="老人">{{ currentRow.elderName }}</el-descriptions-item>
        <el-descriptions-item label="预计退住日期">{{ currentRow.expectedMoveOutDate }}</el-descriptions-item>
        <el-descriptions-item label="原因类型">{{ currentRow.reasonType }}</el-descriptions-item>
        <el-descriptions-item label="退住原因">{{ currentRow.reason }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ formatDateTime(currentRow.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentRow.auditRemark" label="审核备注">{{ currentRow.auditRemark }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRow.actualMoveOutDate" label="实际退住日期">{{ currentRow.actualMoveOutDate }}</el-descriptions-item>
        <el-descriptions-item v-if="currentRow.refundAmount" label="退款金额">{{ currentRow.refundAmount }}元</el-descriptions-item>
      </el-descriptions>
      <template #footer v-if="currentRow.status === 0">
        <el-button type="success" @click="handleApprove(currentRow)">审核通过</el-button>
        <el-button type="danger" @click="handleReject(currentRow)">审核拒绝</el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog title="审核" v-model="auditDialogVisible" width="400px">
      <el-form>
        <el-form-item label="审核备注">
          <el-input v-model="auditRemark" type="textarea" :rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAudit" :loading="auditing">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/plugins/axios'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const elderOptions = ref([])

const searchForm = ref({ elderId: '', status: '' })
const viewDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const currentRow = ref({})
const auditRemark = ref('')
const auditing = ref(false)
const auditAction = ref('') // approve or reject

const getStatusText = (status) => {
  const map = { 0: '待审核', 1: '已通过', 2: '已拒绝', 3: '已取消' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'danger', 3: 'info' }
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

const loadData = async () => {
  loading.value = true
  try {
    let url = '/move-out-application/list'
    let params = {}
    if (searchForm.value.elderId) {
      url = `/move-out-application/elder/${searchForm.value.elderId}`
    } else if (searchForm.value.status !== '') {
      url = `/move-out-application/status/${searchForm.value.status}`
    }
    const res = await request.get(url)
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

const handleView = (row) => {
  currentRow.value = row
  viewDialogVisible.value = true
}

const handleApprove = (row) => {
  currentRow.value = row
  auditAction.value = 'approve'
  auditRemark.value = ''
  auditDialogVisible.value = true
}

const handleReject = (row) => {
  currentRow.value = row
  auditAction.value = 'reject'
  auditRemark.value = ''
  auditDialogVisible.value = true
}

const confirmAudit = async () => {
  auditing.value = true
  try {
    const status = auditAction.value === 'approve' ? 1 : 2
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
    const res = await request.post('/move-out-application/audit', null, {
      params: {
        id: currentRow.value.id,
        status: status,
        auditorId: adminInfo.id,
        remark: auditRemark.value
      }
    })
    if (res.data.code === 200) {
      ElMessage.success(auditAction.value === 'approve' ? '已通过' : '已拒绝')
      auditDialogVisible.value = false
      viewDialogVisible.value = false
      loadData()
    } else {
      ElMessage.error(res.data.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    auditing.value = false
  }
}

const handleDelete = async (row) => {
  ElMessageBox.confirm('确定删除该申请吗？', '提示', { type: 'warning' }).then(async () => {
    const res = await request.delete(`/move-out-application/delete/${row.id}`)
    if (res.data.code === 200) {
      ElMessage.success('删除成功')
      loadData()
    }
  }).catch(() => {})
}

const formatDateTime = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadElderOptions()
  loadData()
})
</script>

<style scoped>
.moveout-application {
  padding: 20px;
}
.header-card {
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