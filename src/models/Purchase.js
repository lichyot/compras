const AppError = require('../utils/AppError');

class Purchase {
  constructor({ id, userId, items, total, status = 'CONCLUIDA', createdAt }) {
    this.id = id;
    this.userId = userId;
    // items: [{ productId, productName, unitPrice, quantity, subtotal }]
    this.items = items;
    this.total = total;
    this.status = status;
    this.createdAt = createdAt || new Date().toISOString();
  }

  static validateItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError('items deve ser uma lista com ao menos um produto', 400);
    }
    const errors = [];
    const seen = new Set();
    items.forEach((item, i) => {
      if (!item || !Number.isInteger(item.productId) || item.productId <= 0) {
        errors.push(`items[${i}].productId deve ser um inteiro positivo`);
      }
      if (!item || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        errors.push(`items[${i}].quantity deve ser um inteiro positivo`);
      }
      if (item && seen.has(item.productId)) {
        errors.push(`items[${i}].productId ${item.productId} está duplicado`);
      }
      if (item) seen.add(item.productId);
    });
    if (errors.length) throw new AppError('Itens da compra inválidos', 400, errors);
  }

  static calculateTotal(items) {
    return Math.round(items.reduce((sum, i) => sum + i.subtotal, 0) * 100) / 100;
  }
}

module.exports = Purchase;
