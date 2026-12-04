const request = require('../helpers/request');
const { validarContrato } = require('../helpers/asserts');

describe('Health', () => {
  describe('GET /health', () => {
    it('CT01 - Deve retornar 200 com o status da API', async () => {
      const resposta = await request().get('/health');
      validarContrato(resposta, { caminho: '/health', metodo: 'get', status: 200 });
    });
  });
});
