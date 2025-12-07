import { getTherapistDetail } from '../../api/therapist';

Page({
  data: {
    therapistId: null,
    therapistInfo: null,
    loading: true
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ therapistId: id });
    this.loadTherapistDetail();
  },

  async loadTherapistDetail() {
    if (!this.data.therapistId) return;
    
    this.setData({ loading: true });
    
    try {
      const res = await getTherapistDetail(this.data.therapistId);
      
      if (res.data.code === 200) {
        let therapistInfo = res.data.data;
        
        // 处理技师头像图片URL，将示例域名替换为本地图片
        if (therapistInfo.avatar && therapistInfo.avatar.includes('example.com')) {
          therapistInfo.avatar = '/static/avatar1.png';
        }
        
        this.setData({
          therapistInfo: therapistInfo,
          loading: false
        });
      } else {
        wx.showToast({ title: res.data.message || '加载失败', icon: 'none' });
        this.setData({ loading: false });
      }
    } catch (error) {
      wx.showToast({ title: '网络错误，请稍后重试', icon: 'none' });
      this.setData({ loading: false });
    }
  },

  onBookService(e) {
    const { serviceId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/order/create?therapistId=${this.data.therapistId}&serviceId=${serviceId}`
    });
  }
});