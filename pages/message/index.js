// pages/message/message.js
import config from '../../config';
import { getMessageList, markAsRead } from '../../api/message';

const app = getApp();
const { socket } = app.globalData; // 获取已连接的 socketTask
let currentUser = null; // 当前打开的聊天用户 { userId, eventChannel }

Page({
  /** 页面的初始数据 */
  data: {
    messageList: [], // 完整消息列表 { userId, name, avatar, messages }
    loading: true, // 是否正在加载（用于下拉刷新）
  },

  /** 生命周期函数--监听页面加载 */
  onLoad(options) {
    this.getMessageList();
    
    // 监听新消息事件
    app.eventBus.on('new-message', (data) => {
      const { order_id, message } = data;
      const { user, index } = this.getUserByOrderId(order_id);
      
      if (user) {
        // 移除旧的用户消息记录并添加到顶部
        this.data.messageList.splice(index, 1);
        this.data.messageList.unshift(user);
        // 添加新消息
        user.messages.push(message);
        
        if (currentUser && order_id === currentUser.orderId) {
          this.setMessagesRead(order_id);
          currentUser.eventChannel.emit('update', user);
        }
        
        this.setData({ messageList: this.data.messageList });
        app.setUnreadNum(this.computeUnreadNum());
      } else {
        // 如果是新的聊天，可能需要重新获取消息列表
        this.getMessageList();
      }
    });
  },

  /** 生命周期函数--监听页面初次渲染完成 */
  onReady() {},

  /** 生命周期函数--监听页面显示 */
  onShow() {
    currentUser = null;
  },

  /** 生命周期函数--监听页面隐藏 */
  onHide() {},

  /** 生命周期函数--监听页面卸载 */
  onUnload() {},

  /** 页面相关事件处理函数--监听用户下拉动作 */
  onPullDownRefresh() {},

  /** 页面上拉触底事件的处理函数 */
  onReachBottom() {},

  /** 用户点击右上角分享 */
  onShareAppMessage() {},

  /** 获取完整消息列表 */
  getMessageList() {
    if (config.isMock) {
      // 如果是mock模式，使用模拟数据
      const { fetchMessageList } = require('../../mock/chat');
      fetchMessageList().then(({ data }) => {
        this.setData({ messageList: data, loading: false });
      });
    } else {
      // 使用真实API
      getMessageList().then(res => {
        if (res.statusCode === 200) {
          // 转换数据结构以适配前端
          let messageList = [];
          // 检查res.data是否为数组
          if (Array.isArray(res.data)) {
            messageList = res.data.map(item => ({
              userId: item.other_user_id, // 假设后端返回的是对方用户ID
              orderId: item.order_id,
              name: item.other_user_name,
              avatar: item.other_user_avatar || '/static/chat/default-avatar.png',
              messages: item.messages
            }));
          } else if (res.data && res.data.items) {
            // 如果后端返回的是分页结构
            messageList = res.data.items.map(item => ({
              userId: item.other_user_id,
              orderId: item.order_id,
              name: item.other_user_name,
              avatar: item.other_user_avatar || '/static/chat/default-avatar.png',
              messages: item.messages
            }));
          } else if (res.data && Array.isArray(res.data.data)) {
            // 如果后端返回的格式是 {code: 200, data: Array, message: "..."}
            messageList = res.data.data.map(item => ({
              userId: item.userId || item.other_user_id,
              orderId: item.orderId || item.order_id,
              name: item.name || item.other_user_name,
              avatar: (item.avatar || item.other_user_avatar) || '/static/chat/default-avatar.png',
              messages: item.messages
            }));
          } else {
            console.error('获取消息列表失败：数据格式错误', res.data);
          }
          this.setData({ messageList, loading: false });
        }
      }).catch(err => {
        console.error('获取消息列表失败', err);
        this.setData({ loading: false });
      });
    }
  },

  /** 通过 userId 获取 user 对象和下标 */
  getUserById(userId) {
    let index = 0;
    while (index < this.data.messageList.length) {
      const user = this.data.messageList[index];
      if (user.userId === userId) return { user, index };
      index += 1;
    }
    // TODO：处理 userId 在列表中不存在的情况
  },

  /** 通过 orderId 获取 user 对象和下标 */
  getUserByOrderId(orderId) {
    let index = 0;
    while (index < this.data.messageList.length) {
      const user = this.data.messageList[index];
      if (user.orderId === orderId) return { user, index };
      index += 1;
    }
    // TODO：处理 orderId 在列表中不存在的情况
  },

  /** 计算未读消息数量 */
  computeUnreadNum() {
    let unreadNum = 0;
    this.data.messageList.forEach(({ messages }) => {
      unreadNum += messages.filter((item) => !item.read).length;
    });
    return unreadNum;
  },

  /** 打开对话页 */
  toChat(event) {
    const { userId, orderId } = event.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/chat/index?orderId=${orderId}&userId=${userId}` }).then(({ eventChannel }) => {
      currentUser = { userId, orderId, eventChannel };
      const { user } = this.getUserById(userId);
      eventChannel.emit('update', user);
    });
    this.setMessagesRead(orderId);
  },

  /** 将用户的所有消息标记为已读 */
  setMessagesRead(orderId) {
    // 找到对应的用户消息
    const { user } = this.getUserByOrderId(orderId);
    
    if (user) {
      user.messages.forEach((message) => {
        message.read = true;
      });
      this.setData({ messageList: this.data.messageList });
      app.setUnreadNum(this.computeUnreadNum());
      
      // 使用真实API标记消息已读
      if (!config.isMock) {
        markAsRead(orderId).catch(err => {
          console.error('标记消息已读失败', err);
        });
      } else {
        const { markMessagesRead } = require('../../mock/chat');
        markMessagesRead(orderId);
      }
    }
  },
});
