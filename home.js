// pages/home/home.js
const { storeInfo } = require('../../utils/mock.js');

Page({
  data: {
    storeInfo: {}
  },

  onLoad() {
    this.setData({
      storeInfo: storeInfo
    });
  },

  // 跳转到打印页
  goToPrint() {
    wx.switchTab({
      url: '/pages/print/print'
    });
  }
});