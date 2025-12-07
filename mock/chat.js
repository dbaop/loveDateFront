/** 模拟网络请求的延迟 */
function delay(ms = 500) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// 模拟聊天数据
const mockData = [
  {
    userId: 1,
    orderId: 1,
    name: '李技师',
    avatar: '/static/chat/avatar-Sean.png',
    messages: [
      { id: 1, sender_role: 'therapist', content: '您好，我是您预约的李技师😊', time: 1690646400000, read: true },
      { id: 2, sender_role: 'user', content: '你好，明天的约会是几点开始？', time: 1690646400000, read: true },
      { id: 3, sender_role: 'therapist', content: '明天下午2点，我在约定地点等您', time: Date.now() - 3600000, read: false },
      {
        id: 4,
        sender_role: 'therapist',
        content: '请问您需要提前准备什么吗？',
        time: Date.now() - 3600000,
        read: false,
      },
    ],
  },
  {
    userId: 2,
    orderId: 2,
    name: '王技师',
    avatar: '/static/chat/avatar-Mollymolly.png',
    messages: [{ id: 5, sender_role: 'therapist', content: '您好，请问您对上次的服务还满意吗？', time: 1692100800000, read: true }],
  },
  {
    userId: 3,
    orderId: 3,
    name: '张技师',
    avatar: '/static/chat/avatar-Andrew.png',
    messages: [{ id: 6, sender_role: 'user', content: '我想预约下周五的服务', time: 1690084800000, read: true }],
  },
  {
    userId: 4,
    orderId: 4,
    name: '刘技师',
    avatar: '/static/chat/avatar-Kingdom.png',
    messages: [{ id: 7, sender_role: 'therapist', content: '您好，您的预约已经确认', time: 1656880200000, read: true }],
  },
  {
    userId: 5,
    orderId: 5,
    name: '陈技师',
    avatar: '/static/chat/avatar-Paige.png',
    messages: [
      { id: 8, sender_role: 'therapist', content: '请问您需要调整服务时间吗？', time: 1652963880000, read: true },
    ],
  },
];

// 模拟新增一条消息
function addNewMessage(orderId, senderRole, content) {
  const index = mockData.map((item) => item.orderId).indexOf(orderId);
  const user = mockData.splice(index, 1)[0];
  mockData.unshift(user);
  let maxId = 0;
  mockData.forEach((item) => {
    item.messages.forEach((msg) => {
      if (msg.id > maxId) maxId = msg.id;
    });
  });
  const message = { 
    id: maxId + 1, 
    sender_role: senderRole, 
    content, 
    time: Date.now(), 
    read: senderRole === 'user' 
  };
  user.messages.push(message);

  return message;
}

/** 模拟SocketTask */
class MockSocketTask {
  constructor(url) {
    this.url = url;
    this.onopen = () => {};
    this.onmessage = () => {};
    this.onclose = () => {};
    delay(1000).then(() => {
      this.onopen();
    });
  }

  onOpen(callback) {
    if (typeof callback === 'function') this.onopen = callback;
  }

  onMessage(callback) {
    if (typeof callback === 'function') this.onmessage = callback;
  }

  send(data) {
    data = JSON.parse(data);
    if (data.type === 'message') {
      const { userId, content } = data.data;
      // 查找对应的orderId
      const user = mockData.find(item => item.userId === userId);
      if (user) {
        delay().then(() => {
          const message = addNewMessage(user.orderId, 'user', content);
          this.onmessage(JSON.stringify({ type: 'message', data: { userId, message } }));
        });
        // 模拟3秒后对方回复消息
        delay(3000).then(() => {
          const reply = ['收到', '好的', '知道了', '👌OK'].at(Math.floor(Math.random() * 4));
          const message = addNewMessage(user.orderId, 'therapist', reply);
          this.onmessage(JSON.stringify({ type: 'message', data: { userId, message } }));
        });
      }
    } else if (data.type === 'auth') {
      // 模拟认证成功
      console.log('Mock WebSocket auth succeeded:', data.token);
    }
  }
}

/** 连接WebSocket，返回SocketTask对象 */
export function connectSocket() {
  // return wx.connectSocket({ url: 'url' })
  return new MockSocketTask('ws://localhost:8080');
}

/** 获取未读消息数量 */
export function fetchUnreadNum() {
  let unreadNum = 0;
  mockData.forEach((item) => {
    unreadNum += item.messages.filter((message) => !message.read).length;
  });
  return delay().then(() => ({ code: 200, data: unreadNum }));
}

/** 获取完整消息列表 */
export function fetchMessageList() {
  return delay().then(() => ({ code: 200, data: JSON.parse(JSON.stringify(mockData)) }));
}

/** 获取消息列表 */
export function getMessageList() {
  return delay().then(() => ({
    statusCode: 200,
    data: mockData.map(item => ({
      other_user_id: item.userId,
      order_id: item.orderId,
      other_user_name: item.name,
      other_user_avatar: item.avatar,
      messages: item.messages
    }))
  }));
}

/** 获取聊天历史记录 */
export function getChatHistory(orderId, page = 1, perPage = 20) {
  const user = mockData.find(item => item.orderId === orderId);
  if (!user) {
    return delay().then(() => ({
      statusCode: 200,
      data: {
        messages: [],
        pagination: {
          current_page: 1,
          per_page: perPage,
          total_pages: 1,
          total_items: 0
        }
      }
    }));
  }
  
  // 模拟分页
  const startIndex = (page - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedMessages = user.messages.slice(startIndex, endIndex);
  
  return delay().then(() => ({
    statusCode: 200,
    data: {
      messages: paginatedMessages,
      pagination: {
        current_page: page,
        per_page: perPage,
        total_pages: Math.ceil(user.messages.length / perPage),
        total_items: user.messages.length
      }
    }
  }));
}

/** 发送消息 */
export function sendMessage(orderId, content) {
  const message = addNewMessage(orderId, 'user', content);
  
  // 模拟对方回复
  delay(3000).then(() => {
    const reply = ['收到', '好的', '知道了', '👌OK'].at(Math.floor(Math.random() * 4));
    addNewMessage(orderId, 'therapist', reply);
  });
  
  return delay().then(() => ({
    statusCode: 200,
    data: { message }
  }));
}

/** 将某个用户的所有消息标记为已读 */
export function markMessagesRead(userId) {
  let index = 0;
  while (index < mockData.length) {
    const user = mockData[index];
    if (user.userId === userId) {
      user.messages.forEach((message) => {
        message.read = true;
      });
      break;
    }
    index += 1;
  }
}

/** 通过订单ID标记消息为已读 */
export function markAsRead(orderId) {
  let index = 0;
  while (index < mockData.length) {
    const user = mockData[index];
    if (user.orderId === orderId) {
      user.messages.forEach((message) => {
        message.read = true;
      });
      break;
    }
    index += 1;
  }
  
  return delay().then(() => ({
    statusCode: 200,
    data: { success: true }
  }));
}
