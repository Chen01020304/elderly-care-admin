import request from '@/plugins/axios'

/**
 * 查询老人列表
 * @param {Object} params 查询参数 {name, gender, status, pageNum, pageSize}
 * @returns {Promise}
 */
export const getElderList = (params) => {
  return request({
    url: '/elder/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询老人
 * @param {Number} id 老人ID
 * @returns {Promise}
 */
export const getElderById = (id) => {
  return request({
    url: `/elder/${id}`,
    method: 'get'
  })
}

/**
 * 条件查询老人
 * @param {Object} data 查询条件
 * @returns {Promise}
 */
export const searchElder = (data) => {
  return request({
    url: '/elder/search',
    method: 'post',
    data
  })
}

/**
 * 新增老人
 * @param {Object} data 老人信息
 * @returns {Promise}
 */
export const addElder = (data) => {
  return request({
    url: '/elder/add',
    method: 'post',
    data
  })
}

/**
 * 修改老人
 * @param {Object} data 老人信息
 * @returns {Promise}
 */
export const updateElder = (data) => {
  return request({
    url: '/elder/update',
    method: 'put',
    data
  })
}

/**
 * 删除老人
 * @param {Number} id 老人ID
 * @returns {Promise}
 */
export const deleteElder = (id) => {
  return request({
    url: `/elder/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 根据床位ID查询老人
 * @param {Number} bedId 床位ID
 * @returns {Promise}
 */
export const getElderByBedId = (bedId) => {
  return request({
    url: `/elder/bed/${bedId}`,
    method: 'get'
  })
}