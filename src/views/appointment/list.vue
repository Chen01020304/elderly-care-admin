<template>
  <div class="appointment-list">
    <!-- 状态标签页 -->
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane name="pending">
        <template #label>
          待审核
          <el-badge :value="pendingCount" class="tab-badge" />
        </template>
      </el-tab-pane>
      <el-tab-pane label="已通过" name="approved" />
      <el-tab-pane label="已拒绝" name="rejected" />
      <el-tab-pane label="已取消" name="cancelled" />
    </el-tabs>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" @keyup.enter="handleSearch">
        <el-form-item label="预约编号">
          <el-input v-model="searchForm.appointmentNo" placeholder="请输入编号" clearable />
        </el-form-item>
        <el-form-item label="老人姓名">
          <el-input v-model="searchForm.elderName" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="家属姓名">
          <el-input v-model="searchForm.familyName" placeholder="请输入家属姓名" clearable />
        </el-form-item>
        <el-form-item label="预约日期">
          <el-date-picker
            v-model="appointmentDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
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
        <el-table-column prop="appointmentNo" label="预约编号" width="150" />
        <el-table-column prop="elderName" label="老人姓名" width="100" />
        <el-table-column prop="familyName" label="家属姓名" width="100" />
        <el-table-column prop="familyPhone" label="家属电话" width="120" />
        <el-table-column prop="appointmentDate" label="预约日期" width="120">
          <template #default="scope">
            {{ formatDate(scope.row.appointmentDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="timeSlot" label="时间段" width="150" />
        <el-table-column prop="visitorCount" label="人数" width="70" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="150">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="220">
          <template #default="scope">
            <el-button type="text" @click="handleView(scope.row)">查看</el-button>
            <el-button 
              v-if="scope.row.status === 0" 
              type="text" 
              style="color: #67c23a" 
              @click="handleApprove(scope.row)"
            >通过</el-button>
            <el-button 
              v-if="scope.row.status === 0" 
              type="text" 
              style="color: #f56c6c" 
              @click="handleReject(scope.row)"
            >拒绝</el-button>
            <el-button 
              v-if="scope.row.status === 1" 
              type="text" 
              @click="handleCancel(scope.row)"
            >取消</el-button>
            <el-button type="text" style="color: #f56c6c" @click="handleDelete(scope.row)">删除</el-button>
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

    <!-- 查看详情弹窗 -->
    <el-dialog title="预约详情" v-model="viewDialogVisible" width="500px">
      <div class="detail-view">
        <el-row>
          <el-col :span="7" class="detail-label">预约编号：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.appointmentNo }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">老人姓名：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.elderName }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">家属姓名：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.familyName }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">家属电话：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.familyPhone }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">预约日期：</el-col>
          <el-col :span="17" class="detail-value">{{ formatDate(currentRow.appointmentDate) }} {{ currentRow.timeSlot }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">探视人数：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.visitorCount }} 人</el-col>
        </el-row>
        <el-row v-if="currentRow.remarks">
          <el-col :span="7" class="detail-label">备注：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.remarks }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">是否需要辅助：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.needsAssist ? '是' : '否' }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">当前状态：</el-col>
          <el-col :span="17" class="detail-value">
            <el-tag :type="getStatusType(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="7" class="detail-label">申请时间：</el-col>
          <el-col :span="17" class="detail-value">{{ formatDateTime(currentRow.createTime) }}</el-col>
        </el-row>
        <el-row v-if="currentRow.auditTime">
          <el-col :span="7" class="detail-label">审核时间：</el-col>
          <el-col :span="17" class="detail-value">{{ formatDateTime(currentRow.auditTime) }}</el-col>
        </el-row>
        <el-row v-if="currentRow.auditRemark">
          <el-col :span="7" class="detail-label">审核备注：</el-col>
          <el-col :span="17" class="detail-value">{{ currentRow.auditRemark }}</el-col>
        </el-row>
      </div>
      <template #footer v-if="currentRow.status === 0">
        <el-button @click="viewDialogVisible = false">取消</el-button>
        <el-button type="success" @click="handleApprove(currentRow)" :loading="approving">通过</el-button>
        <el-button type="danger" @click="handleReject(currentRow)" :loading="rejecting">拒绝</el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog :title="auditTitle" v-model="auditDialogVisible" width="400px">
      <el-form :model="auditForm" ref="auditFormRef">
        <el-form-item label="审核备注" prop="remark">
          <el-input 
            v-model="auditForm.remark" 
            type="textarea" 
            :rows="3" 
            :placeholder="auditType === 'approve' ? '选填，可输入备注信息' : '请输入拒绝原因'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button 
          :type="auditType === 'approve' ? 'success' : 'danger'" 
          @click="handleAuditConfirm" 
          :loading="auditLoading"
        >确定</el-button>
      </template>
    </el-dialog>

    <!-- 日历视图 -->
    <el-drawer
      title="预约日历"
      v-model="calendarVisible"
      direction="rtl"
      size="50%"
    >
      <div class="calendar-view">
        <el-calendar v-model="calendarDate">
          <template #dateCell="{ data }">
            <div class="calendar-cell">
              <span class="calendar-day">{{ data.day.split('-')[2] }}</span>
              <div class="calendar-events">
                <div 
                  v-for="item in getAppointmentsByDate(data.day)" 
                  :key="item.id"
                  class="calendar-event"
                  :class="'status-' + item.status"
                  @click="handleCalendarEventClick(item)"
                >
                  {{ item.familyName }} - {{ item.timeSlot }}
                </div>
              </div>
            </div>
          </template>
        </el-calendar>
      </div>
    </el-drawer>

    <!-- 浮动按钮 -->
    <el-button
      type="primary"
      circle
      class="float-btn"
      @click="calendarVisible = true"
      title="日历视图"
    >
      <el-icon><View /></el-icon>
    </el-button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View } from '@element-plus/icons-vue'

