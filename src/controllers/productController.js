const { Router } = require('express');
const productService = require('../services/productService');
const authMiddleware = require('../middlewares/authMiddleware');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:Product');
const router = Router();

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('id deve ser um inteiro positivo', 400);
  return id;
};

// Listar produtos (público)
router.get('/products', (req, res) => {
  logger.info('GET /products', { requestId: req.requestId });
  res.status(200).json(productService.list());
});

// Detalhar produto (público)
router.get('/products/:id', (req, res) => {
  logger.info('GET /products/:id', { requestId: req.requestId, id: req.params.id });
  res.status(200).json(productService.getById(parseId(req.params.id)));
});

// Cadastrar produto (autenticado)
router.post('/products', authMiddleware, (req, res) => {
  logger.info('POST /products', { requestId: req.requestId, userId: req.user.id });
  res.status(201).json(productService.create(req.body));
});

module.exports = router;
