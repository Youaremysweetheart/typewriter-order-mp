// pages/mine/mine.js
const app = getApp();

Page({
  data: {
    userInfo: {},
    balance: 0
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    // 刷新余额
    this.setData({
      balance: app.globalData.balance.toFixed(2)
    });
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.globalData.userInfo || {};
    const balance = app.globalData.balance || 0;
    
    this.setData({
      userInfo: userInfo,
      balance: balance.toFixed(2)
    });
  },

  // 处理登录
  handleLogin() {
    const that = this;
    
    // 如果已登录，不做处理
    if (app.globalData.userInfo && app.globalData.userInfo.nickName) {
      return;
    }

    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        app.globalData.userInfo = res.userInfo;
        that.setData({
          userInfo: res.userInfo
        });
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
      },
      fail: () => {
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },

  // 充值
  handleRecharge() {
    wx.showModal({
      title: '充值',
      content: '模拟充值功能，实际项目中需对接支付接口',
      confirmText: '充值100元',
      success: (res) => {
        if (res.confirm) {
          // 模拟充值
          app.globalData.balance += 100;
          this.setData({
            balance: app.globalData.balance.toFixed(2)
          });
          
          wx.showToast({
            title: '充值成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 跳转到订单页
  goToOrders() {
    wx.switchTab({
      url: '/pages/orders/orders'
    });
  },

  // 即将推出
  showComingSoon() {
    wx.showToast({
      title: '功能即将推出',
      icon: 'none'
    });
  }
});