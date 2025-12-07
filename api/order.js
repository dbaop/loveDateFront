import request from './request';

/**
 * 创建订单
 * @param {Object} data - 订单信息
 * @param {number} data.therapist_id - 技师ID
 * @param {number} data.service_id - 服务项目ID
 * @param {string} data.service_time - 服务时间
 * @param {string} data.service_address - 服务地址
 * @param {string} data.contact_phone - 联系电话
 * @param {string} [data.remark] - 备注
 * @returns {Promise}
 */
export const createOrder = (data) => {
  return request('/order/create', 'POST', data);
};

/**
 * 获取订单列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页数量
 * @param {number} [params.status] - 订单状态
 * @returns {Promise}
 */
export const getOrderList = (params) => {
  return request('/order/list', 'GET', params);
};

/**
 * 获取订单详情
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const getOrderDetail = (orderId) => {
  return request(`/order/${orderId}`, 'GET');
};

/**
 * 取消订单
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const cancelOrder = (orderId) => {
  return request(`/order/${orderId}/cancel`, 'POST');
};

/**
 * 创建支付
 * @param {number} orderId - 订单ID
 * @param {Object} data - 支付信息
 * @param {string} [data.payment_method] - 支付方式（默认微信支付）
 * @returns {Promise}
 */
export const createPayment = (orderId, data) => {
  return request(`/order/${orderId}/pay`, 'POST', data);
};

/**
 * 查询支付状态
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const getPaymentStatus = (orderId) => {
  return request(`/order/${orderId}/payment/status`, 'GET');
};

/**
 * 申请退款
 * @param {number} orderId - 订单ID
 * @param {Object} data - 退款信息
 * @param {number} data.amount - 退款金额
 * @param {string} [data.reason] - 退款原因
 * @returns {Promise}
 */
export const applyRefund = (orderId, data) => {
  return request(`/order/${orderId}/refund`, 'POST', data);
};