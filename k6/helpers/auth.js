import { requisitar, campo } from './http.js';

/** Gera um email único por VU + iteração, para o cadastro não colidir (409). */
export const emailUnico = (prefixo, dominio) => `${prefixo}.${__VU}.${__ITER}.${Date.now()}@${dominio}`;

export const registrar = (usuario) =>
  requisitar({ metodo: 'POST', caminho: '/auth/register', operacao: 'POST /auth/register', statusEsperado: 201, corpo: usuario });

export const login = (email, password) =>
  requisitar({ metodo: 'POST', caminho: '/auth/login', operacao: 'POST /auth/login', statusEsperado: 200, corpo: { email, password } });

/** Faz login e devolve só o token JWT. */
export const obterToken = (email, password) => campo(login(email, password), 'token');
