// pages/print/print.js
const app = getApp();
const { calculateTotalPrice } = require('../../utils/price.js');
const { mockPay } = require('../../utils/mock.js');

Page({
  data: {
    // 内容类型
    contentType: 'text', // text | file
    textContent: '',
    uploadedFile: null,

    // 打印参数
    printType: '打字机文字打印',
    copies: 1,
    pages: 1,
    unitPrice: 5.00,
    remark: '',

    // 取件方式
    deliveryType: 'pickup', // pickup | delivery
    deliveryAddress: '',

    // 价格
    totalAmount: 5.00,

    // 状态
    submitting: false,
    loading: false,
    loadingText: ''
  },

  onLoad(options) {
    this.calculatePrice();
  },

  // 切换内容类型
  switchContentType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      contentType: type
    });
  },

  // 文字输入
  onTextInput(e) {
    this.setData({
      textContent: e.detail.value
    });
  },

  // 选择文件
  chooseFile() {
    const that = this;
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      success(res) {
        const file = res.tempFiles[0];
        
        // 检查文件大小
        if (file.size > 10 * 1024 * 1024) {
          wx.showToast({
            title: '文件大小不能超过10MB',
            icon: 'none'
          });
          return;
        }

        // 检查文件类型
        const fileName = file.name || '';
        const ext = fileName.split('.').pop().toLowerCase();
        const allowedTypes = ['doc', 'docx', 'pdf', 'jpg', 'jpeg', 'png'];
        
        if (!allowedTypes.includes(ext)) {
          wx.showToast({
            title: '不支持的文件格式',
            icon: 'none'
          });
          return;
        }

        // 格式化文件大小
        const fileSize = file.size < 1024 * 1024 
          ? (file.size / 1024).toFixed(2) + 'KB'
          : (file.size / 1024 / 1024).toFixed(2) + 'MB';

        that.setData({
          uploadedFile: {
            fileName: file.name,
            fileSize: fileSize,
            path: file.path
          }
        });

        wx.showToast({
          title: '文件选择成功',
          icon: 'success'
        });
      }
    });
  },

  // 移除文件
  removeFile() {
    this.setData({
      uploadedFile: null
    });
  },

  // 减少份数
  decreaseCopies() {
    if (this.data.copies > 1) {
      this.setData({
        copies: this.data.copies - 1
      }, () => {
        this.calculatePrice();
      });
    }
  },

  // 增加份数
  increaseCopies() {
    if (this.data.copies < 99) {
      this.setData({
        copies: this.data.copies + 1
      }, () => {
        this.calculatePrice();
      });
    }
  },

  // 页数输入
  onPagesInput(e) {
    let pages = parseInt(e.detail.value) || 1;
    if (pages < 1) pages = 1;
    if (pages > 999) pages = 999;
    
    this.setData({
      pages: pages
    }, () => {
      this.calculatePrice();
    });
  },

  // 备注输入
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    });
  },

  // 选择配送方式
  selectDelivery(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      deliveryType: type
    });
  },

  // 地址输入
  onAddressInput(e) {
    this.setData({
      deliveryAddress: e.detail.value
    });
  },

  // 计算价格
  calculatePrice() {
    const { unitPrice, copies, pages } = this.data;
    const total = calculateTotalPrice(unitPrice, copies, pages);
    this.setData({
      totalAmount: total.toFixed(2)
    });
  },

  // 表单验证
  validateForm() {
    const { contentType, textContent, uploadedFile, deliveryType, deliveryAddress } = this.data;

    // 验证内容
    if (contentType === 'text' && !textContent.trim()) {
      wx.showToast({
        title: '请输入打印内容',
        icon: 'none'
      });
      return false;
    }

    if (contentType === 'file' && !uploadedFile) {
      wx.showToast({
        title: '请选择文件',
        icon: 'none'
      });
      return false;
    }

    // 验证配送地址
    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      wx.showToast({
        title: '请输入配送地址',
        icon: 'none'
      });
      return false;
    }

    return true;
  },

  // 提交订单
  async submitOrder() {
    // 防重复提交
    if (this.data.submitting) {
      return;
    }

    // 表单验证
    if (!this.validateForm()) {
      return;
    }

    this.setData({
      submitting: true,
      loading: true,
      loadingText: '正在创建订单...'
    });

    try {
      // 构建订单数据
      const orderData = {
        content: this.data.contentType === 'text' ? this.data.textContent : '',
        fileName: this.data.contentType === 'file' ? this.data.uploadedFile.fileName : '文字内容',
        printType: this.data.printType,
        copies: this.data.copies,
        pages: this.data.pages,
        unitPrice: this.data.unitPrice,
        totalAmount: parseFloat(this.data.totalAmount),
        deliveryType: this.data.deliveryType === 'pickup' ? '到店自取' : '配送上门',
        deliveryAddress: this.data.deliveryAddress,
        remark: this.data.remark
      };

      // 创建订单
      const order = app.createOrder(orderData);

      // 模拟支付
      this.setData({
        loadingText: '正在支付...'
      });

      await mockPay(order.id);

      // 支付成功，更新订单状态
      app.payOrder(order.id);

      this.setData({
        loading: false,
        submitting: false
      });

      wx.showToast({
        title: '下单成功',
        icon: 'success',
        duration: 2000
      });

      // 跳转到订单详情
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/order-detail/order-detail?id=${order.id}`
        });
      }, 2000);

    } catch (error) {
      this.setData({
        loading: false,
        submitting: false
      });

      wx.showToast({
        title: '下单失败，请重试',
        icon: 'none'
      });
    }
  }
});