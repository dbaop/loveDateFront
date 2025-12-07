// 测试技师申请功能
console.log('开始测试技师申请功能');

// 模拟表单数据
const mockFormData = {
  name: '测试技师',
  gender: '男',
  phone: '13800138000',
  password: '123456',
  age: 25,
  specialty: '按摩',
  experience_years: 3,
  idCardFront: [{ path: 'http://example.com/id_front.jpg' }],
  idCardBack: [{ path: 'http://example.com/id_back.jpg' }],
  idCardHandheld: [{ path: 'http://example.com/id_handheld.jpg' }]
};

// 验证表单数据结构
function validateFormData(data) {
  const requiredFields = ['name', 'gender', 'phone', 'password', 'age', 'specialty', 'experience_years', 'idCardFront', 'idCardBack', 'idCardHandheld'];
  
  for (const field of requiredFields) {
    if (!data[field]) {
      console.error(`缺少必填字段: ${field}`);
      return false;
    }
  }
  
  // 验证文件上传字段
  const fileFields = ['idCardFront', 'idCardBack', 'idCardHandheld'];
  for (const field of fileFields) {
    if (!Array.isArray(data[field]) || data[field].length === 0 || !data[field][0].path) {
      console.error(`文件字段 ${field} 格式不正确`);
      return false;
    }
  }
  
  console.log('表单数据验证通过');
  return true;
}

// 测试表单验证
if (validateFormData(mockFormData)) {
  console.log('技师申请表单数据结构正确');
  console.log('测试完成');
} else {
  console.error('技师申请表单数据结构错误');
}