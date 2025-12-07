import Message from 'tdesign-miniprogram/message/index';
import { getTherapists } from '../../api/therapist';
import { getServiceItems } from '../../api/service';

// 获取应用实例
// const app = getApp()

Page({
  data: {
    enable: false,
    therapistList: [],
    serviceList: [],
    currentTab: 'recommend',
    therapistId: null,
    canIUseGetUserProfile: false,
    page: 1,
    size: 10,
    total: 0,
    loading: false,
    hasMore: true
  },
  // 生命周期
  async onReady() {
    await this.loadTherapists();
    await this.loadServiceItems();
  },
  onLoad(option) {
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: true,
      });
    }
    if (option.oper) {
      let content = '';
      if (option.oper === 'release') {
        content = '发布成功';
      } else if (option.oper === 'save') {
        content = '保存成功';
      }
      this.showOperMsg(content);
    }
    
    // 如果有指定标签，切换到对应的标签页
    if (option.tab) {
      this.setData({
        currentTab: option.tab
      });
      
      // 无论是否已有数据，都重新加载服务套餐数据，确保数据最新
      if (option.tab === 'services') {
        this.loadServiceItems();
      }
    }
    
    // 如果有技师ID参数，保存到数据中
    if (option.therapistId) {
      this.setData({
        therapistId: option.therapistId
      });
    }
  },
  onRefresh() {
    this.refresh();
  },
  
  // 标签页切换事件
  onTabChange(e) {
    this.setData({
      currentTab: e.detail.value
    });
    
    // 如果切换到服务套餐标签，且还没有加载数据，则加载数据
    if (e.detail.value === 'services' && this.data.serviceList.length === 0) {
      this.loadServiceItems();
    }
  },
  
  // 加载服务套餐列表
  async loadServiceItems() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      console.log('发送API请求获取服务套餐列表');
      const res = await getServiceItems();
      console.log('服务套餐API响应:', res);
      
      if (res.data && res.data.code === 200 && res.data.data) {
        let services = res.data.data;
        
        // 如果没有服务套餐数据，添加模拟数据
        if (!services || services.length === 0) {
          console.log('没有获取到服务套餐数据，使用模拟数据');
          services = [
            {
              id: 1,
              name: '中式按摩',
              description: '传统中式按摩，缓解疲劳',
              duration: 60,
              price: 168,
              category: '按摩'
            },
            {
              id: 2,
              name: '精油SPA',
              description: '全身精油SPA，放松身心',
              duration: 90,
              price: 288,
              category: 'SPA'
            },
            {
              id: 3,
              name: '泰式按摩',
              description: '正宗泰式按摩，舒缓筋骨',
              duration: 75,
              price: 228,
              category: '按摩'
            }
          ];
        }
        
        this.setData({
          serviceList: services,
          loading: false
        });
      } else {
        console.error('服务套餐API返回错误:', res.data ? res.data.message : '未知错误');
        
        // 请求失败时使用模拟数据
        this.setData({
          serviceList: [
            {
              id: 1,
              name: '中式按摩',
              description: '传统中式按摩，缓解疲劳',
              duration: 60,
              price: 168,
              category: '按摩'
            },
            {
              id: 2,
              name: '精油SPA',
              description: '全身精油SPA，放松身心',
              duration: 90,
              price: 288,
              category: 'SPA'
            },
            {
              id: 3,
              name: '泰式按摩',
              description: '正宗泰式按摩，舒缓筋骨',
              duration: 75,
              price: 228,
              category: '按摩'
            }
          ],
          loading: false
        });
      }
    } catch (error) {
      console.error('服务套餐请求错误:', error);
      
      // 请求失败时使用模拟数据
      this.setData({
        serviceList: [
          {
            id: 1,
            name: '中式按摩',
            description: '传统中式按摩，缓解疲劳',
            duration: 60,
            price: 168,
            category: '按摩'
          },
          {
            id: 2,
            name: '精油SPA',
            description: '全身精油SPA，放松身心',
            duration: 90,
            price: 288,
            category: 'SPA'
          },
          {
            id: 3,
            name: '泰式按摩',
            description: '正宗泰式按摩，舒缓筋骨',
            duration: 75,
            price: 228,
            category: '按摩'
          }
        ],
        loading: false
      });
    }
  },
  async loadTherapists(refresh = false) {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const page = refresh ? 1 : this.data.page;
      console.log('发送API请求获取技师列表:', { page, size: this.data.size });
      const res = await getTherapists({ page, size: this.data.size });
      console.log('API响应:', res);
      
      if (res.data.code === 200) {
        let therapists = res.data.data.items;
        const total = res.data.data.total;
        
        // 处理技师头像图片URL，将示例域名替换为本地图片
        therapists = therapists.map(therapist => {
          // 如果头像URL包含example.com，则替换为本地图片
          if (therapist.avatar && therapist.avatar.includes('example.com')) {
            // 使用本地静态图片替换
            therapist.avatar = '/static/avatar1.png';
          }
          return therapist;
        });
        
        // 如果没有技师数据，添加模拟数据
        if (!therapists || therapists.length === 0) {
          console.log('没有获取到技师数据，使用模拟数据');
          therapists = [
            {
              id: 1,
              name: '张三',
              age: 28,
              avatar: '/static/avatar1.png',
              rating: 4.8,
              service_count: 120,
              specialty: '中式按摩',
              experience_years: 5
            },
            {
              id: 2,
              name: '李四',
              age: 32,
              avatar: '/static/avatar1.png',
              rating: 4.9,
              service_count: 200,
              specialty: '精油SPA',
              experience_years: 8
            },
            {
              id: 3,
              name: '王五',
              age: 26,
              avatar: '/static/avatar1.png',
              rating: 4.7,
              service_count: 80,
              specialty: '泰式按摩',
              experience_years: 3
            }
          ];
        }
        
        console.log('技师数据:', therapists, '总数:', total);
        
        this.setData({
          therapistList: refresh ? therapists : [...this.data.therapistList, ...therapists],
          page: page + 1,
          total: total || therapists.length,
          hasMore: therapists.length === this.data.size,
          enable: false,
          loading: false
        });
      } else {
        console.error('API返回错误:', res.data.message || '未知错误');
        wx.showToast({ title: res.data.message || '加载失败', icon: 'none' });
        this.setData({ loading: false });
      }
    } catch (error) {
      console.error('请求错误:', error);
      wx.showToast({ title: '网络错误，使用模拟数据', icon: 'none' });
      
      // 请求失败时使用模拟数据
      this.setData({
        therapistList: [
          {
            id: 1,
            name: '张三',
            age: 28,
            avatar: '/static/avatar1.png',
            rating: 4.8,
            service_count: 120,
            specialty: '中式按摩',
            experience_years: 5
          },
          {
            id: 2,
            name: '李四',
            age: 32,
            avatar: '/static/avatar1.png',
            rating: 4.9,
            service_count: 200,
            specialty: '精油SPA',
            experience_years: 8
          },
          {
            id: 3,
            name: '王五',
            age: 26,
            avatar: '/static/avatar1.png',
            rating: 4.7,
            service_count: 80,
            specialty: '泰式按摩',
            experience_years: 3
          }
        ],
        page: 2,
        total: 3,
        hasMore: false,
        enable: false,
        loading: false
      });
    }
  },
  
  async refresh() {
    this.setData({ enable: true });
    await this.loadTherapists(true);
  },
  showOperMsg(content) {
    Message.success({
      context: this,
      offset: [120, 32],
      duration: 4000,
      content,
    });
  },
  
  onTherapistClick(e) {
    const { therapistId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/therapist/detail?id=${therapistId}`
    });
  },
  
  // 点击预定按钮事件
  onBookTherapist(e) {
    console.log('预定按钮被点击，事件对象:', e);
    const { therapistId } = e.currentTarget.dataset;
    console.log('获取到的技师ID:', therapistId);
    
    // 跳转到订单创建页面
    const url = `/pages/order/create?therapistId=${therapistId}`;
    console.log('准备跳转到URL:', url);
    
    wx.navigateTo({
      url: url,
      success: () => {
        console.log('跳转成功');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  },
  
  // 服务套餐点击事件
  onServiceClick(e) {
    const { serviceId } = e.currentTarget.dataset;
    console.log('服务套餐点击事件，服务ID:', serviceId);
    
    // 跳转到订单创建页面
    const url = `/pages/order/create?serviceId=${serviceId}`;
    console.log('准备跳转到URL:', url);
    
    wx.navigateTo({
      url: url,
      success: () => {
        console.log('跳转成功');
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({ title: '跳转失败', icon: 'none' });
      }
    });
  },
});
