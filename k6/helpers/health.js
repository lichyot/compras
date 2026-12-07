import { requisitar } from './http.js';

export const verificarSaude = () =>
  requisitar({ metodo: 'GET', caminho: '/health', operacao: 'GET /health', statusEsperado: 200 });
