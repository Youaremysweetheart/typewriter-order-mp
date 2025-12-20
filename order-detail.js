// pages/order-detail/order-detail.js
const app = getApp();
const { orderStatusConfig } = require('../../utils/mock.js');

Page({
  data: {
    order: null,
    statusConfig: orderStatusConfig,
    statusIcons: {
      unpaid: '⏳',
      paid: '✅',
      printing: '🖨️',
      ready: '📦',
      delivering: '🚚',
      finished: '✨'
    },
    currentStep: 1
  },

  onLoad(options) {
    const orderId = options.id;
    if (orderId) {
      this.loadOrderDetail(orderId);
    }
  },

  // 加载订单详情
  loadOrderDetail(orderId) {
    const order = app.getOrder(orderId);
    
    if (order) {
      // 计算当前步骤
      let currentStep = 1;
      if (order.status === 'paid') currentStep = 1;
      else if (order.status === 'printing') currentStep = 2;
      else if (order.status === 'ready' || order.status === 'delivering') currentStep = 3;
      else if (order.status === 'finished') currentStep = 4;

      this.setData({
        order: order,
        currentStep: currentStep
      });
    } else {
      this.setData({
        order: null
      });
    }
  },

  // 返回
  goBack() {
    wx.navigateBack({
      delta: 1
    });
  }
});