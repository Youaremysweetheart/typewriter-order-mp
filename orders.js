// pages/orders/orders.js
const app = getApp();
const { orderStatusConfig } = require('../../utils/mock.js');

Page({
  data: {
    orders: [],
    statusConfig: orderStatusConfig
  },

  onLoad() {
    this.loadOrders();
  },

  onShow() {
    // 每次显示页面时刷新订单列表
    this.loadOrders();
  },

  // 加载订单列表
  loadOrders() {
    const orders = app.globalData.orders || [];
    this.setData({
      orders: orders
    });
  },

  // 跳转到订单详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${id}`
    });
  },

  // 跳转到打印页
  goToPrint() {
    wx.switchTab({
      url: '/pages/print/print'
    });
  }
});