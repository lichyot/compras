# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controle de compras. Uma compra é uma lista de produtos e suas quantidades que o usuário paga para levar para casa.

Principais características:

- Autenticação com **JWT** (token Bearer)
- **Banco de dados em memória**: nada para instalar; os dados são recriados a cada inicialização
- Arquitetura em camadas: **Server → Controllers → Middlewares → Services → Models → Repositories**
- Documentação **Swagger (OpenAPI 3)** renderizada pela própria API
- **Logs por camada** no console e no arquivo `logs/app.log` (formato JSON, uma linha por evento)
- Endpoint **/health** para verificar se a API está de pé

## Estrutura do projeto

```
src/
├── server.js              # Server: inicializa o banco, sobe o HTTP e trata sinais/erros globais
├── app.js                 # Monta o Express e registra os controllers
├── config/                # Porta, segredo JWT, nível de log
├── controllers/           # Rotas e verbos registrados diretamente aqui
│   ├── authController.js
│   ├── productController.js
│   ├── purchaseController.js
│   ├── healthController.js
│   └── docsController.js
├── middlewares/           # Autenticação JWT, log de requisições, tratamento de erros
├── services/              # Regras de negócio
├── models/                # Entidades e validações
├── repositories/          # Acesso ao banco em memória
├── database/memoryDb.js   # Banco em memória + dados de teste (seed)
├── docs/swagger.json      # Especificação OpenAPI
└── utils/                 # Logger, AppError, asyncHandler
```

## Como instalar

Pré-requisito: **Node.js 18+**.

```bash
npm install
npm start          # inicia em http://localhost:3000
npm run dev        # inicia com recarga automática (node --watch)
```

Variáveis de ambiente opcionais:

| Variável         | Padrão                    | Descrição                                   |
|------------------|---------------------------|---------------------------------------------|
| `PORT`           | `3000`                    | Porta HTTP                                  |
| `JWT_SECRET`     | `compras-api-secret-dev`  | Segredo para assinar os tokens              |
| `JWT_EXPIRES_IN` | `1h`                      | Validade do token                           |
| `LOG_LEVEL`      | `debug`                   | `debug`, `info`, `warn` ou `error`          |
| `LOG_TO_FILE`    | `true`                    | `false` desativa a gravação em `logs/app.log` |

## Endpoints

| Método | Rota               | Auth | Descrição                                      |
|--------|--------------------|------|------------------------------------------------|
| GET    | `/health`          | –    | Saúde da API (status, uptime, banco, memória)  |
| POST   | `/auth/register`   | –    | Cadastro de usuário                            |
| POST   | `/auth/login`      | –    | Login; retorna o token JWT                     |
| GET    | `/products`        | –    | Lista produtos com paginação (`?page=&limit=`) |
| GET    | `/products/:id`    | –    | Detalha um produto                             |
| POST   | `/products`        | JWT  | Cadastra um produto                            |
| POST   | `/purchases`       | JWT  | Realiza uma compra                             |
| GET    | `/purchases`       | JWT  | Lista as compras do usuário autenticado        |
| GET    | `/purchases/:id`   | JWT  | Detalha uma compra do usuário autenticado      |
| GET    | `/api-docs`        | –    | Swagger UI                                     |
| GET    | `/api-docs.json`   | –    | Especificação OpenAPI em JSON                  |

Rotas protegidas exigem o header `Authorization: Bearer <token>`.

### Paginação em `GET /products`

| Parâmetro | Padrão | Regra                         |
|-----------|--------|-------------------------------|
| `page`    | `1`    | Inteiro positivo              |
| `limit`   | `10`   | Inteiro entre 1 e 100         |

Valores inválidos retornam `400`. Uma página além da última retorna `200` com `data` vazio.

```json
{
  "data": [{ "id": 1, "name": "Arroz 5kg", "...": "..." }],
  "pagination": { "page": 1, "limit": 10, "total": 6, "totalPages": 1 }
}
```

### Exemplos

