const { expect } = require('chai');
const { validarSchema } = require('./schema');

/**
 * Asserções comuns a todos os testes de contrato:
 * status code esperado, Content-Type JSON e corpo aderente ao JSON Schema do Swagger.
 */
function validarContrato(resposta, { caminho, metodo, status }) {
  expect(resposta.status, 'status code').to.equal(status);
  expect(resposta.headers['content-type'], 'Content-Type').to.include('application/json');
  expect(resposta.body, 'corpo da resposta').to.not.be.empty;
  const erros = validarSchema(caminho, metodo, status, resposta.body);
  expect(erros, `Erros de JSON Schema: ${erros.join('; ')}`).to.be.empty;
}

module.exports = { validarContrato };
