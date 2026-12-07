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

// Lê um parâmetro de paginação da query string; ausente → valor padrão
const parsePaginationParam = (value, name, fallback, max = Infinity) => {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (value === '' || !Number.isInteger(n) || n <= 0 || n > max) {
    const limite = max === Infinity ? '' : ` entre 1 e ${max}`;
    throw new AppError(`${name} deve ser um inteiro positivo${limite}`, 400);
  }
  return n;
};

// Listar produtos com paginação (público)
router.get('/products', (req, res) => {
  const page = parsePaginationParam(req.query.page, 'page', 1);
  const limit = parsePaginationParam(req.query.limit, 'limit', productService.DEFAULT_LIMIT, productService.MAX_LIMIT);
  logger.info('GET /products', { requestId: req.requestId, page, limit });
  res.status(200).json(productService.list({ page, limit }));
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
