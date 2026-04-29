import request from '@/plugins/axios'

/**
 * 生成访客二维码
 * @param {Object} data 二维码信息
 * @returns {Promise}
 */
export const generateQrcode = (data) => {
  return request({
    url: '/visitor-qrcode/generate',
    method: 'post',
    data
  })
}

/**
 * 获取二维码详情
 * @param {Number} id 二维码ID
 * @returns {Promise}
 */
export const getQrcodeById = (id) => {
  return request({
    url: `/visitor-qrcode/${id}`,
    method: 'get'
  })
}

/**
 * 获取老人的所有二维码
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getQrcodesByElder = (elderId) => {
  return request({
    url: `/visitor-qrcode/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 获取老人的有效二维码
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getActiveQrcodes = (elderId) => {
  return request({
    url: `/visitor-qrcode/elder/${elderId}/active`,
    method: 'get'
  })
}

/**
 * 获取所有二维码列表
 * @param {Object} params 查询参数
 * @returns {Promise}
 */
export const getQrcodeList = (params) => {
  return request({
    url: '/visitor-qrcode/list',
    method: 'get',
    params
  })
}

/**
 * 使用二维码（扫码核销）
 * @param {String} qrcodeNo 二维码编号
 * @returns {Promise}
 */
export const useQrcode = (qrcodeNo) => {
  return request({
    url: `/visitor-qrcode/use/${qrcodeNo}`,
    method: 'post'
  })
}

/**
 * 取消二维码
 * @param {Number} id 二维码ID
 * @returns {Promise}
 */
export const cancelQrcode = (id) => {
  return request({
    url: `/visitor-qrcode/cancel/${id}`,
    method: 'post'
  })
}

/**
 * 获取统计数据
 * @returns {Promise}
 */
export const getQrcodeStatistics = () => {
  return request({
    url: '/visitor-qrcode/statistics',
    method: 'get'
  })
}