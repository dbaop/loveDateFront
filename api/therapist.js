import request from './request';

/**
 * 技师注册
 * @param {Object} data - 注册信息
 * @param {string} data.name - 姓名
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @param {number} data.age - 年龄
 * @param {string} data.specialty - 专长
 * @param {number} data.experience_years - 从业年限
 * @returns {Promise}
 */
export const registerTherapist = (data) => {
  return request('/therapist/register', 'POST', data);
};

/**
 * 获取技师列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页数量
 * @param {string} params.keyword - 搜索关键词
 * @returns {Promise}
 */
export const getTherapists = (params) => {
  return request('/therapist/list', 'GET', params);
};

/**
 * 获取技师详情
 * @param {number} therapistId - 技师ID
 * @returns {Promise}
 */
export const getTherapistDetail = (therapistId) => {
  return request(`/therapist/${therapistId}`, 'GET');
};

/**
 * 获取当前登录技师的服务列表
 * @returns {Promise}
 */
export const getMyServices = () => {
  return request('/therapist/my/services', 'GET');
};

/**
 * 获取技师订单列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页数量
 * @param {number} params.status - 订单状态
 * @returns {Promise}
 */
export const getTherapistOrders = (params) => {
  return request('/therapist/orders', 'GET', params);
};

/**
 * 接受订单
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const acceptOrder = (orderId) => {
  return request(`/therapist/orders/${orderId}/accept`, 'POST');
};

/**
 * 开始服务
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const startService = (orderId) => {
  return request(`/therapist/orders/${orderId}/journey`, 'POST', { action: 'start' });
};

/**
 * 完成服务
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const completeService = (orderId) => {
  return request(`/therapist/orders/${orderId}/journey`, 'POST', { action: 'complete' });
};