import { group, sleep } from 'k6';
import { options as opcoes } from '../config/options.js';
import { campo } from '../helpers/http.js';
import { verificarSaude } from '../helpers/health.js';
import { emailUnico, registrar, obterToken } from '../helpers/auth.js';
import { listarProdutos, cadastrarProduto, detalharProduto } from '../helpers/products.js';
import { comprar, listarCompras, detalharCompra } from '../helpers/purchases.js';

const massa = JSON.parse(open('../data/massa.json'));

export const options = opcoes;

/**
 * Fluxo principal (respostas 2XX) de todas as operações da API.
 * Cada VU cria o próprio usuário e o próprio produto (estoque 1000), então as
 * compras não disputam o estoque da massa do seed nem caem em 422.
 */
export default function () {
  group('Health', () => {
    verificarSaude();
  });

  const email = emailUnico(massa.novoUsuario.emailPrefixo, massa.novoUsuario.emailDominio);
  let token;

  group('Autenticação', () => {
    registrar({ name: massa.novoUsuario.name, email, password: massa.senhaPadrao });
    token = obterToken(email, massa.senhaPadrao);
  });
  if (!token) return;

  let produtoId;
  group('Produtos', () => {
    listarProdutos();
    produtoId = campo(cadastrarProduto(token, massa.novoProduto), 'id');
    if (produtoId) detalharProduto(produtoId);
  });
  if (!produtoId) return;

  group('Compras', () => {
    const compraId = campo(comprar(token, [{ productId: produtoId, quantity: massa.quantidadeCompra }]), 'id');
    listarCompras(token);
    if (compraId) detalharCompra(token, compraId);
  });

  sleep(1);
}
