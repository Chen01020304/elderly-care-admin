import request from '@/plugins/axios'

/**
 * 查询床位列表
 * @param {Object} params {building, floor, status}
 * @returns {Promise}
 */
export const getBedList = (params) => {
  return request({
    url: '/bed/list',
    method: 'get',
    params
  })
}

/**
 * 根据ID查询床位
 * @param {Number} id 床位ID
 * @returns {Promise}
 */
export const getBedById = (id) => {
  return request({
    url: `/bed/${id}`,
    method: 'get'
  })
}

/**
 * 条件查询床位
 * @param {Object} data 查询条件
 * @returns {Promise}
 */
export const searchBed = (data) => {
  return request({
    url: '/bed/search',
    method: 'post',
    data
  })
}

/**
 * 根据楼栋楼层查询床位
 * @param {String} building 楼栋
 * @param {Number} floor 楼层
 * @returns {Promise}
 */
export const getBedByBuilding = (building, floor) => {
  return request({
    url: '/bed/building',
    method: 'get',
    params: { building, floor }
  })
}

/**
 * 查询空闲床位
 * @returns {Promise}
 */
export const getAvailableBeds = () => {
  return request({
    url: '/bed/available',
    method: 'get'
  })
}

/**
 * 新增床位
 * @param {Object} data 床位信息
 * @returns {Promise}
 */
export const addBed = (data) => {
  return request({
    url: '/bed/add',
    method: 'post',
    data
  })
}

/**
 * 修改床位
 * @param {Object} data 床位信息
 * @returns {Promise}
 */
export const updateBed = (data) => {
  return request({
    url: '/bed/update',
    method: 'put',
    data
  })
}

/**
 * 分配床位
 * @param {Number} bedId 床位ID
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const assignBed = (bedId, elderId) => {
  return request({
    url: '/bed/assign',
    method: 'post',
    params: { bedId, elderId }
  })
}

/**
 * 释放床位
 * @param {Number} bedId 床位ID
 * @returns {Promise}
 */
export const releaseBed = (bedId) => {
  return request({
    url: `/bed/release/${bedId}`,
    method: 'post'
  })
}

/**
 * 更新床位状态
 * @param {Number} id 床位ID
 * @param {Number} status 状态
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const updateBedStatus = (id, status, elderId) => {
  return request({
    url: '/bed/status',
    method: 'put',
    params: { id, status, elderId }
  })
}

/**
 * 删除床位
 * @param {Number} id 床位ID
 * @returns {Promise}
 */
export const deleteBed = (id) => {
  return request({
    url: `/bed/delete/${id}`,
    method: 'delete'
  })
}

/**
 * 根据老人ID查询床位
 * @param {Number} elderId 老人ID
 * @returns {Promise}
 */
export const getBedByElderId = (elderId) => {
  return request({
    url: `/bed/elder/${elderId}`,
    method: 'get'
  })
}

/**
 * 获取床位统计数据
 * @returns {Promise}
 */
export const getBedStatistics = () => {
  return request({
    url: '/bed/statistics',
    method: 'get'
  })
}

/**
 * 获取所有楼栋
 * @returns {Promise}
 */
export const getAllBuildings = () => {
  return request({
    url: '/bed/buildings',
    method: 'get'
  })
}

/**
 * 获取楼栋楼层
 * @param {String} building 楼栋
 * @returns {Promise}
 */
export const getFloorsByBuilding = (building) => {
  return request({
    url: '/bed/floors',
    method: 'get',
    params: { building }
  })
}