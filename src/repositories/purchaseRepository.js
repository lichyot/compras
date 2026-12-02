const { db, nextId } = require('../database/memoryDb');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY:Purchase');

const toModel = (row) => (row ? new Purchase(row) : null);

module.exports = {
  findByUserId(userId) {
    logger.debug('Listando compras do usuário', { userId });
    return db.purchases.filter((p) => p.userId === userId).map(toModel);
  },

  findById(id) {
    logger.debug('Buscando compra por id', { id });
    return toModel(db.purchases.find((p) => p.id === id));
  },

  create({ userId, items, total, status }) {
    const row = { id: nextId('purchases'), userId, items, total, status: status || 'CONCLUIDA', createdAt: new Date().toISOString() };
    db.purchases.push(row);
    logger.info('Compra persistida', { id: row.id, userId, total });
    return toModel(row);
  },
};
