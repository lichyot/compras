const Product = require('../models/Product');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:Product');

module.exports = {
  list() {
    logger.debug('Listando produtos');
    return productRepository.findAll();
  },

  getById(id) {
    const product = productRepository.findById(id);
    if (!product) {
      logger.warn('Produto não encontrado', { id });
      throw new AppError('Produto não encontrado', 404);
    }
    return product;
  },

  create(data = {}) {
    logger.info('Criando produto', { name: data.name });
    Product.validate(data);
    const product = productRepository.create({
      name: data.name.trim(),
      description: data.description,
      price: Math.round(data.price * 100) / 100,
      stock: data.stock,
    });
    logger.info('Produto criado', { id: product.id });
    return product;
  },
};
