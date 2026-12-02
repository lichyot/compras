const fs = require('fs');
const path = require('path');
const config = require('../config');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const currentLevel = LEVELS[config.log.level] ?? LEVELS.debug;
const logDir = path.resolve(__dirname, '..', '..', 'logs');
const logFile = path.join(logDir, 'app.log');

if (config.log.toFile && !fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function write(level, layer, message, meta) {
  if (LEVELS[level] < currentLevel) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    layer,
    message,
    ...(meta && Object.keys(meta).length ? { meta } : {}),
  };

  const metaStr = entry.meta ? ` ${JSON.stringify(entry.meta)}` : '';
  const line = `[${entry.timestamp}] [${entry.level}] [${layer}] ${message}${metaStr}`;
  const out = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  out(line);

  if (config.log.toFile) {
    fs.appendFile(logFile, JSON.stringify(entry) + '\n', () => {});
  }
}

/**
 * Cria um logger associado a uma camada da aplicação
 * (SERVER, CONTROLLER, MIDDLEWARE, SERVICE, REPOSITORY, DATABASE...).
 */
function createLogger(layer) {
  return {
    debug: (msg, meta) => write('debug', layer, msg, meta),
    info: (msg, meta) => write('info', layer, msg, meta),
    warn: (msg, meta) => write('warn', layer, msg, meta),
    error: (msg, meta) => write('error', layer, msg, meta),
  };
}

module.exports = { createLogger };
