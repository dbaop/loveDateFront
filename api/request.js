import config from '../config.js';

const { baseUrl } = config;
const delay = config.isMock ? 500 : 0;
function request(url, method = 'GET', data = {}) {
  const header = {
    'content-type': 'application/json',
    // 有其他content-type需求加点逻辑判断处理即可
  };
  // 获取token，有就丢进请求头
  const tokenString = wx.getStorageSync('access_token');
  console.log('获取到的token:', tokenString);
  if (tokenString) {
    header.Authorization = `Bearer ${tokenString}`;
    console.log('设置的Authorization头:', header.Authorization);
  } else {
    console.log('没有获取到token');
  }
  return new Promise((resolve, reject) => {
    console.log('发起请求:', {
      url: baseUrl + url,
      method,
      data,
      header
    });
    
    wx.request({
      url: baseUrl + url,
      method,
      data,
      dataType: 'json', // 微信官方文档中介绍会对数据进行一次JSON.parse
      header,
      success(res) {
        console.log('请求成功:', res);
        
        setTimeout(() => {
          // HTTP状态码为200才视为成功
          if (res.statusCode === 200) {
            resolve(res);
          } else {
            // 处理401未授权错误
            if (res.statusCode === 401) {
              // 清除本地存储的token
              wx.removeStorageSync('access_token');
              
              // 检查当前页面是否已经是登录页面，如果不是则跳转到登录页面
              const currentPages = getCurrentPages();
              const currentPage = currentPages[currentPages.length - 1];
              if (currentPage.route !== 'pages/login/login') {
                wx.redirectTo({
                  url: '/pages/login/login',
                  success: () => {
                    wx.showToast({ 
                      title: '登录已过期，请重新登录', 
                      icon: 'none' 
                    });
                  }
                });
              }
            }
            
            // 显示详细的错误信息
            if (res.data && res.data.message) {
              wx.showToast({ 
                title: res.data.message, 
                icon: 'none' 
              });
            }
            
            // wx.request的特性，只要有响应就会走success回调，所以在这里判断状态，非200的均视为请求失败
            reject(res);
          }
        }, delay);
      },
      fail(err) {
        console.error('请求失败:', err);
        
        setTimeout(() => {
          // 断网、服务器挂了都会fail回调，直接reject即可
          reject(err);
        }, delay);
      },
    });
  });
}

// 导出请求和服务地址
export default request;
