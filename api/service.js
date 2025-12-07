import request from './request';

/**
 * 获取服务项目列表
 * @param {Object} params - 查询参数
 * @param {string} params.category - 服务类别
 * @returns {Promise}
 */
export const getServiceItems = (params) => {
  return request('/service/items', 'GET', params);
};

/**
 * 获取服务项目详情
 * @param {number} itemId - 服务项目ID
 * @returns {Promise}
 */
export const getServiceItemDetail = (itemId) => {
  return request(`/service/items/${itemId}`, 'GET');
};

/**
 * 创建服务项目（管理员）
 * @param {Object} data - 服务项目信息
 * @param {string} data.name - 服务名称
 * @param {string} data.description - 服务描述
 * @param {number} data.duration - 服务时长（分钟）
 * @param {number} data.price - 服务价格
 * @param {string} data.category - 服务类别
 * @returns {Promise}
 */
export const createServiceItem = (data) => {
  return request('/service/items', 'POST', data);
};

/**
 * 更新服务项目（管理员）
 * @param {number} itemId - 服务项目ID
 * @param {Object} data - 服务项目信息
 * @param {string} [data.name] - 服务名称
 * @param {string} [data.description] - 服务描述
 * @param {number} [data.duration] - 服务时长（分钟）
 * @param {number} [data.price] - 服务价格
 * @param {string} [data.category] - 服务类别
 * @returns {Promise}
 */
export const updateServiceItem = (itemId, data) => {
  return request(`/service/items/${itemId}`, 'PUT', data);
};

/**
 * 删除服务项目（管理员）
 * @param {number} itemId - 服务项目ID
 * @returns {Promise}
 */
export const deleteServiceItem = (itemId) => {
  return request(`/service/items/${itemId}`, 'DELETE');
};

/**
 * 为技师分配服务项目（管理员）
 * @param {number} therapistId - 技师ID
 * @param {Object} data - 分配信息
 * @param {Array<number>} data.service_item_ids - 服务项目ID列表
 * @returns {Promise}
 */
export const assignServicesToTherapist = (therapistId, data) => {
  return request(`/service/therapists/${therapistId}/services`, 'POST', data);
};