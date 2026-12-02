const bcrypt = require('bcryptjs');
const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE');

/**
 * Banco de dados em memória. Os dados são perdidos ao reiniciar a aplicação.
 */
const db = {
  users: [],
  products: [],
  purchases: [],
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(table) {
  db.sequences[table] += 1;
  return db.sequences[table];
}

function seed() {
  logger.info('Populando banco em memória com dados de teste');

  const users = [
    { name: 'Alice Silva', email: 'alice@teste.com', password: '123456' },
    { name: 'Bruno Souza', email: 'bruno@teste.com', password: '123456' },
    { name: 'Carla Lima', email: 'carla@teste.com', password: '123456' },
  ];
  users.forEach((u) => {
    db.users.push({
      id: nextId('users'),
      name: u.name,
      email: u.email,
      passwordHash: bcrypt.hashSync(u.password, 8),
      createdAt: new Date().toISOString(),
    });
  });

  const products = [
    { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 27.9, stock: 50 },
    { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.49, stock: 80 },
    { name: 'Café 500g', description: 'Café torrado e moído', price: 18.9, stock: 40 },
    { name: 'Leite 1L', description: 'Leite integral UHT', price: 5.29, stock: 120 },
    { name: 'Açúcar 1kg', description: 'Açúcar refinado', price: 4.99, stock: 60 },
    { name: 'Óleo de Soja 900ml', description: 'Óleo de soja refinado', price: 7.99, stock: 0 },
  ];
  products.forEach((p) => {
    db.products.push({ id: nextId('products'), ...p, createdAt: new Date().toISOString() });
  });

  const findProduct = (id) => db.products.find((p) => p.id === id);
  const buildPurchase = (userId, items) => {
    const detailed = items.map(({ productId, quantity }) => {
      const p = findProduct(productId);
      p.stock -= quantity;
      return {
        productId,
        productName: p.name,
        unitPrice: p.price,
        quantity,
        subtotal: Math.round(p.price * quantity * 100) / 100,
      };
    });
    const total = Math.round(detailed.reduce((s, i) => s + i.subtotal, 0) * 100) / 100;
    db.purchases.push({
      id: nextId('purchases'),
      userId,
      items: detailed,
      total,
      status: 'CONCLUIDA',
      createdAt: new Date().toISOString(),
    });
  };

  buildPurchase(1, [{ productId: 1, quantity: 1 }, { productId: 2, quantity: 2 }]);
  buildPurchase(1, [{ productId: 3, quantity: 1 }]);
  buildPurchase(2, [{ productId: 4, quantity: 6 }, { productId: 5, quantity: 2 }]);

  logger.info('Seed concluído', {
    users: db.users.length,
    products: db.products.length,
    purchases: db.purchases.length,
  });
}

module.exports = { db, nextId, seed };
