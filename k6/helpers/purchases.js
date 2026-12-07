import { requisitar } from './http.js';

export const comprar = (token, itens) =>
  requisitar({ metodo: 'POST', caminho: '/purchases', operacao: 'POST /purchases', statusEsperado: 201, corpo: { items: itens }, token });

export const listarCompras = (token) =>
  requisitar({ metodo: 'GET', caminho: '/purchases', operacao: 'GET /purchases', statusEsperado: 200, token });

export const detalharCompra = (token, id) =>
  requisitar({ metodo: 'GET', caminho: `/purchases/${id}`, operacao: 'GET /purchases/{id}', statusEsperado: 200, token });
