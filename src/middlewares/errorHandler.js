const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:Error');

function notFound(req, res, next) {
  next(new AppError(`Rota ${req.method} ${req.originalUrl} não encontrada`, 404));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON malformado no body
  if (err.type === 'entity.parse.failed') {
    logger.warn('JSON inválido no corpo da requisição', { requestId: req.requestId });
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  if (err instanceof AppError) {
    logger.warn(err.message, { requestId: req.requestId, statusCode: err.statusCode, details: err.details });
    return res.status(err.statusCode).json({ error: err.message, ...(err.details ? { details: err.details } : {}) });
  }

  logger.error('Erro inesperado', { requestId: req.requestId, message: err.message, stack: err.stack });
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

module.exports = { notFound, errorHandler };
