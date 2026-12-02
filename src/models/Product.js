const AppError = require('../utils/AppError');

class Product {
  constructor({ id, name, description = '', price, stock, createdAt }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = Number(price);
    this.stock = Number(stock);
    this.createdAt = createdAt || new Date().toISOString();
  }

  static validate({ name, price, stock } = {}) {
    const errors = [];
    if (!name || typeof name !== 'string' || !name.trim()) errors.push('name é obrigatório');
    if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
      errors.push('price deve ser um número maior que zero');
    }
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push('stock deve ser um inteiro maior ou igual a zero');
    }
    if (errors.length) throw new AppError('Dados do produto inválidos', 400, errors);
  }
}

module.exports = Product;
