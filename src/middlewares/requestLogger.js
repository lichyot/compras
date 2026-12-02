const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:Request');
let counter = 0;

module.exports = function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  req.requestId = `${Date.now().toString(36)}-${(++counter).toString(36)}`;
  res.setHeader('X-Request-Id', req.requestId);

  logger.info('Requisição recebida', { requestId: req.requestId, method: req.method, path: req.originalUrl });

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const meta = { requestId: req.requestId, method: req.method, path: req.originalUrl, status: res.statusCode, durationMs: Math.round(durationMs * 100) / 100 };
    if (res.statusCode >= 500) logger.error('Requisição finalizada', meta);
    else if (res.statusCode >= 400) logger.warn('Requisição finalizada', meta);
    else logger.info('Requisição finalizada', meta);
  });

  next();
};
