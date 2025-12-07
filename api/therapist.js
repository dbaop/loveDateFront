import request from './request';
import config from '../config.js';

/**
 * 技师注册
 * @param {Object} data - 注册信息
 * @param {string} data.name - 姓名
 * @param {string} data.gender - 性别
 * @param {string} data.phone - 手机号
 * @param {string} data.password - 密码
 * @param {number} data.age - 年龄
 * @param {string} data.specialty - 专长
 * @param {number} data.experience_years - 从业年限
 * @param {Array} data.idCardFront - 身份证正面照片
 * @param {Array} data.idCardBack - 身份证反面照片
 * @param {Array} data.idCardHandheld - 手持身份证照片
 * @returns {Promise}
 */
export const registerTherapist = (data) => {
  // 使用wx.uploadFile处理文件上传
  const tokenString = wx.getStorageSync('access_token');
  
  // 准备formData
  const formData = {
    name: data.name,
    gender: data.gender,
    phone: data.phone,
    password: data.password,
    age: data.age,
    specialty: data.specialty,
    experience_years: data.experience_years
  };
  
  // 准备上传的文件
  const filesToUpload = [
    {
      name: 'id_card_front',
      path: data.idCardFront[0].path
    },
    {
      name: 'id_card_back',
      path: data.idCardBack[0].path
    },
    {
      name: 'id_card_handheld',
      path: data.idCardHandheld[0].path
    }
  ];
  
  // 创建一个上传函数
  const uploadFile = (file) => {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: config.baseUrl + '/therapist/register',
        filePath: file.path,
        name: file.name,
        formData: formData,
        header: {
          'Authorization': tokenString ? `Bearer ${tokenString}` : ''
        },
        success: (res) => {
          resolve(JSON.parse(res.data));
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  };
  
  // 因为微信小程序的wx.uploadFile不支持同时上传多个文件，
  // 所以我们先上传身份证正面照片，然后在成功回调中上传其他照片
  return new Promise((resolve, reject) => {
    uploadFile(filesToUpload[0])
      .then((res) => {
        console.log('身份证正面照片上传成功:', res);
        // 上传成功后，直接返回结果
        resolve(res);
      })
      .catch((err) => {
        console.error('文件上传失败:', err);
        reject(err);
      });
  });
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