defineOptions({
  name: 'AppointmentList'
})

// API 导入
import { 
  getAppointmentList, 
  getAppointmentByStatus,
  getPendingAppointments,
  auditAppointment,
  deleteAppointment
} from '@/api/appointment'

// 响应式数据
const activeTab = ref('all')
const pendingCount = ref(0)

const searchForm = ref({
  appointmentNo: '',
  elderName: '',
  familyName: ''
})
const appointmentDate = ref('')

const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const viewDialogVisible = ref(false)
const currentRow = ref({})

const auditDialogVisible = ref(false)
const auditTitle = ref('')
const auditType = ref('')
const auditForm = ref({ remark: '' })
const auditLoading = ref(false)
const approving = ref(false)
const rejecting = ref(false)

const calendarVisible = ref(false)
const calendarDate = ref(new Date())
const allAppointments = ref([])

const auditFormRef = ref(null)

// 生命周期
onMounted(() => {
  loadData()
  loadPendingCount()
  loadAllAppointments()
})

// ==================== 方法 ====================

const loadData = async () => {
  loading.value = true
  try {
    let res
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value
    }
    
    // 添加搜索条件
    if (searchForm.value.appointmentNo) params.appointmentNo = searchForm.value.appointmentNo
    if (searchForm.value.elderName) params.elderName = searchForm.value.elderName
    if (searchForm.value.familyName) params.familyName = searchForm.value.familyName
    if (appointmentDate.value) params.appointmentDate = appointmentDate.value
    
    if (activeTab.value === 'all') {
      res = await getAppointmentList(params)
    } else {
      const statusMap = {
        'pending': 0,
        'approved': 1,
        'rejected': 2,
        'cancelled': 3
      }
      res = await getAppointmentByStatus(statusMap[activeTab.value], params)
    }
    
    tableData.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('加载数据失败', error)
    ElMessage.error('加载失败')
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const loadPendingCount = async () => {
  try {
    const res = await getPendingAppointments()
    pendingCount.value = res.length || 0
  } catch (error) {
    console.error('加载待审核数量失败', error)
    pendingCount.value = 0
  }
}

const loadAllAppointments = async () => {
  try {
    const res = await getAppointmentList({ pageSize: 1000 })
    allAppointments.value = res.list || []
  } catch (error) {
    console.error('加载日历数据失败', error)
    allAppointments.value = []
  }
}

const handleTabClick = () => {
  pageNum.value = 1
  loadData()
}

const handleSearch = () => {
  pageNum.value = 1
  loadData()
}

const resetSearch = () => {
  searchForm.value = {
    appointmentNo: '',
    elderName: '',
    familyName: ''
  }
  appointmentDate.value = ''
  handleSearch()
}

const handleView = (row) => {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

const handleApprove = (row) => {
  currentRow.value = { ...row }
  auditType.value = 'approve'
  auditTitle.value = '通过预约'
  auditForm.value.remark = ''
  auditDialogVisible.value = true
}

const handleReject = (row) => {
  currentRow.value = { ...row }
  auditType.value = 'reject'
  auditTitle.value = '拒绝预约'
  auditForm.value.remark = ''
  auditDialogVisible.value = true
}

const handleAuditConfirm = async () => {
  if (auditType.value === 'reject' && !auditForm.value.remark) {
    ElMessage.warning('请输入拒绝原因')
    return
  }

  auditLoading.value = true
  try {
    const status = auditType.value === 'approve' ? 1 : 2
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
    
    await auditAppointment(
      currentRow.value.id,
      status,
      auditForm.value.remark,
      adminInfo.id || 1
    )
    
    ElMessage.success(auditType.value === 'approve' ? '已通过' : '已拒绝')
    auditDialogVisible.value = false
    viewDialogVisible.value = false
    loadData()
    loadPendingCount()
  } catch (error) {
    console.error('审核失败:', error)
    ElMessage.error(error.message || '操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消这个预约吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
      await auditAppointment(row.id, 3, '管理员取消', adminInfo.id || 1)
      ElMessage.success('已取消')
      loadData()
      loadPendingCount()
    } catch (error) {
      console.error('取消失败:', error)
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除这条预约记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteAppointment(row.id)
      ElMessage.success('删除成功')
      loadData()
      loadPendingCount()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

const handleCalendarEventClick = (item) => {
  calendarVisible.value = false
  setTimeout(() => {
    handleView(item)
  }, 100)
}

const getAppointmentsByDate = (date) => {
  return allAppointments.value.filter(item => item.appointmentDate === date)
}

const handleSizeChange = (val) => {
  pageSize.value = val
  loadData()
}

const handleCurrentChange = (val) => {
  pageNum.value = val
  loadData()
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusText = (status) => {
  const map = { 0: '待审核', 1: '已通过', 2: '已拒绝', 3: '已取消' }
  return map[status] || '-'
}

const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'danger', 3: 'info' }
  return map[status] || ''
}
</script>

<style scoped>
.appointment-list {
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

.tab-badge {
  margin-left: 5px;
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

.float-btn {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 100;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
}

.calendar-view {
  padding: 20px;
}

.calendar-cell {
  height: 80px;
  overflow-y: auto;
  padding: 2px;
}

.calendar-day {
  display: block;
  font-weight: bold;
  margin-bottom: 2px;
}

.calendar-events {
  font-size: 11px;
}

.calendar-event {
  background: #ecf5ff;
  color: #409eff;
  padding: 2px 4px;
  margin-bottom: 2px;
  border-radius: 2px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.calendar-event.status-0 { background: #fdf6ec; color: #e6a23c; }
.calendar-event.status-1 { background: #f0f9eb; color: #67c23a; }
.calendar-event.status-2 { background: #fef0f0; color: #f56c6c; }
.calendar-event.status-3 { background: #f4f4f5; color: #909399; }

.calendar-event:hover {
  opacity: 0.8;
}

:deep(.el-calendar-table .el-calendar-day) {
  height: 100px;
  padding: 4px;
}

:deep(.el-calendar-table td) {
  vertical-align: top;
}
</style>