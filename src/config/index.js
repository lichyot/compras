module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'compras-api-secret-dev',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  log: {
    level: process.env.LOG_LEVEL || 'debug',
    toFile: process.env.LOG_TO_FILE !== 'false',
  },
};
