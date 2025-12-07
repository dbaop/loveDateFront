import { loginWithSms } from '../../api/user';

Page({
  data: {
    phoneNumber: '',
    sendCodeCount: 60,
    verifyCode: '',
  },

  timer: null,

  onLoad(options) {
    const { phoneNumber } = options;
    if (phoneNumber) {
      this.setData({ phoneNumber });
    }
    this.countDown();
  },

  onVerifycodeChange(e) {
    this.setData({
      verifyCode: e.detail.value,
    });
  },

  countDown() {
    this.setData({ sendCodeCount: 60 });
    this.timer = setInterval(() => {
      if (this.data.sendCodeCount <= 0) {
        this.setData({ isSend: false, sendCodeCount: 0 });
        clearInterval(this.timer);
      } else {
        this.setData({ sendCodeCount: this.data.sendCodeCount - 1 });
      }
    }, 1000);
  },

  sendCode() {
    if (this.data.sendCodeCount === 0) {
      this.countDown();
    }
  },

  async login() {
    try {
      // 打印请求参数，用于调试
      console.log('验证码登录请求参数:', {
        phone: this.data.phoneNumber,
        code: this.data.verifyCode
      });
      
      const res = await loginWithSms({
        phone: this.data.phoneNumber,
        code: this.data.verifyCode
      });
      
      console.log('验证码登录响应:', res);
      
      if (res.data.code === 200) {
        await wx.setStorageSync('access_token', res.data.data.access_token);
        wx.switchTab({
          url: `/pages/my/index`,
        });
      } else {
        wx.showToast({ title: res.data.message || '验证码登录失败', icon: 'none' });
      }
    } catch (error) {
      console.error('验证码登录错误:', error);
      wx.showToast({ title: error.errMsg || '网络错误，请稍后重试', icon: 'none' });
    }
  },
});
