const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:Auth');

module.exports = function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn('Requisição sem token Bearer', { method: req.method, path: req.originalUrl });
    return next(new AppError('Token de autenticação não informado', 401));
  }

  try {
    const payload = authService.verifyToken(token);
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    logger.debug('Token validado', { userId: req.user.id });
    return next();
  } catch (err) {
    return next(err);
  }
};
