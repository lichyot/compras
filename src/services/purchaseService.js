const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:Purchase');

module.exports = {
  checkout(userId, { items } = {}) {
    logger.info('Iniciando realização de compra', { userId, itemCount: Array.isArray(items) ? items.length : 0 });
    Purchase.validateItems(items);

    // 1ª passada: valida existência e estoque de TODOS os itens antes de alterar qualquer dado
    const errors = [];
    const detailed = items.map(({ productId, quantity }) => {
      const product = productRepository.findById(productId);
      if (!product) {
        errors.push(`Produto ${productId} não encontrado`);
        return null;
      }
      if (product.stock < quantity) {
        errors.push(`Estoque insuficiente para "${product.name}" (disponível: ${product.stock}, solicitado: ${quantity})`);
        return null;
      }
      return {
        productId,
        productName: product.name,
        unitPrice: product.price,
        quantity,
        subtotal: Math.round(product.price * quantity * 100) / 100,
        _remaining: product.stock - quantity,
      };
    });

    if (errors.length) {
      logger.warn('Compra recusada', { userId, errors });
      throw new AppError('Não foi possível realizar a compra', 422, errors);
    }

    // 2ª passada: baixa de estoque
    detailed.forEach((item) => {
      productRepository.updateStock(item.productId, item._remaining);
      delete item._remaining;
    });

    const total = Purchase.calculateTotal(detailed);
    const purchase = purchaseRepository.create({ userId, items: detailed, total });
    logger.info('Compra realizada com sucesso', { purchaseId: purchase.id, userId, total });
    return purchase;
  },

  listByUser(userId) {
    return purchaseRepository.findByUserId(userId);
  },

  getById(userId, id) {
    const purchase = purchaseRepository.findById(id);
    if (!purchase || purchase.userId !== userId) {
      logger.warn('Compra não encontrada ou pertence a outro usuário', { userId, purchaseId: id });
      throw new AppError('Compra não encontrada', 404);
    }
    return purchase;
  },
};
