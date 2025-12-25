// app.js
App({
  globalData: {
    userInfo: null,
    balance: 100.00, // mock余额
    orders: [] // 订单列表
  },

  onLaunch() {
    // 初始化mock订单数据
    this.initMockOrders();
  },

  initMockOrders() {
    this.globalData.orders = [
      {
        id: 'ORDER202412200001',
        content: '这是一段测试文字内容，用于打字机打印...',
        fileName: '文字内容',
        printType: '打字机文字打印',
        copies: 2,
        pages: 1,
        unitPrice: 5.00,
        totalAmount: 10.00,
        deliveryType: '到店自取',
        remark: '请尽快打印',
        status: 'ready',
        createTime: '2024-12-20 10:30',
        payTime: '2024-12-20 10:31',
        printTime: '2024-12-20 10:35',
        readyTime: '2024-12-20 10:40'
      },
      {
        id: 'ORDER202412190001',
        content: '',
        fileName: '项目报告.docx',
        printType: '打字机文字打印',
        copies: 1,
        pages: 5,
        unitPrice: 5.00,
        totalAmount: 5.00,
        deliveryType: '配送上门',
        deliveryAddress: '北京市朝阳区xxx街道xxx号',
        remark: '',
        status: 'finished',
        createTime: '2024-12-19 14:20',
        payTime: '2024-12-19 14:21',
        printTime: '2024-12-19 14:25',
        readyTime: '2024-12-19 14:30',
        finishTime: '2024-12-19 15:00'
      }
    ];
  },

  // 创建订单
  createOrder(orderData) {
    const orderId = 'ORDER' + Date.now();
    const order = {
      id: orderId,
      ...orderData,
      status: 'unpaid',
      createTime: this.formatTime(new Date())
    };
    this.globalData.orders.unshift(order);
    return order;
  },

  // 支付订单
  payOrder(orderId) {
    const order = this.globalData.orders.find(o => o.id === orderId);
    if (order) {
      order.status = 'paid';
      order.payTime = this.formatTime(new Date());
      this.globalData.balance -= order.totalAmount;
    }
    return order;
  },

  // 获取订单
  getOrder(orderId) {
    return this.globalData.orders.find(o => o.id === orderId);
  },

  // 格式化时间
  formatTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }
});