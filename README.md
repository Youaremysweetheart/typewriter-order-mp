# 打印下单小程序 - 前端代码交付文档

## 1. 项目概况

* **当前进度**：UI 交互全通，逻辑目前走的是本地 Mock 数据，需要对接真实 API。
* **运行方式**：直接用微信开发者工具打开项目根目录即可。
* **AppID**：目前用的测试号（需要替换为正式 AppID）

---

## 2. 目录结构说明

大部分是标准小程序结构，重点关注以下几个位置：

```
├── images/             # TabBar 图标资源
├── pages/
│   ├── home/          # 主页
│   ├── print/         # [核心] 下单页，包含文件上传、表单提交逻辑
│   ├── orders/        # 订单列表页
│   ├── order-detail/  # 订单详情页
│   └── mine/          # 个人中心（登录、充值入口）
├── utils/
│   ├── mock.js        # ⚠️ 所有的假数据都在这，对接时需要废弃
│   └── price.js       # 前端算价逻辑（仅作展示，实际金额建议以后端为准）
├── app.js             # 全局变量 globalData 在这里
├── app.json           # 全局配置（含 TabBar）
└── app.wxss           # 全局样式
```

---

## 3. 🚧 需要后端提供的接口列表

我把需要对接的地方都整理好了，建议优先通过以下接口进行联调：

### A. 用户体系

| 接口描述 | 建议路径 | 说明 |
|---------|---------|------|
| 微信登录 | `/api/login` | 接收 code，返回 token 和用户信息 |
| 获取余额 | `/api/user/balance` | 个人中心展示用 |
| 充值/支付 | `/api/pay/create` | 微信支付统一下单，返回支付参数 |

### B. 核心业务（打印下单）

#### 1. 文件上传

* **路径**：`/api/upload`
* **方式**：POST (multipart/form-data)
* **说明**：小程序端使用 `wx.uploadFile`，name 为 `file`。

**请求示例**：
```javascript
wx.uploadFile({
  url: 'https://your-api.com/api/upload',
  filePath: tempFilePath,
  name: 'file',
  success: (res) => {
    // 期望返回：{ code: 200, data: { fileUrl: "https://..." } }
  }
})
```

#### 2. 创建订单

这是目前前端提交的数据结构，你看是否需要调整：

```javascript
// POST /api/order/create
{
  "content": "文字内容（如果是文字输入）",
  "fileUrl": "https://...",        // 上传后返回的文件地址
  "fileName": "复习资料.pdf",
  "printType": "打字机文字打印",
  "copies": 2,                      // 份数
  "pages": 5,                       // 页数
  "unitPrice": 5.00,                // 单价
  "totalAmount": 50.00,             // 总金额
  "deliveryType": "到店自取",       // 或 "配送上门"
  "deliveryAddress": "北京市...",   // 配送地址（如果是配送）
  "remark": "备注信息"              // 可选
}
```

**期望返回**：
```javascript
{
  "code": 200,
  "message": "success",
  "data": {
    "orderId": "ORDER202412200001",
    "status": "unpaid"
  }
}
```

#### 3. 支付订单

```javascript
// POST /api/order/pay
{
  "orderId": "ORDER202412200001"
}
```

**期望返回（微信支付参数）**：
```javascript
{
  "code": 200,
  "data": {
    "timeStamp": "1234567890",
    "nonceStr": "xxx",
    "package": "prepay_id=xxx",
    "signType": "RSA",
    "paySign": "xxx"
  }
}
```

### C. 订单管理

| 接口描述 | 建议路径 | 参数 | 说明 |
|---------|---------|------|------|
| 订单列表 | `/api/order/list` | `page`, `pageSize` | 支持分页 |
| 订单详情 | `/api/order/detail` | `orderId` | 返回完整订单信息 |

**订单列表返回示例**：
```javascript
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "ORDER202412200001",
        "fileName": "测试文件.docx",
        "printType": "打字机文字打印",
        "copies": 2,
        "pages": 5,
        "unitPrice": 5.00,
        "totalAmount": 50.00,
        "deliveryType": "到店自取",
        "status": "paid",              // unpaid/paid/printing/ready/delivering/finished
        "createTime": "2024-12-20 10:30:00",
        "payTime": "2024-12-20 10:31:00"
      }
    ],
    "total": 10
  }
}
```

---

## 4. 📍 前端 Mock 逻辑位置（接手必读）

为了方便你替换接口，我在代码里标记了关键位置：

### 登录逻辑
* **位置**：`pages/mine/mine.js` → `handleLogin` 方法
* **现状**：目前直接把用户信息写死在 globalData 了，需要改为调用 `wx.login`。
* **行数**：第 35-52 行

