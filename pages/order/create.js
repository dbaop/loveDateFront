import { createOrder } from '../../api/order';
import { getTherapists, getTherapistDetail } from '../../api/therapist';
import { getServiceItems, getServiceItemDetail } from '../../api/service';

Page({
  data: {
    therapistId: null,
    serviceId: null,
    therapistName: '',
    serviceName: '',
    servicePrice: 0,
    serviceDuration: 0,
    bookingDate: '',
    bookingTime: '',
    contactName: '',
    contactPhone: '',
    address: '',
    notes: '',
    loading: false,
    therapists: [], // 技师列表
    showTherapistSelect: false, // 是否显示技师选择器
    services: [], // 服务套餐列表
    showServiceSelect: false // 是否显示服务套餐选择器
  },

  onLoad(options) {
    const { therapistId, serviceId } = options;
    this.setData({
      therapistId,
      serviceId
    });
    
    // 设置默认日期为今天
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    this.setData({ bookingDate: dateStr });
    
    // 根据传入的参数决定显示什么内容
    if (therapistId && serviceId) {
      // 有技师和服务，直接加载详情
      this.loadTherapistDetail(therapistId);
      this.loadServiceDetail(serviceId);
    } else if (therapistId) {
      // 只有技师，显示服务选择
      this.loadTherapistDetail(therapistId);
      this.loadServiceItems();
    } else if (serviceId) {
      // 只有服务，显示技师选择
      this.loadServiceDetail(serviceId);
      this.loadTherapists();
    } else {
      // 没有参数，先显示服务选择
      this.loadServiceItems();
    }
  },
  
  // 加载服务详情
  async loadServiceDetail() {
    if (!this.data.serviceId) return;
    
    try {
      const res = await getServiceItemDetail(this.data.serviceId);
      
      if (res.data.code === 200) {
        const service = res.data.data;
        this.setData({
          serviceName: service.name,
          servicePrice: service.price,
          serviceDuration: service.duration
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载服务详情失败', icon: 'none' });
    }
  },
  
  // 加载技师列表
  async loadTherapists() {
    this.setData({ loading: true });
    
    try {
      const res = await getTherapists({ page: 1, size: 100 });
      
      if (res.data.code === 200) {
        let therapists = res.data.data.items || res.data.data.list || [];
        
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
          therapists = [
            { id: 1, name: '张三', age: 28, avatar: '/static/avatar1.png', rating: 4.8, specialty: '中式按摩', experience_years: 5 },
            { id: 2, name: '李四', age: 32, avatar: '/static/avatar1.png', rating: 4.9, specialty: '精油SPA', experience_years: 8 },
            { id: 3, name: '王五', age: 26, avatar: '/static/avatar1.png', rating: 4.7, specialty: '泰式按摩', experience_years: 3 }
          ];
        }
        
        this.setData({
          therapists: therapists,
          showTherapistSelect: true
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载技师列表失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },
  
  // 加载服务套餐列表
  async loadServiceItems() {
    this.setData({ loading: true });
    
    try {
      const res = await getServiceItems();
      
      if (res.data.code === 200) {
        this.setData({
          services: res.data.data.items || res.data.data.list || res.data.data,
          showServiceSelect: true
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载服务套餐失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },
  
  // 选择服务套餐
  selectService(e) {
    const { serviceId } = e.currentTarget.dataset;
    // 找到选中的服务套餐
    const selectedService = this.data.services.find(service => service.id === serviceId);
    if (selectedService) {
      this.setData({
        serviceId,
        serviceName: selectedService.name,
        servicePrice: selectedService.price,
        serviceDuration: selectedService.duration,
        showServiceSelect: false
      });
      
      // 如果还没有选择技师，现在让用户选择技师
      if (!this.data.therapistId) {
        this.loadTherapists();
      }
    }
  },
  
  // 选择技师
  selectTherapist(e) {
    const { therapistId } = e.currentTarget.dataset;
    // 找到选中的技师
    const selectedTherapist = this.data.therapists.find(therapist => therapist.id === therapistId);
    if (selectedTherapist) {
      this.setData({
        therapistId,
        therapistName: selectedTherapist.name,
        showTherapistSelect: false
      });
    }
  },
  
  // 加载技师详情
  async loadTherapistDetail(therapistId) {
    try {
      const res = await getTherapistDetail(therapistId);
      
      if (res.data.code === 200) {
        const therapist = res.data.data;
        this.setData({
          therapistName: therapist.name
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载技师信息失败', icon: 'none' });
    }
  },

  // 日期选择器
  onDateChange(e) {
    this.setData({ bookingDate: e.detail.value });
  },

  // 时间选择器
  onTimeChange(e) {
    this.setData({ bookingTime: e.detail.value });
  },

  // 输入框事件
  onInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [field]: e.detail.value });
  },

  // 提交订单
  async onSubmitOrder() {
    // 表单验证
    if (!this.data.therapistId) {
      wx.showToast({ title: '请选择技师', icon: 'none' });
      return;
    }
    if (!this.data.bookingDate) {
      wx.showToast({ title: '请选择预约日期', icon: 'none' });
      return;
    }
    if (!this.data.bookingTime) {
      wx.showToast({ title: '请选择预约时间', icon: 'none' });
      return;
    }
    if (!this.data.contactName) {
      wx.showToast({ title: '请填写联系人姓名', icon: 'none' });
      return;
    }
    if (!this.data.contactPhone) {
      wx.showToast({ title: '请填写联系电话', icon: 'none' });
      return;
    }
    if (!this.data.address) {
      wx.showToast({ title: '请填写服务地址', icon: 'none' });
      return;
    }

    // 提交订单
    this.setData({ loading: true });
    
    try {
      const orderData = {
        therapist_id: this.data.therapistId,
        service_id: this.data.serviceId,
        service_time: this.data.bookingDate + ' ' + this.data.bookingTime,
        contact_phone: this.data.contactPhone,
        service_address: this.data.address,
        remark: this.data.notes
      };
      
      const res = await createOrder(orderData);
      
      if (res.data.code === 200) {
        // 创建订单成功，跳转到支付页面
        wx.navigateTo({
          url: `/pages/order/pay?id=${res.data.data.id}`
        });
      } else {
        wx.showToast({ title: res.data.message || '创建订单失败', icon: 'none' });
      }
    } catch (error) {
      wx.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  }
});