**Login**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@teste.com","password":"123456"}'
```

**Realizar compra**

```bash
curl -X POST http://localhost:3000/purchases \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2},{"productId":4,"quantity":3}]}'
```

### Regras da compra

- `items` deve ter ao menos um item; `productId` e `quantity` são inteiros positivos e não podem se repetir.
- Todos os itens são validados antes de qualquer alteração. Se algum produto não existir ou não tiver estoque, a compra inteira é recusada (`422`) e a resposta lista todos os problemas.
- Em caso de sucesso, o estoque é baixado e a compra é registrada com o preço unitário do momento, os subtotais e o total.
- Um usuário só enxerga as próprias compras.

### Códigos de resposta

| Código | Quando                                              |
|--------|-----------------------------------------------------|
| 200/201| Sucesso                                             |
| 400    | Dados inválidos ou JSON malformado                  |
| 401    | Token ausente/inválido/expirado ou credenciais erradas |
| 404    | Recurso ou rota não encontrada                      |
| 409    | Email já cadastrado                                 |
| 422    | Produto inexistente ou estoque insuficiente na compra |
| 500    | Erro interno inesperado                             |

## Dados de teste

Criados automaticamente ao iniciar a API.

**Usuários** (senha de todos: `123456`)

| ID | Nome        | Email             |
|----|-------------|-------------------|
| 1  | Alice Silva | alice@teste.com   |
| 2  | Bruno Souza | bruno@teste.com   |
| 3  | Carla Lima  | carla@teste.com   |

**Produtos** (estoque já descontado das compras de teste)

| ID | Nome               | Preço  | Estoque |
|----|--------------------|--------|---------|
| 1  | Arroz 5kg          | 27,90  | 49      |
| 2  | Feijão 1kg         | 8,49   | 78      |
| 3  | Café 500g          | 18,90  | 39      |
| 4  | Leite 1L           | 5,29   | 114     |
| 5  | Açúcar 1kg         | 4,99   | 58      |
| 6  | Óleo de Soja 900ml | 7,99   | 0 (bom para testar estoque insuficiente) |

**Compras**

| ID | Usuário | Itens                          | Total  |
|----|---------|--------------------------------|--------|
| 1  | Alice   | 1× Arroz 5kg, 2× Feijão 1kg    | 44,88  |
| 2  | Alice   | 1× Café 500g                   | 18,90  |
| 3  | Bruno   | 6× Leite 1L, 2× Açúcar 1kg     | 41,72  |

## Logs

Cada evento registra data/hora, nível e a camada de origem, por exemplo:

```
[2026-12-02T01:24:19.680Z] [INFO] [SERVICE:Auth] Iniciando cadastro de usuário {"email":"diego@teste.com"}
```

Camadas: `SERVER`, `DATABASE`, `MIDDLEWARE:*`, `CONTROLLER:*`, `SERVICE:*`, `REPOSITORY:*`.

Cada requisição recebe um `requestId`, devolvido no header `X-Request-Id`. Para seguir uma requisição de ponta a ponta, filtre o `logs/app.log` por esse valor.

## Testes automatizados

Testes de contrato escritos com **Mocha**, **Chai** e **Supertest**. Cada teste envia uma requisição real à API e valida:

1. o **status code** esperado;
2. o header `Content-Type` como `application/json`;
3. o **corpo da resposta** contra o **JSON Schema documentado no Swagger** (`src/docs/swagger.json`) para aquela operação + status code, usando **AJV** (`ajv` + `ajv-formats`).

O relatório HTML é gerado pelo **Mochawesome**.

### Estrutura

```
test/
├── health/health.test.js         # GET /health
├── auth/auth.test.js             # POST /auth/register, POST /auth/login
├── products/products.test.js     # GET/POST /products, GET /products/{id}
├── purchases/purchases.test.js   # POST/GET /purchases, GET /purchases/{id}
├── fixtures/                     # massa de dados em JSON (auth, products, purchases)
└── helpers/
    ├── request.js                # cliente Supertest apontando para BASE_URL
    ├── login.js                  # obterToken(): faz login e devolve o JWT
    ├── schema.js                 # lê o Swagger, resolve os $ref e valida o corpo com AJV
    └── asserts.js                # validarContrato(): status + Content-Type + JSON Schema
