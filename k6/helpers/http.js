import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/options.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function headers(token) {
  return token ? { ...JSON_HEADERS, Authorization: `Bearer ${token}` } : JSON_HEADERS;
}

/**
 * Executa uma requisição marcando-a com a tag "operacao" (usada nos thresholds)
 * e verifica se o status recebido é o esperado para o fluxo principal.
 */
export function requisitar({ metodo, caminho, operacao, statusEsperado, corpo, token }) {
  const params = { headers: headers(token), tags: { operacao, name: operacao } };
  const body = corpo === undefined ? null : JSON.stringify(corpo);
  const resposta = http.request(metodo, `${BASE_URL}${caminho}`, body, params);

  check(resposta, { [`${operacao} - status ${statusEsperado}`]: (r) => r.status === statusEsperado });
  return resposta;
}

/** Lê um campo do JSON da resposta sem quebrar a iteração se o corpo vier inválido. */
export function campo(resposta, nome) {
  try {
    return resposta.json(nome);
  } catch (e) {
    return undefined;
  }
}
