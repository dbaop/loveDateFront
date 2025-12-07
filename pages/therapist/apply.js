import { registerTherapist } from '../../api/therapist';
import useToastBehavior from '~/behaviors/useToast';

Page({
  behaviors: [useToastBehavior],

  data: {
    formData: {
      name: '',
      gender: '',
      age: '',
      phone: '',
      password: '',
      specialty: '',
      experience_years: '',
      idCardFront: [],
      idCardBack: [],
      idCardHandheld: []
    },
    gridConfig: {
      column: 1,
      width: 120,
      height: 80
    },
    canSubmit: false
  },

  onLoad() {},

  // 表单验证
  validateForm() {
    const { formData } = this.data;
    
    // 必填字段验证
    const requiredFields = [
      { key: 'name', message: '请输入姓名' },
      { key: 'gender', message: '请选择性别' },
      { key: 'age', message: '请输入年龄' },
      { key: 'phone', message: '请输入手机号' },
      { key: 'password', message: '请设置密码' },
      { key: 'specialty', message: '请输入专长' },
      { key: 'experience_years', message: '请输入从业年限' },
      { key: 'idCardFront', message: '请上传身份证正面照片', type: 'file' },
      { key: 'idCardBack', message: '请上传身份证反面照片', type: 'file' },
      { key: 'idCardHandheld', message: '请上传手持身份证照片', type: 'file' }
    ];
    
    for (const field of requiredFields) {
      if (field.type === 'file') {
        if (!formData[field.key] || formData[field.key].length === 0) {
          this.onShowToast('#t-toast', field.message);
          return false;
        }
      } else {
        if (!formData[field.key] || formData[field.key].trim() === '') {
          this.onShowToast('#t-toast', field.message);
          return false;
        }
      }
    }
    
    // 手机号格式验证
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      this.onShowToast('#t-toast', '请输入正确的手机号');
      return false;
    }
    
    // 年龄验证
    if (formData.age < 18 || formData.age > 65) {
      this.onShowToast('#t-toast', '年龄必须在18-65岁之间');
      return false;
    }
    
    // 从业年限验证
    if (formData.experience_years < 0 || formData.experience_years > 40) {
      this.onShowToast('#t-toast', '从业年限必须在0-40年之间');
      return false;
    }
    
    return true;
  },

  // 更新表单提交状态
  updateSubmitStatus() {
    const { formData } = this.data;
    
    // 检查所有必填字段是否已填写
    const isReady = formData.name && formData.gender && formData.age && 
                   formData.phone && formData.password && formData.specialty && 
                   formData.experience_years && formData.idCardFront.length > 0 && 
                   formData.idCardBack.length > 0 && formData.idCardHandheld.length > 0;
    
    this.setData({ canSubmit: isReady });
  },

  // 姓名变更
  onNameChange(e) {
    this.setData({
      'formData.name': e.detail.value
    });
    this.updateSubmitStatus();
  },

  // 性别变更
  onGenderChange(e) {
    this.setData({
      'formData.gender': e.detail.value
    });
    this.updateSubmitStatus();
  },

  // 年龄变更
  onAgeChange(e) {
    this.setData({
      'formData.age': parseInt(e.detail.value)
    });
    this.updateSubmitStatus();
  },

  // 手机号变更
  onPhoneChange(e) {
    this.setData({
      'formData.phone': e.detail.value
    });
    this.updateSubmitStatus();
  },

  // 密码变更
  onPasswordChange(e) {
    this.setData({
      'formData.password': e.detail.value
    });
    this.updateSubmitStatus();
  },

  // 专长变更
  onSpecialtyChange(e) {
    this.setData({
      'formData.specialty': e.detail.value
    });
    this.updateSubmitStatus();
  },

  // 从业年限变更
  onExperienceChange(e) {
    this.setData({
      'formData.experience_years': parseInt(e.detail.value)
    });
    this.updateSubmitStatus();
  },

  // 身份证正面上传
  onIdCardFrontUpload(e) {
    this.setData({
      'formData.idCardFront': e.detail.files
    });
    this.updateSubmitStatus();
  },

  // 身份证正面移除
  onIdCardFrontRemove(e) {
    this.setData({
      'formData.idCardFront': []
    });
    this.updateSubmitStatus();
  },

  // 身份证反面上传
  onIdCardBackUpload(e) {
    this.setData({
      'formData.idCardBack': e.detail.files
    });
    this.updateSubmitStatus();
  },

  // 身份证反面移除
  onIdCardBackRemove(e) {
    this.setData({
      'formData.idCardBack': []
    });
    this.updateSubmitStatus();
  },

  // 手持身份证上传
  onIdCardHandheldUpload(e) {
    this.setData({
      'formData.idCardHandheld': e.detail.files
    });
    this.updateSubmitStatus();
  },

  // 手持身份证移除
  onIdCardHandheldRemove(e) {
    this.setData({
      'formData.idCardHandheld': []
    });
    this.updateSubmitStatus();
  },

  // 提交申请
  async onSubmit() {
    if (!this.validateForm()) {
      return;
    }
    
    wx.showLoading({ title: '提交申请中...' });
    
    try {
      const { formData } = this.data;
      
      // 直接将formData传递给API，由API处理文件上传
      const res = await registerTherapist(formData);
      
      if (res.code === 200) {
        wx.hideLoading();
        
        wx.showModal({
          title: '申请成功',
          content: '您的申请已提交，请等待管理员审核',
          showCancel: false,
          confirmText: '确定',
          success: () => {
            // 返回上一页
            wx.navigateBack();
          }
        });
      } else {
        wx.hideLoading();
        this.onShowToast('#t-toast', res.message || '申请提交失败');
      }
    } catch (error) {
      wx.hideLoading();
      console.error('申请提交错误:', error);
      this.onShowToast('#t-toast', '网络错误，请稍后重试');
    }
  }
});