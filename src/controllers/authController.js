const { Router } = require('express');
const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:Auth');
const router = Router();

// Cadastro de usuário
router.post('/auth/register', asyncHandler(async (req, res) => {
  logger.info('POST /auth/register', { requestId: req.requestId });
  const user = await authService.register(req.body);
  res.status(201).json(user);
}));

// Login de usuário
router.post('/auth/login', asyncHandler(async (req, res) => {
  logger.info('POST /auth/login', { requestId: req.requestId });
  const result = await authService.login(req.body);
  res.status(200).json(result);
}));

module.exports = router;
