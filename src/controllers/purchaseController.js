const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const authMiddleware = require('../middlewares/authMiddleware');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:Purchase');
const router = Router();

// Todas as rotas de compras exigem autenticação
router.use('/purchases', authMiddleware);

// Realizar compra
router.post('/purchases', (req, res) => {
  logger.info('POST /purchases', { requestId: req.requestId, userId: req.user.id });
  res.status(201).json(purchaseService.checkout(req.user.id, req.body));
});

// Listar compras do usuário autenticado
router.get('/purchases', (req, res) => {
  logger.info('GET /purchases', { requestId: req.requestId, userId: req.user.id });
  res.status(200).json(purchaseService.listByUser(req.user.id));
});

// Detalhar compra do usuário autenticado
router.get('/purchases/:id', (req, res) => {
  logger.info('GET /purchases/:id', { requestId: req.requestId, userId: req.user.id, id: req.params.id });
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('id deve ser um inteiro positivo', 400);
  res.status(200).json(purchaseService.getById(req.user.id, id));
});

module.exports = router;
