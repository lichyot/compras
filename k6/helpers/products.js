import { requisitar } from './http.js';

export const listarProdutos = () =>
  requisitar({ metodo: 'GET', caminho: '/products', operacao: 'GET /products', statusEsperado: 200 });

export const cadastrarProduto = (token, produto) =>
  requisitar({ metodo: 'POST', caminho: '/products', operacao: 'POST /products', statusEsperado: 201, corpo: produto, token });

export const detalharProduto = (id) =>
  requisitar({ metodo: 'GET', caminho: `/products/${id}`, operacao: 'GET /products/{id}', statusEsperado: 200 });
