<template>
  <div class="evaluation-list">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" @submit.prevent="handleSearch">
        <el-form-item label="老人姓名">
          <el-input v-model="searchForm.elderName" placeholder="请输入老人姓名" clearable />
        </el-form-item>
        <el-form-item label="家属姓名">
          <el-input v-model="searchForm.familyName" placeholder="请输入家属姓名" clearable />
        </el-form-item>
        <el-form-item label="评分">
          <el-select v-model="searchForm.scoreLevel" placeholder="全部" clearable style="width: 100px">
            <el-option label="5星" :value="5" />
            <el-option label="4星" :value="4" />
            <el-option label="3星" :value="3" />
            <el-option label="2星" :value="2" />
            <el-option label="1星" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="回复状态">
          <el-select v-model="searchForm.replyStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="已回复" :value="1" />
            <el-option label="未回复" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="显示状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="显示" :value="1" />
            <el-option label="隐藏" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleExport">
            <template #icon><Download /></template>
            导出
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
        <el-table-column prop="elderName" label="老人姓名" width="100" />
        <el-table-column prop="familyName" label="家属姓名" width="100" />
        <el-table-column label="综合评分" width="100" align="center">
          <template #default="{ row }">
            <el-rate
              v-model="row.avgScore"
              disabled
              show-score
              text-color="#ff9900"
              score-template="{value}分"
            />
          </template>
        </el-table-column>
        <el-table-column label="各项评分" width="220">
          <template #default="{ row }">
            <div class="score-detail">
              <span>护理: {{ row.nursingScore }}星</span>
              <span>餐饮: {{ row.mealScore }}星</span>
              <span>环境: {{ row.environmentScore }}星</span>
              <span>活动: {{ row.activityScore }}星</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
        <el-table-column label="回复状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.replyContent ? 'success' : 'info'" size="small">
              {{ row.replyContent ? '已回复' : '未回复' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="评价时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="显示状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="() => handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button type="text" @click="handleView(row)">查看</el-button>
            <el-button
              v-if="!row.replyContent"
              type="text"
              style="color: #67c23a"
              @click="handleReply(row)"
            >回复</el-button>
            <el-button
              v-else
              type="text"
              @click="handleEditReply(row)"
            >修改回复</el-button>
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

    <!-- 查看详情弹窗 -->
    <el-dialog title="评价详情" v-model="viewDialogVisible" width="600px">
      <div class="detail-view">
        <el-row>
          <el-col :span="6" class="detail-label">老人姓名：</el-col>
          <el-col :span="18" class="detail-value">{{ currentRow.elderName }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">家属姓名：</el-col>
          <el-col :span="18" class="detail-value">{{ currentRow.familyName }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">综合评分：</el-col>
          <el-col :span="18" class="detail-value">
            <el-rate v-model="currentRow.avgScore" disabled />
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">各项评分：</el-col>
          <el-col :span="18" class="detail-value">
            <div>护理服务：{{ currentRow.nursingScore }}星</div>
            <div>餐饮质量：{{ currentRow.mealScore }}星</div>
            <div>环境卫生：{{ currentRow.environmentScore }}星</div>
            <div>文娱活动：{{ currentRow.activityScore }}星</div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">评价内容：</el-col>
          <el-col :span="18" class="detail-value">{{ currentRow.content }}</el-col>
        </el-row>
        <el-row v-if="currentRow.images">
          <el-col :span="6" class="detail-label">评价图片：</el-col>
          <el-col :span="18" class="detail-value">
            <el-button type="text" @click="viewImages(currentRow)">查看图片</el-button>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">是否匿名：</el-col>
          <el-col :span="18" class="detail-value">{{ currentRow.isAnonymous ? '是' : '否' }}</el-col>
        </el-row>
        <el-row>
          <el-col :span="6" class="detail-label">评价时间：</el-col>
          <el-col :span="18" class="detail-value">{{ formatDateTime(currentRow.createTime) }}</el-col>
        </el-row>
        <el-row v-if="currentRow.replyContent">
          <el-col :span="6" class="detail-label">机构回复：</el-col>
          <el-col :span="18" class="detail-value">
            <div class="reply-content">{{ currentRow.replyContent }}</div>
            <div class="reply-time">{{ formatDateTime(currentRow.replyTime) }}</div>
          </el-col>
        </el-row>
      </div>
      <template #footer v-if="!currentRow.replyContent">
        <el-button type="primary" @click="handleReply(currentRow)">回复评价</el-button>
      </template>
    </el-dialog>

    <!-- 回复弹窗 -->
    <el-dialog :title="replyTitle" v-model="replyDialogVisible" width="500px">
      <el-form :model="replyForm" :rules="replyRules" ref="replyFormRef">
        <el-form-item label="评价内容" prop="content">
          <div class="original-content">{{ currentRow.content }}</div>
        </el-form-item>
        <el-form-item label="机构回复" prop="replyContent">
          <el-input
            v-model="replyForm.replyContent"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleReplySubmit" :loading="replying">提交回复</el-button>
      </template>
    </el-dialog>

    <!-- 图片预览弹窗 -->
    <el-dialog title="图片预览" v-model="imageDialogVisible" width="800px">
      <el-carousel :interval="4000" type="card" height="400px">
        <el-carousel-item v-for="(img, index) in imageList" :key="index">
          <img :src="img" class="carousel-img" />
        </el-carousel-item>
      </el-carousel>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download } from '@element-plus/icons-vue'

defineOptions({
  name: 'EvaluationList'
})

// ========== 响应式状态 ==========
const searchForm = reactive({
  elderName: '',
  familyName: '',
  scoreLevel: '',
  replyStatus: '',
  status: ''
})

const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const viewDialogVisible = ref(false)
const currentRow = ref({})
const replyDialogVisible = ref(false)
const replyTitle = ref('回复评价')
const replyForm = reactive({ replyContent: '' })
const replyFormRef = ref(null)
const replyRules = {
  replyContent: [
    { required: true, message: '请输入回复内容', trigger: 'blur' },
    { max: 500, message: '最多500个字符', trigger: 'blur' }
  ]
}
const replying = ref(false)

const imageDialogVisible = ref(false)
const imageList = ref([])

// ========== API 模拟（请替换为真实接口）==========
const api = {
  getEvaluationList: (params) => {
    console.debug('获取评价列表:', params)
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData = [
          // 示例数据，实际使用时替换为真实接口数据
        ]
        const start = (params.pageNum - 1) * params.pageSize
        const end = params.pageNum * params.pageSize
        resolve({
          list: mockData.slice(start, end),
          total: mockData.length
        })
      }, 300)
    })
  },
  replyEvaluation: (id, content, adminId) => {
    console.debug('回复评价:', { id, content, adminId })
    return Promise.resolve()
  },
  updateEvaluationStatus: (id, status) => {
    console.debug('更新状态:', { id, status })
    return Promise.resolve()
  },
  deleteEvaluation: (id) => {
    console.debug('删除评价:', { id })
    return Promise.resolve()
  }
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
})

