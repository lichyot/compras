const { expect } = require('chai');
const request = require('../helpers/request');
const { obterToken } = require('../helpers/login');
const { validarContrato } = require('../helpers/asserts');
const dados = require('../fixtures/purchases.json');

describe('Compras', () => {
  let token;

  before(async () => {
    token = await obterToken();
  });

  describe('POST /purchases', () => {
    const contrato = { caminho: '/purchases', metodo: 'post' };

    it('CT15 - Deve retornar 201 ao realizar uma compra válida', async () => {
      const resposta = await request()
        .post('/purchases')
        .set('Authorization', `Bearer ${token}`)
        .send(dados.compraValida);
      validarContrato(resposta, { ...contrato, status: 201 });
      expect(resposta.body.items).to.have.lengthOf(dados.compraValida.items.length);
    });

    it('CT16 - Deve retornar 400 quando a lista de itens estiver vazia', async () => {
      const resposta = await request()
        .post('/purchases')
        .set('Authorization', `Bearer ${token}`)
        .send(dados.compraSemItens);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT17 - Deve retornar 401 sem token de autenticação', async () => {
      const resposta = await request().post('/purchases').send(dados.compraValida);
      validarContrato(resposta, { ...contrato, status: 401 });
    });

    it('CT18 - Deve retornar 422 para produto sem estoque', async () => {
      const resposta = await request()
        .post('/purchases')
        .set('Authorization', `Bearer ${token}`)
        .send(dados.compraSemEstoque);
      validarContrato(resposta, { ...contrato, status: 422 });
    });
  });

  describe('GET /purchases', () => {
    const contrato = { caminho: '/purchases', metodo: 'get' };

    it('CT19 - Deve retornar 200 com as compras do usuário autenticado', async () => {
      const resposta = await request().get('/purchases').set('Authorization', `Bearer ${token}`);
      validarContrato(resposta, { ...contrato, status: 200 });
    });

    it('CT20 - Deve retornar 401 sem token de autenticação', async () => {
      const resposta = await request().get('/purchases');
      validarContrato(resposta, { ...contrato, status: 401 });
    });
  });

  describe('GET /purchases/{id}', () => {
    const contrato = { caminho: '/purchases/{id}', metodo: 'get' };

    it('CT21 - Deve retornar 200 com uma compra do usuário', async () => {
      const resposta = await request()
        .get(`/purchases/${dados.idExistente}`)
        .set('Authorization', `Bearer ${token}`);
      validarContrato(resposta, { ...contrato, status: 200 });
      expect(resposta.body.id).to.equal(dados.idExistente);
    });

    it('CT22 - Deve retornar 400 com id inválido', async () => {
      const resposta = await request()
        .get(`/purchases/${dados.idInvalido}`)
        .set('Authorization', `Bearer ${token}`);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT23 - Deve retornar 401 sem token de autenticação', async () => {
      const resposta = await request().get(`/purchases/${dados.idExistente}`);
      validarContrato(resposta, { ...contrato, status: 401 });
    });

    it('CT24 - Deve retornar 404 com id inexistente', async () => {
      const resposta = await request()
        .get(`/purchases/${dados.idInexistente}`)
        .set('Authorization', `Bearer ${token}`);
      validarContrato(resposta, { ...contrato, status: 404 });
    });
  });
});
