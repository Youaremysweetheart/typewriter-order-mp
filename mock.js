// utils/mock.js

// 打印店信息
const storeInfo = {
  name: '云打印工作室',
  description: '专业文字打印服务，支持多种格式文件打印',
  address: '北京市朝阳区创业大街123号',
  phone: '010-12345678',
  workTime: '周一至周日 9:00-21:00'
};

// 打印类型配置
const printTypes = [
  {
    id: 'typewriter',
    name: '打字机文字打印',
    icon: '🖨️',
    unitPrice: 5.00,
    description: '适合文字内容打印'
  }
];

// 订单状态配置
const orderStatusConfig = {
  unpaid: {
    text: '未支付',
    color: '#999',
    steps: []
  },
  paid: {
    text: '已下单',
    color: '#1296db',
    steps: ['下单成功', '等待打印', '', '']
  },
  printing: {
    text: '正在打印',
    color: '#1296db',
    steps: ['下单成功', '正在打印', '', '']
  },
  ready: {
    text: '可取件',
    color: '#52c41a',
    steps: ['下单成功', '打印完成', '可取件', '']
  },
  delivering: {
    text: '正在配送',
    color: '#faad14',
    steps: ['下单成功', '打印完成', '配送中', '']
  },
  finished: {
    text: '已完成',
    color: '#52c41a',
    steps: ['下单成功', '打印完成', '已取件', '完成']
  }
};

// 模拟支付
function mockPay(orderId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        orderId: orderId,
        payTime: new Date().toISOString()
      });
    }, 1500); // 模拟支付耗时1.5秒
  });
}

// 模拟文件上传
function mockUpload(file) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        fileName: file.name || '未命名文件',
        fileSize: file.size || 0,
        fileUrl: file.path || ''
      });
    }, 1000);
  });
}

module.exports = {
  storeInfo,
  printTypes,
  orderStatusConfig,
  mockPay,
  mockUpload
};