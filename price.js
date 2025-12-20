// utils/price.js

/**
 * 计算打印总价
 * @param {number} unitPrice - 单价
 * @param {number} copies - 份数
 * @param {number} pages - 页数
 * @returns {number} 总价
 */
function calculateTotalPrice(unitPrice, copies = 1, pages = 1) {
  const total = unitPrice * copies * pages;
  return parseFloat(total.toFixed(2));
}

/**
 * 格式化金额显示
 * @param {number} amount - 金额
 * @returns {string} 格式化后的金额
 */
function formatPrice(amount) {
  return `¥${parseFloat(amount).toFixed(2)}`;
}

/**
 * 验证金额
 * @param {number} amount - 金额
 * @returns {boolean} 是否有效
 */
function validatePrice(amount) {
  return typeof amount === 'number' && amount > 0 && !isNaN(amount);
}

module.exports = {
  calculateTotalPrice,
  formatPrice,
  validatePrice
};