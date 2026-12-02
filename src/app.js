const express = require('express');
const requestLogger = require('./middlewares/requestLogger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');

const app = express();

app.disable('x-powered-by');
app.use(express.json());
app.use(requestLogger);

// As rotas e verbos são definidos dentro de cada controller
app.use(healthController);
app.use(docsController);
app.use(authController);
app.use(productController);
app.use(purchaseController);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