// ========== 方法 ==========
async function loadData() {
  loading.value = true
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }

    // 处理回复状态：0=未回复, 1=已回复
    if (searchForm.replyStatus !== '') {
      params.hasReply = searchForm.replyStatus === 1
    }

    const res = await api.getEvaluationList(params)
    tableData.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    ElMessage.error('加载失败')
    console.error(error)
    // 模拟演示数据
    tableData.value = [
      { id: 1, elderName: '张建国', familyName: '张明', avgScore: 4.8, nursingScore: 5, mealScore: 4, environmentScore: 5, activityScore: 5, content: '护工很细心...', images: '/images/eval1.jpg', isAnonymous: false, status: 1, createTime: '2024-03-15T10:30:00', replyContent: '感谢您的肯定！', replyTime: '2024-03-16T09:20:00' }
    ]
    total.value = 1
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
    elderName: '',
    familyName: '',
    scoreLevel: '',
    replyStatus: '',
    status: ''
  })
  handleSearch()
}

function handleExport() {
  ElMessage.info('导出功能开发中')
}

function handleView(row) {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

function handleReply(row) {
  currentRow.value = { ...row }
  replyTitle.value = row.replyContent ? '修改回复' : '回复评价'
  replyForm.replyContent = row.replyContent || ''
  replyDialogVisible.value = true
}

function handleEditReply(row) {
  handleReply(row)
}

async function handleReplySubmit() {
  const valid = await replyFormRef.value?.validate().catch(() => false)
  if (!valid) return

  replying.value = true
  try {
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
    await api.replyEvaluation(
      currentRow.value.id,
      replyForm.replyContent,
      adminInfo.id || 1
    )
    ElMessage.success('回复成功')
    replyDialogVisible.value = false
    viewDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error(error.message || '回复失败')
  } finally {
    replying.value = false
  }
}

async function handleStatusChange(row) {
  try {
    await api.updateEvaluationStatus(row.id, row.status)
    ElMessage.success(row.status === 1 ? '已显示' : '已隐藏')
  } catch (error) {
    ElMessage.error('操作失败')
    row.status = row.status === 1 ? 0 : 1
  }
}

function handleDelete(row) {
  ElMessageBox.confirm('确定要删除这条评价吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.deleteEvaluation(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

function viewImages(row) {
  if (row.images) {
    imageList.value = row.images.split(',').filter(Boolean)
    imageDialogVisible.value = true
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
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}
</script>

<style scoped>
.evaluation-list {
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

.score-detail {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

.score-detail span {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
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

.reply-content {
  background: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 5px;
}

.reply-time {
  font-size: 12px;
  color: #999;
  text-align: right;
}

.original-content {
  background: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 10px;
  color: #666;
}

.carousel-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.el-rate {
  display: inline-block;
}
</style>