**需要改成的代码示例**：
```javascript
// 1. 先获取微信登录 code
wx.login({
  success: (res) => {
    const code = res.code;
    // 2. 发送 code 到后端换取 token
    wx.request({
      url: 'https://your-api.com/api/login',
      method: 'POST',
      data: { code: code },
      success: (res) => {
        // 3. 保存 token 和用户信息
        wx.setStorageSync('token', res.data.token);
        app.globalData.userInfo = res.data.userInfo;
      }
    });
  }
});
```

### 下单逻辑
* **位置**：`pages/print/print.js` → `submitOrder` 方法
* **现状**：目前是 setTimeout 模拟成功，需要改为 `wx.request` 提交 JSON。
* **行数**：第 120-170 行

**需要改成的代码示例**：
```javascript
wx.request({
  url: 'https://your-api.com/api/order/create',
  method: 'POST',
  header: {
    'Authorization': 'Bearer ' + wx.getStorageSync('token')
  },
  data: orderData,
  success: (res) => {
    if (res.data.code === 200) {
      // 订单创建成功，跳转支付
      this.payOrder(res.data.data.orderId);
    }
  }
});
```

### 支付模拟
* **位置**：`pages/print/print.js` → `mockPay` 和 `utils/mock.js`
* **现状**：模拟的弹窗，对接时需要换成 `wx.requestPayment`。

**需要改成的代码示例**：
```javascript
// 1. 先调用后端生成支付参数
wx.request({
  url: 'https://your-api.com/api/order/pay',
  method: 'POST',
  data: { orderId: orderId },
  success: (res) => {
    // 2. 调起微信支付
    wx.requestPayment({
      ...res.data.data,  // 后端返回的支付参数
      success: () => {
        wx.showToast({ title: '支付成功' });
      }
    });
  }
});
```

### 文件上传
* **位置**：`pages/print/print.js` → `chooseFile` 方法
* **现状**：只是选择了文件，没有真实上传
* **行数**：第 55-82 行

**需要改成的代码示例**：
```javascript
wx.uploadFile({
  url: 'https://your-api.com/api/upload',
  filePath: file.path,
  name: 'file',
  header: {
    'Authorization': 'Bearer ' + wx.getStorageSync('token')
  },
  success: (res) => {
    const data = JSON.parse(res.data);
    // 保存文件 URL，提交订单时使用
    this.setData({
      uploadedFile: {
        fileName: file.name,
        fileUrl: data.data.fileUrl
      }
    });
  }
});
```

---

## 5. 待确认问题

- [ ] **价格计算**是前端算好传给后端，还是后端算好返回？（目前我前端写了一套算法在 `utils/price.js`）
- [ ] **微信支付**的商户号搞定了吗？需要提前申请
- [ ] **文件存储**是用 OSS 还是存服务器本地？
- [ ] **合法域名**配置好了吗？小程序的 `request` 和 `uploadFile` 都需要 HTTPS 且在白名单内
- [ ] **订单状态**的枚举值是否需要调整？（目前前端定义了 6 种状态）

---

## 6. 配置说明

### 需要在微信公众平台配置的域名

进入：微信公众平台 → 开发管理 → 开发设置 → 服务器域名

需要添加：
* **request 合法域名**：`https://your-api.com`
* **uploadFile 合法域名**：`https://your-api.com`（如果上传接口与 API 同域名）
* **downloadFile 合法域名**：`https://your-oss.com`（如果文件存储在 OSS）

---

## 7. 联调建议流程

1. **优先打通登录**：确保 token 能正常获取和存储
2. **文件上传**：测试文件上传接口，验证返回的 URL 是否可访问
3. **创建订单**：提交订单数据，检查字段是否完整
4. **支付流程**：接入微信支付（这个可能比较复杂，建议放后面）
5. **订单查询**：测试列表和详情接口

---

## 8. 常见问题

### Q1：小程序提示"不在以下 request 合法域名列表中"
**A**：需要在微信公众平台配置服务器域名，且必须是 HTTPS。

### Q2：如何调试接口？
**A**：开发者工具 → 详情 → 本地设置 → 勾选"不校验合法域名"（仅开发时使用）

### Q3：token 怎么传？
**A**：建议放在 header 中：`Authorization: Bearer <token>`

### Q4：文件上传失败？
**A**：检查后端是否支持 `multipart/form-data`，字段名是否为 `file`

---

## 9. 联系方式

* **前端负责人**：[你的名字]
* **微信/邮箱**：[你的联系方式]

有问题随时沟通！🤝

---

## 💡 给后端发微信/钉钉时的"人话"版本

> "兄弟/大佬，打印小程序的前端代码我推上去了（或者发压缩包了）。
> 
> 目前页面和交互都跑通了，数据全是 Mock 的。
> 
> 重点看下 **README.md**，里面我列了需要的接口字段。
> 
> 核心就三个部分：
> * **登录**（拿 Token）
> * **上传文件**（返回 URL）
> * **下单**（提交 JSON）
> 
> 你先把接口文档或者 Swagger 地址发我，我这就把 Mock 数据替掉，随时可以联调。🤝"