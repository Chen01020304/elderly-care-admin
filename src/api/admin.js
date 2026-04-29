import request from '@/plugins/axios'

/**
 * 管理员登录
 * @param {Object} data {username, password}
 * @returns {Promise}
 */
export const login = (data) => {
  return request({
    url: '/admin/login',
    method: 'post',
    data
  })
}

/**
 * 管理员注册
 * @param {Object} data {username, password, name, phone}
 * @returns {Promise}
 */
export const register = (data) => {
  return request({
    url: '/admin/register',
    method: 'post',
    data
  })
}

/**
 * 获取管理员信息
 * @returns {Promise}
 */
export const getAdminInfo = () => {
  return request({
    url: '/admin/info',
    method: 'get'
  })
}

/**
 * 退出登录
 * @returns {Promise}
 */
export const logout = () => {
  return request({
    url: '/admin/logout',
    method: 'post'
  })
}