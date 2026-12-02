const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:Auth');

module.exports = {
  async register({ name, email, password } = {}) {
    logger.info('Iniciando cadastro de usuário', { email });
    User.validateRegistration({ name, email, password });

    if (userRepository.findByEmail(email)) {
      logger.warn('Cadastro recusado: email já existe', { email });
      throw new AppError('Email já cadastrado', 409);
    }

    const passwordHash = await bcrypt.hash(password, 8);
    const user = userRepository.create({ name: name.trim(), email: email.toLowerCase(), passwordHash });
    logger.info('Usuário cadastrado com sucesso', { id: user.id });
    return user.toJSON();
  },

  async login({ email, password } = {}) {
    logger.info('Tentativa de login', { email });
    if (!email || !password) throw new AppError('email e password são obrigatórios', 400);

    const user = userRepository.findByEmail(email);
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) {
      logger.warn('Login falhou: credenciais inválidas', { email });
      throw new AppError('Credenciais inválidas', 401);
    }

    const token = jwt.sign({ sub: user.id, email: user.email, name: user.name }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
    logger.info('Login realizado com sucesso', { userId: user.id });
    return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user: user.toJSON() };
  },

  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (err) {
      logger.warn('Token inválido ou expirado', { reason: err.message });
      throw new AppError('Token inválido ou expirado', 401);
    }
  },
};
