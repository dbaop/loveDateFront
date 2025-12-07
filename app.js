// app.js
import config from './config.js';
import Mock from './mock/index';
import createBus from './utils/eventBus';
import { getUnreadNum } from './api/message';

if (config.isMock) {
  Mock();
}

App({
  onLaunch() {
    const updateManager = wx.getUpdateManager();

    updateManager.onCheckForUpdate((res) => {
      // console.log(res.hasUpdate)
    });

    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success(res) {
          if (res.confirm) {
            updateManager.applyUpdate();
          }
        },
      });
    });

    this.getUnreadNum();
    this.connect();
  },
  globalData: {
    userInfo: null,
    unreadNum: 0, // 未读消息数量
    socket: null, // SocketTask 对象
  },

  /** 全局事件总线 */
  eventBus: createBus(),

  /** 初始化WebSocket */
  connect() {
    // 使用真实的WebSocket连接
    const socketUrl = config.baseUrl.replace('http', 'ws') + '/ws';
    const socket = wx.connectSocket({
      url: socketUrl,
      header: {
        'content-type': 'application/json',
      },
      protocols: ['protocol1'],
      method: 'GET'
    });

    // 获取token，有就丢进请求头
    const tokenString = wx.getStorageSync('access_token');
    if (tokenString) {
      socket.onOpen(() => {
        socket.send({
          data: JSON.stringify({
            type: 'auth',
            token: tokenString
          })
        });
      });
    }

    socket.onMessage((res) => {
      const data = JSON.parse(res.data);
      if (data.type === 'message' && !data.message.read) {
        this.setUnreadNum(this.globalData.unreadNum + 1);
        // 通知消息列表页面更新
        this.eventBus.emit('new-message', data);
      }
    });

    socket.onClose((res) => {
      console.log('WebSocket连接已关闭', res);
      // 可以在这里添加重连逻辑
    });

    socket.onError((res) => {
      console.error('WebSocket连接错误', res);
    });

    this.globalData.socket = socket;
  },

  /** 获取未读消息数量 */
  getUnreadNum() {
    if (config.isMock) {
      // 如果是mock模式，使用模拟数据
      const mockFetchUnreadNum = require('./mock/chat').fetchUnreadNum;
      mockFetchUnreadNum().then(({ data }) => {
        this.globalData.unreadNum = data;
        this.eventBus.emit('unread-num-change', data);
      });
    } else {
      // 使用真实API
      getUnreadNum().then(res => {
        if (res.statusCode === 200) {
          this.globalData.unreadNum = res.data.unread_count;
          this.eventBus.emit('unread-num-change', res.data.unread_count);
        }
      }).catch(err => {
        console.error('获取未读消息数量失败', err);
      });
    }
  },

  /** 设置未读消息数量 */
  setUnreadNum(unreadNum) {
    this.globalData.unreadNum = unreadNum;
    this.eventBus.emit('unread-num-change', unreadNum);
  },
});
