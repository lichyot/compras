const { expect } = require('chai');
const request = require('../helpers/request');
const { obterToken } = require('../helpers/login');
const { validarContrato } = require('../helpers/asserts');
const dados = require('../fixtures/products.json');

describe('Produtos', () => {
  let token;

  before(async () => {
    token = await obterToken();
  });

  describe('GET /products', () => {
    it('CT08 - Deve retornar 200 com a lista de produtos', async () => {
      const resposta = await request().get('/products');
      validarContrato(resposta, { caminho: '/products', metodo: 'get', status: 200 });
    });
  });

  describe('POST /products', () => {
    const contrato = { caminho: '/products', metodo: 'post' };

    it('CT09 - Deve retornar 201 ao cadastrar um produto válido', async () => {
      const resposta = await request()
        .post('/products')
        .set('Authorization', `Bearer ${token}`)
        .send(dados.novoProduto);
      validarContrato(resposta, { ...contrato, status: 201 });
      expect(resposta.body.name).to.equal(dados.novoProduto.name);
    });

    it('CT10 - Deve retornar 400 quando o corpo estiver vazio', async () => {
      const resposta = await request()
        .post('/products')
        .set('Authorization', `Bearer ${token}`)
        .send(dados.produtoVazio);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT11 - Deve retornar 401 sem token de autenticação', async () => {
      const resposta = await request().post('/products').send(dados.novoProduto);
      validarContrato(resposta, { ...contrato, status: 401 });
    });
  });

  describe('GET /products/{id}', () => {
    const contrato = { caminho: '/products/{id}', metodo: 'get' };

    it('CT12 - Deve retornar 200 com o produto existente', async () => {
      const resposta = await request().get(`/products/${dados.idExistente}`);
      validarContrato(resposta, { ...contrato, status: 200 });
      expect(resposta.body.id).to.equal(dados.idExistente);
    });

    it('CT13 - Deve retornar 400 com id inválido', async () => {
      const resposta = await request().get(`/products/${dados.idInvalido}`);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT14 - Deve retornar 404 com id inexistente', async () => {
      const resposta = await request().get(`/products/${dados.idInexistente}`);
      validarContrato(resposta, { ...contrato, status: 404 });
    });
  });
});