```

A configuração do Mocha fica em `.mocharc.json` (carrega o `.env` via `dotenv`, timeout de 10 s e reporter Mochawesome).

### Casos de teste

| ID   | Operação                | Status | Cenário                                              |
|------|-------------------------|--------|------------------------------------------------------|
| CT01 | `GET /health`           | 200    | Retorna o status da API                              |
| CT02 | `POST /auth/register`   | 201    | Cadastra usuário válido (email único gerado por `Date.now()`); a resposta não expõe `password` |
| CT03 | `POST /auth/register`   | 400    | Corpo vazio                                          |
| CT04 | `POST /auth/register`   | 409    | Email já cadastrado (`alice@teste.com`)              |
| CT05 | `POST /auth/login`      | 200    | Credenciais válidas do `.env`; retorna `token`       |
| CT06 | `POST /auth/login`      | 400    | Corpo vazio                                          |
| CT07 | `POST /auth/login`      | 401    | Senha incorreta                                      |
| CT08 | `GET /products`         | 200    | Primeira página com os valores padrão (`page=1`, `limit=10`) |
| CT09 | `POST /products`        | 201    | Cadastra produto válido (com token)                  |
| CT10 | `POST /products`        | 400    | Corpo vazio                                          |
| CT11 | `POST /products`        | 401    | Sem token                                            |
| CT12 | `GET /products/{id}`    | 200    | Produto existente (`id=1`)                           |
| CT13 | `GET /products/{id}`    | 400    | Id inválido (`abc`)                                  |
| CT14 | `GET /products/{id}`    | 404    | Id inexistente (`9999`)                              |
| CT15 | `POST /purchases`       | 201    | Compra válida (1× Arroz 5kg)                         |
| CT16 | `POST /purchases`       | 400    | Lista de itens vazia                                 |
| CT17 | `POST /purchases`       | 401    | Sem token                                            |
| CT18 | `POST /purchases`       | 422    | Produto sem estoque (Óleo de Soja, `id=6`)           |
| CT19 | `GET /purchases`        | 200    | Compras do usuário autenticado                       |
| CT20 | `GET /purchases`        | 401    | Sem token                                            |
| CT21 | `GET /purchases/{id}`   | 200    | Compra do próprio usuário (`id=1`, da Alice)         |
| CT22 | `GET /purchases/{id}`   | 400    | Id inválido (`abc`)                                  |
| CT23 | `GET /purchases/{id}`   | 401    | Sem token                                            |
| CT24 | `GET /purchases/{id}`   | 404    | Id inexistente (`9999`)                              |
| CT25 | `GET /products`         | 200    | Página e limite informados (`page=2`, `limit=2` → ids 3 e 4) |
| CT26 | `GET /products`         | 200    | Página além da última retorna `data` vazio           |
| CT27 | `GET /products`         | 400    | `limit` acima do máximo (`101`)                      |

Os testes de produtos e compras fazem login uma vez no `before` (`helpers/login.js`) usando o usuário do `.env`.

### Como executar

1. Copie `.env.example` para `.env` e ajuste as variáveis:

   | Variável        | Exemplo                 | Descrição                              |
   |-----------------|-------------------------|----------------------------------------|
   | `BASE_URL`      | `http://localhost:3000` | URL da API sob teste                   |
   | `USER_EMAIL`    | `alice@teste.com`       | Email de um usuário dos dados de teste |
   | `USER_PASSWORD` | `123456`                | Senha desse usuário                    |

   > O usuário precisa ser a **Alice** (`alice@teste.com`), pois o CT21 consulta a compra `1`, que pertence a ela.

2. Suba a API (`npm start`) em outro terminal.
3. Rode os testes:

```bash
npm test                 # todos os módulos
npm run test:health      # só /health
npm run test:auth        # só autenticação
npm run test:products    # só produtos
npm run test:purchases   # só compras
```

O relatório é gerado em `reports/mochawesome/relatorio-testes-api.html` (com gráficos e o código de cada teste).

> Como o banco é em memória, os testes que criam dados (CT02, CT09, CT15) alteram o estado da API — o CT15, por exemplo, baixa 1 unidade do estoque do Arroz. Reinicie a API para voltar aos dados de teste originais.

## URLs importantes

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs
- OpenAPI JSON: http://localhost:3000/api-docs.json
- Health check: http://localhost:3000/health

## Notas finais

- O banco é em memória: **reiniciar a API apaga os dados criados** e restaura os dados de teste.
- O segredo JWT padrão serve só para desenvolvimento. Em qualquer outro ambiente, defina `JWT_SECRET`.
- No Swagger, faça login em `POST /auth/login`, copie o `token` e use o botão **Authorize** para chamar as rotas protegidas.
