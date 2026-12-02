const { Router } = require('express');
const { db } = require('../database/memoryDb');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:Health');
const router = Router();

router.get('/health', (req, res) => {
  const mem = process.memoryUsage();
  const status = {
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      status: db ? 'UP' : 'DOWN',
      users: db.users.length,
      products: db.products.length,
      purchases: db.purchases.length,
    },
    memory: {
      rssMB: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
      heapUsedMB: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
    },
  };
  logger.debug('Health check executado', { status: status.status });
  res.status(200).json(status);
});

module.exports = router;
