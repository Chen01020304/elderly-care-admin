import request from '@/plugins/axios'

/**
 * 查询生活记录列表（GET方式，后端不分页，返回所有数据）
 */
export const getLifeRecordList = (params) => {
  return request({
    url: '/life-record/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询生活记录
 */
export const getLifeRecordById = (id) => {
  return request({
    url: `/life-record/${id}`,
    method: 'get'
  })
}

/**
 * 根据老人ID查询生活记录
 */
export const getLifeRecordByElderId = (elderId) => {
  return request({
    url: `/life-record/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 条件查询生活记录（POST方式，推荐使用这个接口做搜索）
 */
export const searchLifeRecord = (data) => {
  return request({
    url: '/life-record/search',
    method: 'post',
    data
  })
}

/**
 * 查询最新记录
 */
export const getLatestRecords = (limit = 10) => {
  return request({
    url: '/life-record/latest',
    method: 'get',
    params: { limit }
  })
}

/**
 * 查询老人最新记录
 */
export const getLatestRecordsByElderId = (elderId, limit = 10) => {
  return request({
    url: `/life-record/latest/${elderId}`,
    method: 'get',
    params: { limit }
  })
}

/**
 * 按年月查询
 */
export const getRecordsByYearMonth = (elderId, year, month) => {
  return request({
    url: `/life-record/timeline/${elderId}`,
    method: 'get',
    params: { year, month }
  })
}

/**
 * 获取时间轴
 */
export const getTimeline = (elderId) => {
  return request({
    url: `/life-record/timeline/group/${elderId}`,
    method: 'get'
  })
}

/**
 * 新增生活记录
 */
export const addLifeRecord = (data) => {
  return request({
    url: '/life-record/add',
    method: 'post',
    data
  })
}

/**
 * 修改生活记录
 */
export const updateLifeRecord = (data) => {
  return request({
    url: '/life-record/update',
    method: 'put',
    data
  })
}

/**
 * 删除生活记录
 */
export const deleteLifeRecord = (id) => {
  return request({
    url: `/life-record/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 点赞
 */
export const likeRecord = (id) => {
  return request({
    url: `/life-record/like/${id}`,
    method: 'post'
  })
}

/**
 * 获取统计数据
 */
export const getLifeRecordStatistics = (elderId) => {
  return request({
    url: `/life-record/statistics/${elderId}`,
    method: 'get'
  })
}

/**
 * 上传图片
 */
export const uploadImage = (formData) => {
  return request({
    url: '/upload/image',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}