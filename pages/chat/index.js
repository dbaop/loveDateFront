// pages/chat/index.js
const app = getApp();
const config = require('../../config');
const { sendMessage, getChatHistory } = require('../../api/message');
const { socket } = app.globalData; // 获取已连接的socketTask

Page({
  /** 页面的初始数据 */
  data: {
    myAvatar: '/static/chat/avatar.png', // 自己的头像
    userId: null, // 对方userId
    orderId: null, // 订单ID
    avatar: '', // 对方头像
    name: '', // 对方昵称
    messages: [], // 消息列表 { messageId, from, content, time, read }
    input: '', // 输入框内容
    anchor: '', // 消息列表滚动到 id 与之相同的元素的位置
    keyboardHeight: 0, // 键盘当前高度(px)
    loading: false, // 是否正在加载更多消息
    hasMore: true, // 是否还有更多消息
    page: 1, // 当前页码
  },

  /** 生命周期函数--监听页面加载 */
  onLoad(options) {
    const { orderId, userId } = options;
    this.setData({ orderId, userId });
    
    // 监听消息列表页面传递的数据
    this.getOpenerEventChannel().on('update', this.update);
    
    // 监听新消息
    app.eventBus.on('new-message', this.handleNewMessage);
    
    // 如果没有从消息列表页面获取到数据，则直接获取聊天历史
    if (!this.data.messages || this.data.messages.length === 0) {
      this.fetchChatHistory(orderId, 1, true);
    }
  },

  /** 生命周期函数--监听页面初次渲染完成 */
  onReady() {},

  /** 生命周期函数--监听页面显示 */
  onShow() {},

  /** 生命周期函数--监听页面隐藏 */
  onHide() {},

  /** 生命周期函数--监听页面卸载 */
  onUnload() {
    app.eventBus.off('update', this.update);
    app.eventBus.off('new-message', this.handleNewMessage);
  },

  /** 页面相关事件处理函数--监听用户下拉动作 */
  onPullDownRefresh() {
    // 下拉刷新获取最新消息
    this.fetchChatHistory(this.data.orderId, 1, true);
  },

  /** 页面上拉触底事件的处理函数 */
  onReachBottom() {
    // 上拉加载更多历史消息
    if (!this.data.loading && this.data.hasMore) {
      this.fetchChatHistory(this.data.orderId, this.data.page + 1, false);
    }
  },

  /** 用户点击右上角分享 */
  onShareAppMessage() {},

  /** 更新数据 */
  update({ userId, avatar, name, messages, orderId }) {
    this.setData({ 
      userId, 
      avatar, 
      name, 
      messages: [...messages],
      orderId: orderId || this.data.orderId 
    });
    wx.nextTick(this.scrollToBottom);
  },

  /** 处理新消息 */
  handleNewMessage(data) {
    const { order_id, message } = data;
    
    if (order_id === this.data.orderId) {
      const messages = [...this.data.messages, message];
      this.setData({ messages });
      wx.nextTick(this.scrollToBottom);
    }
  },

  /** 获取聊天历史 */
  fetchChatHistory(orderId, page = 1, refresh = false) {
    if (this.data.loading || (!refresh && !this.data.hasMore)) return;
    
    this.setData({ loading: true });
    
    getChatHistory(orderId, page).then(res => {
      if (res.statusCode === 200) {
        const { data } = res;
        // 检查返回数据结构，兼容不同格式
        let messages, pagination;
        
        // 处理后端返回 {code: 200, data: Array, message: "..."} 的格式
        if (data && Array.isArray(data.data)) {
          messages = data.data;
          pagination = data.pagination || { current_page: page, total_pages: page };
        } else {
          // 原有数据结构处理
          messages = data.messages || data;
          pagination = data.pagination || { current_page: page, total_pages: page };
        }
        
        let newMessages = [];
        
        if (refresh) {
          // 刷新模式，替换所有消息
          newMessages = Array.isArray(messages) ? messages : [];
          this.setData({ page: 1 });
        } else {
          // 加载更多模式，追加到现有消息
          newMessages = [...this.data.messages, ...(Array.isArray(messages) ? messages : [])];
          this.setData({ page });
        }
        
        this.setData({
          messages: newMessages,
          hasMore: pagination.current_page < pagination.total_pages,
          loading: false
        });
        
        // 如果是刷新模式，滚动到底部
        if (refresh) {
          wx.nextTick(this.scrollToBottom);
        }
      } else {
        this.setData({ loading: false });
        wx.showToast({ title: '获取聊天历史失败', icon: 'none' });
      }
    }).catch(err => {
      console.error('获取聊天历史失败', err);
      this.setData({ loading: false });
      wx.showToast({ title: '获取聊天历史失败', icon: 'none' });
    }).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  /** 处理唤起键盘事件 */
  handleKeyboardHeightChange(event) {
    const { height } = event.detail;
    if (!height) return;
    this.setData({ keyboardHeight: height });
    wx.nextTick(this.scrollToBottom);
  },

  /** 处理收起键盘事件 */
  handleBlur() {
    this.setData({ keyboardHeight: 0 });
  },

  /** 处理输入事件 */
  handleInput(event) {
    this.setData({ input: event.detail.value });
  },

  /** 发送消息 */
  sendMessage() {
    const { orderId, messages, input: content, userId } = this.data;
    if (!content) return;
    
    // 创建临时消息对象
    const tempMessage = { 
      id: Date.now(), // 临时ID
      content, 
      time: Date.now(), 
      sender_role: 'user', // 用户发送的消息
      read: true 
    };
    
    // 更新本地消息列表
    const newMessages = [...messages, tempMessage];
    this.setData({ 
      input: '', 
      messages: newMessages 
    });
    
    wx.nextTick(this.scrollToBottom);
    
    // 使用真实API发送消息
    sendMessage(orderId, content, userId, 'therapist').then(res => {
      if (res.statusCode === 200) {
        // 消息发送成功，可以更新消息状态
        const { message } = res.data;
        // 替换临时消息为服务器返回的消息
        const updatedMessages = newMessages.map(msg => 
          msg.id === tempMessage.id ? message : msg
        );
        this.setData({ messages: updatedMessages });
      } else {
        // 消息发送失败，显示错误提示
        wx.showToast({ title: '消息发送失败', icon: 'none' });
        // 可以选择从消息列表中移除临时消息
      }
    }).catch(err => {
      console.error('发送消息失败', err);
      wx.showToast({ title: '消息发送失败', icon: 'none' });
    });
  },

  /** 消息列表滚动到底部 */
  scrollToBottom() {
    this.setData({ anchor: 'bottom' });
  },
});
