import request from '@/plugins/axios'

/**
 * 查询预约列表
 * @param {Object} params 查询参数
 * @returns {Promise}
 */
export const getAppointmentList = (params) => {
  return request({
    url: '/appointment/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询预约
 * @param {Number} id 预约ID
 * @returns {Promise}
 */
export const getAppointmentById = (id) => {
  return request({
    url: `/appointment/${id}`,
    method: 'get'
  })
}

/**
 * 根据老人ID查询预约
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getAppointmentByElderId = (elderId) => {
  return request({
    url: `/appointment/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 根据家属ID查询预约
 * @param {Number} familyId 家属ID
 * @returns {Promise}
 */
export const getAppointmentByFamilyId = (familyId) => {
  return request({
    url: `/appointment/family/${familyId}`,
    method: 'get'
  })
}

/**
 * 根据状态查询预约
 * @param {Number} status 状态
 * @returns {Promise}
 */
export const getAppointmentByStatus = (status) => {
  return request({
    url: `/appointment/status/${status}`,
    method: 'get'
  })
}

/**
 * 根据日期查询预约
 * @param {String} date 日期
 * @returns {Promise}
 */
export const getAppointmentByDate = (date) => {
  return request({
    url: '/appointment/date',
    method: 'get',
    params: { date }
  })
}

/**
 * 条件查询预约
 * @param {Object} data 查询条件
 * @returns {Promise}
 */
export const searchAppointment = (data) => {
  return request({
    url: '/appointment/search',
    method: 'post',
    data
  })
}

/**
 * 查询待审核预约
 * @returns {Promise}
 */
export const getPendingAppointments = () => {
  return request({
    url: '/appointment/pending',
    method: 'get'
  })
}

/**
 * 新增预约
 * @param {Object} data 预约信息
 * @returns {Promise}
 */
export const addAppointment = (data) => {
  return request({
    url: '/appointment/add',
    method: 'post',
    data
  })
}

/**
 * 修改预约
 * @param {Object} data 预约信息
 * @returns {Promise}
 */
export const updateAppointment = (data) => {
  return request({
    url: '/appointment/update',
    method: 'put',
    data
  })
}

/**
 * 审核预约
 * @param {Number} id 预约ID
 * @param {Number} status 状态
 * @param {String} remark 备注
 * @param {Number} auditorId 审核人ID
 * @returns {Promise}
 */
export const auditAppointment = (id, status, remark, auditorId) => {
  return request({
    url: '/appointment/audit',
    method: 'post',
    params: { id, status, remark, auditorId }
  })
}

/**
 * 家属取消预约
 * @param {Number} id 预约ID
 * @param {Number} familyId 家属ID
 * @returns {Promise}
 */
export const cancelAppointmentByFamily = (id, familyId) => {
  return request({
    url: `/appointment/cancel/${id}`,
    method: 'post',
    params: { familyId }
  })
}

/**
 * 删除预约
 * @param {Number} id 预约ID
 * @returns {Promise}
 */
export const deleteAppointment = (id) => {
  return request({
    url: `/appointment/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 检查时间段是否可用
 * @param {String} date 日期
 * @param {String} timeSlot 时间段
 * @param {Number} excludeId 排除的预约ID
 * @returns {Promise}
 */
export const checkTimeSlotAvailable = (date, timeSlot, excludeId) => {
  return request({
    url: '/appointment/checkTimeSlot',
    method: 'get',
    params: { date, timeSlot, excludeId }
  })
}

/**
 * 获取预约统计数据
 * @returns {Promise}
 */
export const getAppointmentStatistics = () => {
  return request({
    url: '/appointment/statistics',
    method: 'get'
  })
}