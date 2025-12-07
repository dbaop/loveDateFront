import request from './request';

/**
 * 用户注册
 * @param {Object} data - 注册信息
 * @param {string} data.username - 用户名
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @returns {Promise}
 */
export const register = (data) => {
  return request('/user/register', 'POST', data);
};

/**
 * 用户登录
 * @param {Object} data - 登录信息
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @returns {Promise}
 */
export const login = (data) => {
  return request('/user/login', 'POST', data);
};

/**
 * 发送短信验证码
 * @param {Object} data - 发送验证码信息
 * @param {string} data.phone - 手机号
 * @returns {Promise}
 */
export const sendSmsCode = (data) => {
  return request('/user/send-sms-code', 'POST', data);
};

/**
 * 短信验证码登录
 * @param {Object} data - 验证码登录信息
 * @param {string} data.phone - 手机号
 * @param {string} data.code - 验证码
 * @returns {Promise}
 */
export const loginWithSms = (data) => {
  return request('/user/login-with-sms', 'POST', data);
};

/**
 * 获取用户信息
 * @returns {Promise}
 */
export const getUserInfo = () => {
  return request('/user/info', 'GET');
};

/**
 * 获取用户地址列表
 * @returns {Promise}
 */
export const getAddresses = () => {
  return request('/user/addresses', 'GET');
};

/**
 * 添加用户地址
 * @param {Object} data - 地址信息
 * @param {string} data.name - 收货人姓名
 * @param {string} data.address - 详细地址
 * @param {number} data.latitude - 纬度
 * @param {number} data.longitude - 经度
 * @param {boolean} data.is_default - 是否默认地址
 * @returns {Promise}
 */
export const addAddress = (data) => {
  return request('/user/addresses', 'POST', data);
};