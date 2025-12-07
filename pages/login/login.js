import { login, sendSmsCode } from '../../api/user';

Page({
  data: {
    phoneNumber: '',
    isPhoneNumber: false,
    isCheck: false,
    isSubmit: false,
    isPasswordLogin: false,
    passwordInfo: {
      account: '',
      password: '',
    },
    radioValue: '',
  },

  /* 自定义功能函数 */
  changeSubmit() {
    if (this.data.isPasswordLogin) {
      if (this.data.passwordInfo.account !== '' && this.data.passwordInfo.password !== '' && this.data.isCheck) {
        this.setData({ isSubmit: true });
      } else {
        this.setData({ isSubmit: false });
      }
    } else if (this.data.isPhoneNumber && this.data.isCheck) {
      this.setData({ isSubmit: true });
    } else {
      this.setData({ isSubmit: false });
    }
  },

  // 手机号变更
  onPhoneInput(e) {
    const isPhoneNumber = /^[1][3,4,5,7,8,9][0-9]{9}$/.test(e.detail.value);
    this.setData({
      isPhoneNumber,
      phoneNumber: e.detail.value,
    });
    this.changeSubmit();
  },

  // 用户协议选择变更
  onCheckChange(e) {
    const { value } = e.detail;
    this.setData({
      radioValue: value,
      isCheck: value === 'agree',
    });
    this.changeSubmit();
  },

  onAccountChange(e) {
    this.setData({ passwordInfo: { ...this.data.passwordInfo, account: e.detail.value } });
    this.changeSubmit();
  },

  onPasswordChange(e) {
    this.setData({ passwordInfo: { ...this.data.passwordInfo, password: e.detail.value } });
    this.changeSubmit();
  },

  // 切换登录方式
  changeLogin() {
    this.setData({ isPasswordLogin: !this.data.isPasswordLogin, isSubmit: false });
  },

  // 发送验证码
  async sendCode() {
    if (!this.data.isPhoneNumber) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }
    
    try {
      // 调用发送验证码API
      await sendSmsCode({ phone: this.data.phoneNumber });
      wx.showToast({ title: '验证码已发送', icon: 'success' });
      // 跳转到验证码登录页面
      wx.navigateTo({
        url: `/pages/loginCode/loginCode?phoneNumber=${this.data.phoneNumber}`
      });
    } catch (error) {
      console.error('发送验证码错误:', error);
      wx.showToast({ title: error.errMsg || '发送验证码失败', icon: 'none' });
    }
  },

  async login() {
    if (this.data.isPasswordLogin) {
      try {
        // 打印请求参数，用于调试
        console.log('登录请求参数:', {
          phone: this.data.passwordInfo.account,
          password: this.data.passwordInfo.password
        });
        
        const res = await login({
          phone: this.data.passwordInfo.account,
          password: this.data.passwordInfo.password
        });
        
        console.log('登录响应:', res);
        
        if (res.data.code === 200) {
          await wx.setStorageSync('access_token', res.data.data.access_token);
          wx.switchTab({ url: `/pages/my/index`, });
        } else {
          wx.showToast({ title: res.data.message || '登录失败', icon: 'none' });
        }
      } catch (error) {
        console.error('登录错误:', error);
        wx.showToast({ title: error.errMsg || '网络错误，请稍后重试', icon: 'none' });
      }
    } else {
      // 验证码登录
      this.sendCode();
    }
  },
});
