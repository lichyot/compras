const request = require('./request');

/**
 * Faz login na API e retorna o token JWT.
 * Por padrão usa as credenciais definidas no .env.
 */
async function obterToken(email = process.env.USER_EMAIL, password = process.env.USER_PASSWORD) {
  const resposta = await request()
    .post('/auth/login')
    .set('Content-Type', 'application/json')
    .send({ email, password });

  if (resposta.status !== 200) {
    throw new Error(`Falha no login (${resposta.status}): ${JSON.stringify(resposta.body)}`);
  }
  return resposta.body.token;
}

module.exports = { obterToken };
