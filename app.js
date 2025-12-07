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
    // 暂时注释WebSocket连接，使用HTTP API进行消息通信
    // this.connect();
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
    // 暂时注释WebSocket连接，使用HTTP API进行消息通信
    console.log('WebSocket功能已暂时禁用，使用HTTP API进行消息通信');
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
