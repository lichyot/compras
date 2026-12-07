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
    const contrato = { caminho: '/products', metodo: 'get' };

    it('CT08 - Deve retornar 200 com a primeira página de produtos (page=1, limit=10)', async () => {
      const resposta = await request().get('/products');
      validarContrato(resposta, { ...contrato, status: 200 });
      expect(resposta.body.pagination).to.include({ page: 1, limit: 10 });
      expect(resposta.body.data.length).to.be.at.most(10);
    });

    it('CT25 - Deve retornar 200 com a página e o limite informados', async () => {
      const { page, limit } = dados.paginacao;
      const resposta = await request().get('/products').query({ page, limit });
      validarContrato(resposta, { ...contrato, status: 200 });
      const { pagination, data } = resposta.body;
      expect(pagination).to.include({ page, limit });
      expect(pagination.totalPages).to.equal(Math.ceil(pagination.total / limit));
      expect(data.map((p) => p.id)).to.deep.equal([3, 4]);
    });

    it('CT26 - Deve retornar 200 com lista vazia para página além da última', async () => {
      const resposta = await request().get('/products').query({ page: 9999 });
      validarContrato(resposta, { ...contrato, status: 200 });
      expect(resposta.body.data).to.be.an('array').that.is.empty;
    });

    it('CT27 - Deve retornar 400 com limit acima do máximo', async () => {
      const resposta = await request().get('/products').query(dados.paginacaoInvalida);
      validarContrato(resposta, { ...contrato, status: 400 });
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
