import request from './request';

/**
 * 获取消息列表
 * @returns {Promise}
 */
export const getMessageList = () => {
  return request('/message/list', 'GET');
};

/**
 * 获取聊天历史记录
 * @param {number} orderId - 订单ID
 * @param {number} page - 页码
 * @param {number} perPage - 每页条数
 * @returns {Promise}
 */
export const getChatHistory = (orderId, page = 1, perPage = 20) => {
  return request(`/message/history/${orderId}?page=${page}&per_page=${perPage}`, 'GET');
};

/**
 * 发送消息
 * @param {number} orderId - 订单ID
 * @param {string} content - 消息内容
 * @returns {Promise}
 */
export const sendMessage = (orderId, content) => {
  return request('/message/send', 'POST', { order_id: orderId, content });
};

/**
 * 获取未读消息数量
 * @returns {Promise}
 */
export const getUnreadNum = () => {
  return request('/message/unread', 'GET');
};

/**
 * 标记消息为已读
 * @param {number} orderId - 订单ID
 * @returns {Promise}
 */
export const markAsRead = (orderId) => {
  return request(`/message/read/${orderId}`, 'POST');
};