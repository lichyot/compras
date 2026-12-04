const { expect } = require('chai');
const request = require('../helpers/request');
const { validarContrato } = require('../helpers/asserts');
const dados = require('../fixtures/auth.json');

describe('Autenticação', () => {
  describe('POST /auth/register', () => {
    const contrato = { caminho: '/auth/register', metodo: 'post' };

    it('CT02 - Deve retornar 201 ao cadastrar um usuário válido', async () => {
      const { name, emailPrefixo, emailDominio, password } = dados.registro.valido;
      const email = `${emailPrefixo}.${Date.now()}@${emailDominio}`;
      const resposta = await request().post('/auth/register').send({ name, email, password });
      validarContrato(resposta, { ...contrato, status: 201 });
      expect(resposta.body.email).to.equal(email);
      expect(resposta.body).to.not.have.property('password');
    });

    it('CT03 - Deve retornar 400 quando o corpo estiver vazio', async () => {
      const resposta = await request().post('/auth/register').send(dados.registro.vazio);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT04 - Deve retornar 409 quando o email já estiver cadastrado', async () => {
      const resposta = await request().post('/auth/register').send(dados.registro.emailDuplicado);
      validarContrato(resposta, { ...contrato, status: 409 });
    });
  });

  describe('POST /auth/login', () => {
    const contrato = { caminho: '/auth/login', metodo: 'post' };

    it('CT05 - Deve retornar 200 e um token com credenciais válidas', async () => {
      const resposta = await request()
        .post('/auth/login')
        .send({ email: process.env.USER_EMAIL, password: process.env.USER_PASSWORD });
      validarContrato(resposta, { ...contrato, status: 200 });
      expect(resposta.body.token).to.be.a('string').and.not.be.empty;
    });

    it('CT06 - Deve retornar 400 quando o corpo estiver vazio', async () => {
      const resposta = await request().post('/auth/login').send(dados.login.vazio);
      validarContrato(resposta, { ...contrato, status: 400 });
    });

    it('CT07 - Deve retornar 401 com senha incorreta', async () => {
      const resposta = await request().post('/auth/login').send(dados.login.senhaErrada);
      validarContrato(resposta, { ...contrato, status: 401 });
    });
  });
});
