// Configuração de carga e critérios de aceite pedidos pelo cliente:
// 50 VUs simultâneos, ramp-up de 5s e p(95) < 200 ms.
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const OPERACOES = [
  'GET /health',
  'POST /auth/register',
  'POST /auth/login',
  'GET /products',
  'POST /products',
  'GET /products/{id}',
  'POST /purchases',
  'GET /purchases',
  'GET /purchases/{id}',
];

const LIMITE_P95 = 'p(95)<200';

// Um threshold por operação, para saber exatamente qual delas não atende ao critério.
const thresholdsPorOperacao = Object.fromEntries(
  OPERACOES.map((op) => [`http_req_duration{operacao:${op}}`, [LIMITE_P95]]),
);

export const options = {
  stages: [
    { duration: '5s', target: 50 }, // ramp-up até 50 VUs
    { duration: __ENV.DURACAO || '30s', target: 50 }, // carga sustentada
    { duration: '5s', target: 0 }, // ramp-down
  ],
  thresholds: {
    http_req_duration: [LIMITE_P95],
    ...thresholdsPorOperacao,
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
};
