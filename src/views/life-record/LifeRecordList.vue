<template>
  <div class="life-record-list">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" @keyup.enter="handleSearch">
        <el-form-item label="老人姓名">
          <el-select 
            v-model="searchForm.elderId" 
            filterable 
            clearable 
            placeholder="请选择老人"
            style="width: 180px"
          >
            <el-option
              v-for="item in elderOptions"
              :key="item.id"
              :label="`${item.name} (${item.code || item.id})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="记录类型">
          <el-select v-model="searchForm.recordType" placeholder="全部" clearable style="width: 120px">
            <el-option label="饮食" :value="1" />
            <el-option label="康复" :value="2" />
            <el-option label="娱乐" :value="3" />
            <el-option label="健康测量" :value="4" />
            <el-option label="其他" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            发布记录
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
        <el-table-column prop="elderName" label="老人姓名" width="120" />
        <el-table-column prop="recordType" label="类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getTypeTag(scope.row.recordType)" size="small">
              {{ getTypeText(scope.row.recordType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" width="150" show-overflow-tooltip />
        <el-table-column prop="content" label="内容" show-overflow-tooltip />
        <el-table-column prop="images" label="图片" width="100" align="center">
          <template #default="scope">
            <el-button 
              v-if="scope.row.images && scope.row.images.length > 0"
              type="primary" 
              link
              @click="viewImages(scope.row)"
            >查看图片({{ scope.row.images.split(',').length }})</el-button>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="publisherName" label="发布人" width="100" />
        <el-table-column prop="recordTime" label="发生时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.recordTime) }}
          </template>
        </el-table-column>
        <!-- <el-table-column prop="likeCount" label="点赞" width="70" align="center" /> -->
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button type="primary" link @click="handleView(scope.row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <!-- 发布/编辑弹窗 -->
    <el-dialog 
      :title="dialogTitle" 
      v-model="dialogVisible" 
      width="650px"
      @closed="handleDialogClosed"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="选择老人" prop="elderId">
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
              :label="`${item.name} (${item.code || item.id})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="记录类型" prop="recordType">
          <el-radio-group v-model="form.recordType">
            <el-radio :value="1">饮食</el-radio>
            <el-radio :value="2">康复</el-radio>
            <el-radio :value="3">娱乐</el-radio>
            <el-radio :value="4">健康测量</el-radio>
            <el-radio :value="5">其他</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" maxlength="100" show-word-limit />
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input 
            v-model="form.content" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入详细内容"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="发生时间" prop="recordTime">
          <el-date-picker
            v-model="form.recordTime"
            type="datetime"
            placeholder="选择发生时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="上传图片">
          <el-upload
            :auto-upload="false"
            list-type="picture-card"
            :file-list="fileList"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :multiple="true"
            :limit="9"
            :on-exceed="() => ElMessage.warning('最多上传9张图片')"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">支持 jpg、png 格式，最多上传9张图片</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog title="记录详情" v-model="viewDialogVisible" width="550px">
      <div class="detail-view">
        <div class="detail-item">
          <span class="detail-label">老人：</span>
          <span class="detail-value">{{ currentRow.elderName }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">类型：</span>
          <span class="detail-value">{{ getTypeText(currentRow.recordType) }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">标题：</span>
          <span class="detail-value">{{ currentRow.title || '-' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">内容：</span>
          <span class="detail-value">{{ currentRow.content || '-' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发生时间：</span>
          <span class="detail-value">{{ formatDateTime(currentRow.recordTime) }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发布人：</span>
          <span class="detail-value">{{ currentRow.publisherName || '-' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">发布时间：</span>
          <span class="detail-value">{{ formatDateTime(currentRow.publishTime) }}</span>
        </div>
        <div class="detail-item" v-if="currentRow.images">
          <span class="detail-label">图片：</span>
          <span class="detail-value">
            <el-button type="primary" link @click="viewImages(currentRow)">查看图片({{ currentRow.images.split(',').length }})</el-button>
          </span>
        </div>
        <div class="detail-item" v-if="currentRow.likeCount !== undefined">
          <span class="detail-label">点赞数：</span>
          <span class="detail-value">{{ currentRow.likeCount || 0 }}</span>
        </div>
      </div>
    </el-dialog>

    <!-- 图片预览弹窗 -->
    <el-dialog title="图片预览" v-model="imageDialogVisible" width="800px">
      <div class="image-preview-container">
        <el-carousel :interval="4000" type="card" height="400px" v-if="imageList.length > 0">
          <el-carousel-item v-for="(img, index) in imageList" :key="index">
            <img :src="img" class="carousel-img" @click="previewImage(img)" />
          </el-carousel-item>
        </el-carousel>
        <div v-else class="no-image">暂无图片</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'

// 导入API
import { 
  searchLifeRecord, 
  addLifeRecord, 
  updateLifeRecord, 
  deleteLifeRecord,
  uploadImage
} from '@/api/life-record'

import { getElderList } from '@/api/elder'

const route = useRoute()
const { ElMessage: Message } = window

// ========== 响应式状态 ==========
const searchForm = reactive({
  elderId: '',
  recordType: ''
})
const dateRange = ref([])

const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

const elderOptions = ref([])

const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const imageDialogVisible = ref(false)
const dialogTitle = ref('发布记录')
const saving = ref(false)
const editId = ref(null)
const currentRow = ref({})

const form = reactive({
  elderId: '',
  recordType: 3,
  title: '',
  content: '',
  recordTime: '',
  images: '',
  publisherId: null,
  publisherName: ''
})

const fileList = ref([])
const imageList = ref([])
const formRef = ref(null)

// 上传状态
const uploadingImages = ref(false)

const rules = {
  elderId: [{ required: true, message: '请选择老人', trigger: 'change' }],
  recordType: [{ required: true, message: '请选择记录类型', trigger: 'change' }],
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { max: 100, message: '标题不能超过100个字符', trigger: 'blur' }
  ],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
  recordTime: [{ required: true, message: '请选择发生时间', trigger: 'change' }]
}

// ========== 生命周期 ==========
onMounted(() => {
  loadData()
  loadElderOptions()

  const elderId = route.query.elderId
  if (elderId) {
    searchForm.elderId = elderId
    handleSearch()
  }
})

// ========== 核心方法 ==========

/**
 * 加载数据
 */
async function loadData() {
  loading.value = true
  try {
    const queryData = {}
    
    if (searchForm.elderId) {
      queryData.elderId = parseInt(searchForm.elderId)
    }
    if (searchForm.recordType) {
      queryData.recordType = parseInt(searchForm.recordType)
    }
    if (dateRange.value && dateRange.value.length === 2) {
      queryData.startDate = dateRange.value[0]
      queryData.endDate = dateRange.value[1]
    }

    console.log('请求参数:', queryData)
    
    const res = await searchLifeRecord(queryData)
    console.log('响应数据:', res)
    
    // 解析数据
    let allData = []
    if (res && res.code === 200) {
      allData = res.data || []
    } else if (res && Array.isArray(res)) {
      allData = res
    } else if (res && res.data && Array.isArray(res.data)) {
      allData = res.data
    } else {
      allData = []
    }
    
    total.value = allData.length
    const start = (pageNum.value - 1) * pageSize.value
    const end = start + pageSize.value
    tableData.value = allData.slice(start, end)
    
    console.log(`加载完成: 总数=${total.value}, 显示=${tableData.value.length}条`)
    
  } catch (error) {
    console.error('加载数据失败', error)
    ElMessage.error('加载失败')
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

/**
 * 加载老人列表
 */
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
    } else {
      list = []
    }
    
    elderOptions.value = list
    console.log('老人列表加载完成:', elderOptions.value.length, '条')
  } catch (error) {
    console.error('加载老人列表失败', error)
    ElMessage.error('加载老人列表失败')
  }
}

/**
 * 搜索
 */
function handleSearch() {
  pageNum.value = 1
  loadData()
}

/**
 * 重置搜索
 */
function resetSearch() {
  searchForm.elderId = ''
  searchForm.recordType = ''
  dateRange.value = []
  handleSearch()
}

/**
 * 新增记录
 */
function handleAdd() {
  dialogTitle.value = '发布记录'
  editId.value = null
  resetForm()
  dialogVisible.value = true
}

/**
 * 编辑记录
 */
function handleEdit(row) {
  dialogTitle.value = '编辑记录'
  editId.value = row.id
  
  form.elderId = row.elderId
  form.recordType = row.recordType
  form.title = row.title || ''
  form.content = row.content || ''
  form.recordTime = row.recordTime || ''
  form.images = row.images || ''
  
  // 处理图片列表
  if (row.images) {
    const urls = row.images.split(',')
    fileList.value = urls.map((url, index) => ({
      name: `image-${index}`,
      url: url,
      isExisting: true
    }))
  } else {
    fileList.value = []
  }
  
  dialogVisible.value = true
}

/**
 * 查看详情
 */
function handleView(row) {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

/**
 * 删除记录
 */
function handleDelete(row) {
  ElMessageBox.confirm(`确定删除记录"${row.title || '无标题'}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await deleteLifeRecord(row.id)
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

/**
 * 预览图片
 */
function viewImages(row) {
  if (row.images) {
    imageList.value = row.images.split(',')
    imageDialogVisible.value = true
  }
}

/**
 * 预览大图
 */
function previewImage(url) {
  window.open(url, '_blank')
}

/**
 * 重置表单
 */
function resetForm() {
  form.elderId = ''
  form.recordType = 3
  form.title = ''
  form.content = ''
  form.recordTime = ''
  form.images = ''
  fileList.value = []
  formRef.value?.clearValidate()
}

/**
 * 上传单张图片到服务器
 */
async function uploadSingleImage(file) {
  const formData = new FormData()
  formData.append('file', file.raw)
  
  try {
    const res = await uploadImage(formData)
    console.log('图片上传响应:', res)
    if (res && res.code === 200) {
      return res.data
    } else {
      throw new Error(res?.message || '上传失败')
    }
  } catch (error) {
    console.error('图片上传失败:', error)
    ElMessage.error(`图片 ${file.name} 上传失败: ${error.message}`)
    throw error
  }
}

/**
 * 上传所有新图片
 */
async function uploadAllNewImages() {
  const newFiles = fileList.value.filter(f => !f.isExisting && f.raw)
  if (newFiles.length === 0) {
    // 没有新图片，返回已存在的图片URL
    const existingUrls = fileList.value
      .filter(f => f.isExisting && f.url)
      .map(f => f.url)
    return existingUrls
  }
  
  ElMessage.info(`正在上传 ${newFiles.length} 张图片...`)
  
  const uploadPromises = newFiles.map(file => uploadSingleImage(file))
  const uploadedUrls = await Promise.all(uploadPromises)
  
  // 合并已存在的图片URL和新上传的URL
  const existingUrls = fileList.value
    .filter(f => f.isExisting && f.url)
    .map(f => f.url)
  
  return [...existingUrls, ...uploadedUrls]
}

/**
 * 保存记录
 */
/**
 * 保存记录 - 修复日期格式问题
 */
async function handleSave() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  saving.value = true
  
  try {
    // 1. 上传图片
    let imageUrls = []
    if (fileList.value.length > 0) {
      uploadingImages.value = true
      imageUrls = await uploadAllNewImages()
      uploadingImages.value = false
    }
    
    // 2. 获取管理员信息
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}')
    
    // 3. 处理日期格式 - 转换为后端期望的格式
    let recordTime = form.recordTime
    if (recordTime) {
      // 如果日期包含空格，转换为 T 格式
      if (recordTime.includes(' ')) {
        recordTime = recordTime.replace(' ', 'T') + '.000+0800'
      }
    }
    
    // 4. 准备提交数据
    const submitData = {
      elderId: parseInt(form.elderId),
      recordType: parseInt(form.recordType),
      title: form.title.trim(),
      content: form.content.trim(),
      recordTime: recordTime,
      images: imageUrls.join(','),
      publisherId: adminInfo.id || 1,
      publisherName: adminInfo.name || '管理员'
    }
    
    console.log('提交数据:', submitData)
    
    // 5. 保存
    let res
    if (editId.value) {
      submitData.id = editId.value
      res = await updateLifeRecord(submitData)
    } else {
      res = await addLifeRecord(submitData)
    }
    
    if (res && res.code === 200) {
      ElMessage.success(editId.value ? '修改成功' : '发布成功')
      dialogVisible.value = false
      loadData()
    } else {
      ElMessage.error(res?.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败', error)
    const errorMsg = error.response?.data?.message || error.message || '保存失败'
    ElMessage.error(errorMsg)
  } finally {
    saving.value = false
  }
}

/**
 * 弹窗关闭回调
 */
function handleDialogClosed() {
  resetForm()
  editId.value = null
}

/**
 * 文件列表变化
 */
function handleFileChange(file, fileListData) {
  fileList.value = fileListData
}

/**
 * 文件移除
 */
function handleFileRemove(file, fileListData) {
  fileList.value = fileListData
}

/**
 * 分页大小变化
 */
function handleSizeChange(val) {
  pageSize.value = val
  pageNum.value = 1
  loadData()
}

/**
 * 当前页变化
 */
function handleCurrentChange(val) {
  pageNum.value = val
  loadData()
}

/**
 * 格式化日期时间
 */
function formatDateTime(date) {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * 获取类型文本
 */
function getTypeText(type) {
  const map = { 1: '饮食', 2: '康复', 3: '娱乐', 4: '健康测量', 5: '其他' }
  return map[type] || '-'
}

/**
 * 获取类型标签样式
 */
function getTypeTag(type) {
  const map = { 1: '', 2: 'success', 3: 'warning', 4: 'danger', 5: 'info' }
  return map[type] || ''
}
</script>

<style scoped>
.life-record-list {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.upload-tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.detail-view {
  padding: 10px;
}

.detail-item {
  margin-bottom: 16px;
  display: flex;
  line-height: 1.5;
}

.detail-label {
  width: 100px;
  color: #666;
  font-weight: 500;
  flex-shrink: 0;
}

.detail-value {
  flex: 1;
  color: #333;
  word-break: break-all;
}

.image-preview-container {
  text-align: center;
}

.carousel-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  cursor: pointer;
}

.no-image {
  text-align: center;
  padding: 50px;
  color: #999;
}

:deep(.el-dialog__body) {
  padding-top: 10px;
}

:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>