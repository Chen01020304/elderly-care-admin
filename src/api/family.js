import request from '@/plugins/axios'

/**
 * 查询家属列表
 * @param {Object} params 查询参数
 * @returns {Promise}
 */
export const getFamilyList = (params) => {
  return request({
    url: '/family/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询家属
 * @param {Number} id 家属ID
 * @returns {Promise}
 */
export const getFamilyById = (id) => {
  return request({
    url: `/family/${id}`,
    method: 'get'
  })
}

/**
 * 根据老人ID查询家属
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getFamilyByElderId = (elderId) => {
  return request({
    url: `/family/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 条件查询家属
 * @param {Object} data 查询条件
 * @returns {Promise}
 */
export const searchFamily = (data) => {
  return request({
    url: '/family/search',
    method: 'post',
    data
  })
}

/**
 * 家属登录
 * @param {Object} data {phone, password}
 * @returns {Promise}
 */
export const familyLogin = (data) => {
  return request({
    url: '/family/login',
    method: 'post',
    data
  })
}

/**
 * 新增家属
 * @param {Object} data 家属信息
 * @returns {Promise}
 */
export const addFamily = (data) => {
  return request({
    url: '/family/add',
    method: 'post',
    data
  })
}

/**
 * 修改家属
 * @param {Object} data 家属信息
 * @returns {Promise}
 */
export const updateFamily = (data) => {
  return request({
    url: '/family/update',
    method: 'put',
    data
  })
}

/**
 * 删除家属
 * @param {Number} id 家属ID
 * @returns {Promise}
 */
export const deleteFamily = (id) => {
  return request({
    url: `/family/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 根据老人ID删除家属
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const deleteFamilyByElderId = (elderId) => {
  return request({
    url: `/family/deleteByElder/${elderId}`,
    method: 'delete'
  })
}

/**
 * 设置主联系人
 * @param {Number} familyId 家属ID
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const setPrimaryFamily = (familyId, elderId) => {
  return request({
    url: '/family/setPrimary',
    method: 'post',
    params: { familyId, elderId }
  })
}