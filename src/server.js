const config = require('./config');
const { seed } = require('./database/memoryDb');
const { createLogger } = require('./utils/logger');

const logger = createLogger('SERVER');

seed();
const app = require('./app');

const server = app.listen(config.port, () => {
  logger.info(`API de Compras rodando em http://localhost:${config.port}`);
  logger.info(`Swagger disponível em http://localhost:${config.port}/api-docs`);
  logger.info(`Health check em http://localhost:${config.port}/health`);
});

function shutdown(signal) {
  logger.info(`Sinal ${signal} recebido, encerrando servidor`);
  server.close(() => {
    logger.info('Servidor encerrado');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => logger.error('Promise rejeitada sem tratamento', { reason: String(reason) }));
process.on('uncaughtException', (err) => {
  logger.error('Exceção não capturada', { message: err.message, stack: err.stack });
  process.exit(1);
});
