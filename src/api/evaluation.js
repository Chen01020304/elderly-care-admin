import request from '@/plugins/axios'

/**
 * 查询评价列表
 * @param {Object} params 查询参数
 * @returns {Promise}
 */
export const getEvaluationList = (params) => {
  return request({
    url: '/evaluation/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询评价
 * @param {Number} id 评价ID
 * @returns {Promise}
 */
export const getEvaluationById = (id) => {
  return request({
    url: `/evaluation/${id}`,
    method: 'get'
  })
}

/**
 * 根据老人ID查询评价
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getEvaluationByElderId = (elderId) => {
  return request({
    url: `/evaluation/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 根据家属ID查询评价
 * @param {Number} familyId 家属ID
 * @returns {Promise}
 */
export const getEvaluationByFamilyId = (familyId) => {
  return request({
    url: `/evaluation/family/${familyId}`,
    method: 'get'
  })
}

/**
 * 查询公开评价
 * @returns {Promise}
 */
export const getPublicEvaluations = () => {
  return request({
    url: '/evaluation/public',
    method: 'get'
  })
}

/**
 * 查询最新评价
 * @param {Number} limit 数量
 * @returns {Promise}
 */
export const getLatestEvaluations = (limit = 10) => {
  return request({
    url: '/evaluation/latest',
    method: 'get',
    params: { limit }
  })
}

/**
 * 查询高分评价
 * @returns {Promise}
 */
export const getHighScoreEvaluations = () => {
  return request({
    url: '/evaluation/highScore',
    method: 'get'
  })
}

/**
 * 查询待回复评价
 * @returns {Promise}
 */
export const getPendingReplyEvaluations = () => {
  return request({
    url: '/evaluation/pendingReply',
    method: 'get'
  })
}

/**
 * 条件查询评价
 * @param {Object} data 查询条件
 * @returns {Promise}
 */
export const searchEvaluation = (data) => {
  return request({
    url: '/evaluation/search',
    method: 'post',
    data
  })
}

/**
 * 提交评价
 * @param {Object} data 评价信息
 * @returns {Promise}
 */
export const submitEvaluation = (data) => {
  return request({
    url: '/evaluation/submit',
    method: 'post',
    data
  })
}

/**
 * 回复评价
 * @param {Number} id 评价ID
 * @param {String} replyContent 回复内容
 * @param {Number} replierId 回复人ID
 * @returns {Promise}
 */
export const replyEvaluation = (id, replyContent, replierId) => {
  return request({
    url: '/evaluation/reply',
    method: 'post',
    params: { id, replyContent, replierId }
  })
}

/**
 * 更新评价状态
 * @param {Number} id 评价ID
 * @param {Number} status 状态
 * @returns {Promise}
 */
export const updateEvaluationStatus = (id, status) => {
  return request({
    url: `/evaluation/status/${id}`,
    method: 'put',
    params: { status }
  })
}

/**
 * 删除评价
 * @param {Number} id 评价ID
 * @returns {Promise}
 */
export const deleteEvaluation = (id) => {
  return request({
    url: `/evaluation/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 获取评价统计数据
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getEvaluationStatistics = (elderId) => {
  return request({
    url: '/evaluation/statistics',
    method: 'get',
    params: { elderId }
  })
}

/**
 * 检查是否已评价
 * @param {Number} familyId 家属ID
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const checkEvaluated = (familyId, elderId) => {
  return request({
    url: '/evaluation/check',
    method: 'get',
    params: { familyId, elderId }
  })
}