const { db, nextId } = require('../database/memoryDb');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY:User');

const toModel = (row) => (row ? new User(row) : null);

module.exports = {
  findByEmail(email) {
    logger.debug('Buscando usuário por email', { email });
    const row = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    return toModel(row);
  },

  findById(id) {
    logger.debug('Buscando usuário por id', { id });
    return toModel(db.users.find((u) => u.id === id));
  },

  create({ name, email, passwordHash }) {
    const row = { id: nextId('users'), name, email, passwordHash, createdAt: new Date().toISOString() };
    db.users.push(row);
    logger.info('Usuário persistido', { id: row.id, email });
    return toModel(row);
  },
};
