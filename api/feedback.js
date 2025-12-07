import request from './request';

/**
 * 创建评价
 * @param {Object} data - 评价信息
 * @param {number} data.order_id - 订单ID
 * @param {number} data.rating - 评分（1-5）
 * @param {string} [data.content] - 评价内容
 * @param {Array<string>} [data.tags] - 评价标签
 * @returns {Promise}
 */
export const createFeedback = (data) => {
  return request('/feedback/create', 'POST', data);
};

/**
 * 获取技师的评价列表
 * @param {number} therapistId - 技师ID
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页数量
 * @returns {Promise}
 */
export const getTherapistFeedbacks = (therapistId, params) => {
  return request(`/feedback/therapist/${therapistId}`, 'GET', params);
};

/**
 * 获取评价详情
 * @param {number} feedbackId - 评价ID
 * @returns {Promise}
 */
export const getFeedbackDetail = (feedbackId) => {
  return request(`/feedback/${feedbackId}`, 'GET');
};

/**
 * 更新评价
 * @param {number} feedbackId - 评价ID
 * @param {Object} data - 评价信息
 * @param {number} [data.rating] - 评分（1-5）
 * @param {string} [data.content] - 评价内容
 * @param {Array<string>} [data.tags] - 评价标签
 * @returns {Promise}
 */
export const updateFeedback = (feedbackId, data) => {
  return request(`/feedback/${feedbackId}/update`, 'POST', data);
};

/**
 * 删除评价
 * @param {number} feedbackId - 评价ID
 * @returns {Promise}
 */
export const deleteFeedback = (feedbackId) => {
  return request(`/feedback/${feedbackId}/delete`, 'POST');
};