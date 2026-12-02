const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:Docs');
const router = Router();

router.get('/api-docs.json', (req, res) => {
  logger.debug('Servindo especificação Swagger em JSON');
  res.status(200).json(swaggerDocument);
});

router.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de Compras - Docs' }));

module.exports = router;
