import { getUserInfo } from '../../api/user';
import useToastBehavior from '~/behaviors/useToast';

Page({
  behaviors: [useToastBehavior],

  data: {
    isLoad: false,
    service: [],
    personalInfo: {},
    gridList: [
      {
        name: '全部发布',
        icon: 'root-list',
        type: 'all',
        url: '',
      },
      {
        name: '审核中',
        icon: 'search',
        type: 'progress',
        url: '',
      },
      {
        name: '已发布',
        icon: 'upload',
        type: 'published',
        url: '',
      },
      {
        name: '草稿箱',
        icon: 'file-copy',
        type: 'draft',
        url: '',
      },
    ],

    settingList: [
      { name: '联系客服', icon: 'service', type: 'service', url: '' },
      { name: '设置', icon: 'setting', type: 'setting', url: '/pages/setting/index' },
    ],
  },

  onLoad() {
    this.getServiceList();
  },

  async onShow() {
    const Token = wx.getStorageSync('access_token');
    
    if (Token) {
      try {
        const res = await getUserInfo();
        if (res.data.code === 200) {
          let personalInfo = res.data.data;
          
          // 处理用户头像图片URL，将示例域名替换为本地图片
          if (personalInfo.avatar && personalInfo.avatar.includes('example.com')) {
            personalInfo.avatar = '/static/avatar1.png';
          }
          
          // 确保头像字段与wxml中使用的image字段一致
          personalInfo.image = personalInfo.avatar;
          
          // 为避免字段缺失导致的显示错误，添加默认值
          personalInfo.name = personalInfo.name || '用户';
          personalInfo.star = personalInfo.star || '普通会员';
          personalInfo.city = personalInfo.city || '未知城市';
          
          this.setData({
            isLoad: true,
            personalInfo: personalInfo,
          });
        } else {
          // 登录过期或其他错误，清除token
          wx.removeStorageSync('access_token');
          this.setData({ isLoad: false });
        }
      } catch (error) {
        wx.showToast({ title: '获取用户信息失败', icon: 'none' });
        // API请求失败时，清除token并设置为未登录状态
        wx.removeStorageSync('access_token');
        this.setData({ isLoad: false });
      }
    } else {
      this.setData({ isLoad: false });
    }
  },
  
  getServiceList() {
    // 暂时不需要获取服务列表
    this.setData({ service: [] });
  },

  onLogin(e) {
    wx.navigateTo({
      url: '/pages/login/login',
    });
  },

  onNavigateTo() {
    wx.navigateTo({ url: `/pages/my/info-edit/index` });
  },

  onEleClick(e) {
    const { name, url } = e.currentTarget.dataset.data;
    if (url) return;
    this.onShowToast('#t-toast', name);
  },
});
