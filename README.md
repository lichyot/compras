<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0d1117,100:1a3a24&height=140&section=header&text=API%20de%20Compras&fontSize=46&fontColor=e6edf3&fontAlignY=45&desc=API%20REST%20com%20JWT%2C%20Testes%20Regressivos%2C%20JSON%20Schema%20e%20de%20Performance&descSize=16&descAlignY=72&descColor=9ece6a" alt="API de Compras" />

<br/>

<img src="https://img.shields.io/badge/Node.js-18+-0d1117?style=for-the-badge&logo=nodedotjs&logoColor=5FA04E" />
<img src="https://img.shields.io/badge/Express-0d1117?style=for-the-badge&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/JWT-0d1117?style=for-the-badge&logo=jsonwebtokens&logoColor=F7DF1E" />
<img src="https://img.shields.io/badge/Swagger-0d1117?style=for-the-badge&logo=swagger&logoColor=85EA2D" />
<br/>
<img src="https://img.shields.io/badge/Mocha-0d1117?style=for-the-badge&logo=mocha&logoColor=8D6748" />
<img src="https://img.shields.io/badge/Chai-0d1117?style=for-the-badge&logo=chai&logoColor=A30701" />
<img src="https://img.shields.io/badge/k6-0d1117?style=for-the-badge&logo=k6&logoColor=7D64FF" />
<img src="https://img.shields.io/badge/GitHub_Actions-0d1117?style=for-the-badge&logo=githubactions&logoColor=2088FF" />

</div>

---

## 📖 Sobre

API REST em **Node.js + Express** para controle de compras. Uma compra é uma lista de produtos e quantidades que o usuário paga para levar para casa.

O projeto reúne a API e toda a sua estratégia de qualidade: **testes de contrato** contra o Swagger, **testes de performance** com k6 e **CI** rodando a cada pull request.

### ✨ Destaques

- 🔐 **Autenticação JWT** com token Bearer
- 🧠 **Banco em memória**: nada para instalar, os dados são recriados a cada inicialização
- 🧱 **Arquitetura em camadas**: Server → Controllers → Middlewares → Services → Models → Repositories
- 📘 **Swagger (OpenAPI 3)** servido pela própria API
- 📝 **Logs por camada** no console e em `logs/app.log` (JSON, um evento por linha)
- 💚 **`/health`** para verificar se a API está de pé
- ✅ **27 testes de contrato** validando cada resposta contra o JSON Schema do Swagger
- ⚡ **Teste de carga** com 50 usuários simultâneos e critério de p(95) < 200 ms

---

## 📑 Sumário

- [Como executar](#-como-executar)
- [Endpoints](#-endpoints)
- [Dados de teste](#-dados-de-teste)
- [Testes de contrato](#-testes-de-contrato)
- [Testes de performance](#-testes-de-performance)
- [Integração contínua](#-integração-contínua)
- [Logs](#-logs)
- [Estrutura do projeto](#-estrutura-do-projeto)

---

## 🚀 Como executar

**Pré-requisito:** [Node.js 18+](https://nodejs.org/)

```bash
git clone https://github.com/lichyot/compras.git
cd compras

npm install
npm start          # inicia em http://localhost:3000
npm run dev        # inicia com recarga automática (node --watch)
```

| 🔗 Recurso | URL |
|---|---|
| API | http://localhost:3000 |
| Swagger UI | http://localhost:3000/api-docs |
| OpenAPI JSON | http://localhost:3000/api-docs.json |
| Health check | http://localhost:3000/health |

> [!TIP]
> No Swagger, faça login em `POST /auth/login`, copie o `token` e use o botão **Authorize** para chamar as rotas protegidas.

<details>
<summary><b>⚙️ Variáveis de ambiente (opcionais)</b></summary>

<br/>

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta HTTP |
| `JWT_SECRET` | `compras-api-secret-dev` | Segredo para assinar os tokens |
| `JWT_EXPIRES_IN` | `1h` | Validade do token |
| `LOG_LEVEL` | `debug` | `debug`, `info`, `warn` ou `error` |
| `LOG_TO_FILE` | `true` | `false` desativa a gravação em `logs/app.log` |

> [!WARNING]
> O segredo JWT padrão serve só para desenvolvimento. Em qualquer outro ambiente, defina `JWT_SECRET`.

</details>

---

## 🔌 Endpoints

| Método | Rota | Auth | Descrição |
|:-:|---|:-:|---|
| `GET` | `/health` | – | Saúde da API (status, uptime, banco, memória) |
| `POST` | `/auth/register` | – | Cadastro de usuário |
| `POST` | `/auth/login` | – | Login; retorna o token JWT |
| `GET` | `/products` | – | Lista produtos com paginação (`?page=&limit=`) |
| `GET` | `/products/:id` | – | Detalha um produto |
| `POST` | `/products` | 🔒 | Cadastra um produto |
| `POST` | `/purchases` | 🔒 | Realiza uma compra |
| `GET` | `/purchases` | 🔒 | Lista as compras do usuário autenticado |
| `GET` | `/purchases/:id` | 🔒 | Detalha uma compra do usuário autenticado |
| `GET` | `/api-docs` | – | Swagger UI |
| `GET` | `/api-docs.json` | – | Especificação OpenAPI em JSON |

🔒 Rotas protegidas exigem o header `Authorization: Bearer <token>`.

### 💡 Exemplos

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

### 📄 Paginação em `GET /products`

| Parâmetro | Padrão | Regra |
|---|:-:|---|
| `page` | `1` | Inteiro positivo |
| `limit` | `10` | Inteiro entre 1 e 100 |

Valores inválidos retornam `400`. Uma página além da última retorna `200` com `data` vazio.

```json
{
  "data": [{ "id": 1, "name": "Arroz 5kg", "...": "..." }],
  "pagination": { "page": 1, "limit": 10, "total": 6, "totalPages": 1 }
}
```

### 🛒 Regras da compra

- `items` deve ter ao menos um item; `productId` e `quantity` são inteiros positivos e não podem se repetir.
- Todos os itens são validados antes de qualquer alteração. Se algum produto não existir ou não tiver estoque, a compra inteira é recusada (`422`) e a resposta lista todos os problemas.
- Em caso de sucesso, o estoque é baixado e a compra é registrada com o preço unitário do momento, os subtotais e o total.
- Um usuário só enxerga as próprias compras.

### 🚦 Códigos de resposta

| Código | Quando |
|:-:|---|
| `200` / `201` | Sucesso |
| `400` | Dados inválidos ou JSON malformado |
| `401` | Token ausente, inválido ou expirado, ou credenciais erradas |
| `404` | Recurso ou rota não encontrada |
| `409` | E-mail já cadastrado |
| `422` | Produto inexistente ou estoque insuficiente na compra |
| `500` | Erro interno inesperado |

---

## 🗃️ Dados de teste

Criados automaticamente ao iniciar a API.

> [!NOTE]
> O banco é em memória: **reiniciar a API apaga os dados criados** e restaura estes dados de teste.

<details>
<summary><b>👥 Usuários</b> (senha de todos: <code>123456</code>)</summary>

<br/>

| ID | Nome | E-mail |
|:-:|---|---|
| 1 | Alice Silva | alice@teste.com |
| 2 | Bruno Souza | bruno@teste.com |
| 3 | Carla Lima | carla@teste.com |

</details>

<details>
<summary><b>📦 Produtos</b> (estoque já descontado das compras de teste)</summary>

<br/>

| ID | Nome | Preço | Estoque |
|:-:|---|--:|--:|
| 1 | Arroz 5kg | 27,90 | 49 |
| 2 | Feijão 1kg | 8,49 | 78 |
| 3 | Café 500g | 18,90 | 39 |
| 4 | Leite 1L | 5,29 | 114 |
| 5 | Açúcar 1kg | 4,99 | 58 |
| 6 | Óleo de Soja 900ml | 7,99 | **0** ⚠️ |

⚠️ Bom para testar estoque insuficiente.

</details>

<details>
<summary><b>🧾 Compras</b></summary>

<br/>

| ID | Usuário | Itens | Total |
|:-:|---|---|--:|
| 1 | Alice | 1× Arroz 5kg, 2× Feijão 1kg | 44,88 |
| 2 | Alice | 1× Café 500g | 18,90 |
| 3 | Bruno | 6× Leite 1L, 2× Açúcar 1kg | 41,72 |

</details>

---

## ✅ Testes de contrato

Escritos com **Mocha**, **Chai** e **Supertest**. Cada teste envia uma requisição real à API e valida:

1. o **status code** esperado;
2. o header `Content-Type` como `application/json`;
3. o **corpo da resposta** contra o **JSON Schema documentado no Swagger** (`src/docs/swagger.json`) para aquela operação e status, usando **AJV** (`ajv` + `ajv-formats`).

O relatório HTML é gerado pelo **Mochawesome**.

### ▶️ Como executar

**1.** Copie o `.env.example` para `.env`:

| Variável | Exemplo | Descrição |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL da API sob teste |
| `USER_EMAIL` | `alice@teste.com` | E-mail de um usuário dos dados de teste |
| `USER_PASSWORD` | `123456` | Senha desse usuário |

> [!IMPORTANT]
> O usuário precisa ser a **Alice** (`alice@teste.com`), pois o CT21 consulta a compra `1`, que pertence a ela.

**2.** Suba a API (`npm start`) em outro terminal.

**3.** Rode os testes:

```bash
npm test                 # todos os módulos
npm run test:health      # só /health
npm run test:auth        # só autenticação
npm run test:products    # só produtos
npm run test:purchases   # só compras
```

📊 O relatório fica em `reports/mochawesome/relatorio-testes-api.html`, com gráficos e o código de cada teste.

> [!NOTE]
> Os testes que criam dados (CT02, CT09, CT15) alteram o estado da API. O CT15, por exemplo, baixa 1 unidade do estoque do Arroz. Reinicie a API para voltar aos dados originais.

<details>
<summary><b>📋 Casos de teste (27)</b></summary>

<br/>

| ID | Operação | Status | Cenário |
|:-:|---|:-:|---|
| CT01 | `GET /health` | 200 | Retorna o status da API |
| CT02 | `POST /auth/register` | 201 | Cadastra usuário válido (e-mail único gerado por `Date.now()`); a resposta não expõe `password` |
| CT03 | `POST /auth/register` | 400 | Corpo vazio |
| CT04 | `POST /auth/register` | 409 | E-mail já cadastrado (`alice@teste.com`) |
| CT05 | `POST /auth/login` | 200 | Credenciais válidas do `.env`; retorna `token` |
| CT06 | `POST /auth/login` | 400 | Corpo vazio |
| CT07 | `POST /auth/login` | 401 | Senha incorreta |
| CT08 | `GET /products` | 200 | Primeira página com os valores padrão (`page=1`, `limit=10`) |
| CT09 | `POST /products` | 201 | Cadastra produto válido (com token) |
| CT10 | `POST /products` | 400 | Corpo vazio |
| CT11 | `POST /products` | 401 | Sem token |
| CT12 | `GET /products/{id}` | 200 | Produto existente (`id=1`) |
| CT13 | `GET /products/{id}` | 400 | Id inválido (`abc`) |
| CT14 | `GET /products/{id}` | 404 | Id inexistente (`9999`) |
| CT15 | `POST /purchases` | 201 | Compra válida (1× Arroz 5kg) |
| CT16 | `POST /purchases` | 400 | Lista de itens vazia |
| CT17 | `POST /purchases` | 401 | Sem token |
| CT18 | `POST /purchases` | 422 | Produto sem estoque (Óleo de Soja, `id=6`) |
| CT19 | `GET /purchases` | 200 | Compras do usuário autenticado |
| CT20 | `GET /purchases` | 401 | Sem token |
| CT21 | `GET /purchases/{id}` | 200 | Compra do próprio usuário (`id=1`, da Alice) |
| CT22 | `GET /purchases/{id}` | 400 | Id inválido (`abc`) |
| CT23 | `GET /purchases/{id}` | 401 | Sem token |
| CT24 | `GET /purchases/{id}` | 404 | Id inexistente (`9999`) |
| CT25 | `GET /products` | 200 | Página e limite informados (`page=2`, `limit=2` → ids 3 e 4) |
| CT26 | `GET /products` | 200 | Página além da última retorna `data` vazio |
| CT27 | `GET /products` | 400 | `limit` acima do máximo (`101`) |

Os testes de produtos e compras fazem login uma vez no `before` (`helpers/login.js`) usando o usuário do `.env`.

</details>

<details>
<summary><b>🗂️ Estrutura dos testes</b></summary>

<br/>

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

A configuração do Mocha fica em `.mocharc.json`: carrega o `.env` via `dotenv`, usa timeout de 10 s e o reporter Mochawesome.

</details>

---

## ⚡ Testes de performance

Teste de carga com **[k6](https://k6.io/)** cobrindo o **fluxo principal** (respostas 2XX) de todas as operações da API.

| Critério | Valor |
|---|---|
| 👥 Usuários virtuais | **50** simultâneos |
| 📈 Ramp-up | 5 s até 50 VUs |
| ⏱️ Carga sustentada | 30 s (ajustável com `DURACAO`) |
| 🎯 Critério de aceite | **p(95) < 200 ms**, no geral e por operação |

Cada usuário virtual segue o fluxo **Health → Cadastro e login → Produtos → Compras**. Ele cria o próprio usuário e o próprio produto, então as compras não disputam o estoque dos dados de teste.

**Pré-requisito:** [k6 instalado](https://grafana.com/docs/k6/latest/set-up/install-k6/) e a API rodando.

```bash
npm run test:performance

# com duração personalizada
DURACAO=1m npm run test:performance
```

📊 O dashboard do k6 é exportado para `reports/k6/relatorio-performance.html`.

<details>
<summary><b>🗂️ Estrutura dos testes de performance</b></summary>

<br/>

```
k6/
├── config/options.js             # estágios de carga e thresholds por operação
├── tests/fluxo-principal.test.js # fluxo principal de ponta a ponta
├── data/massa.json               # massa de dados
└── helpers/                      # chamadas por módulo (auth, products, purchases, health)
```

</details>

---

## 🔄 Integração contínua

O workflow **Testes automatizados** (`.github/workflows/testes.yml`) roda a cada **pull request** para a `main`:

1. Instala as dependências (Node.js 22).
2. Sobe a API e espera o `/health` responder.
3. Executa os testes de contrato.
4. Publica o relatório Mochawesome como artefato e, se algo falhar, mostra o log da API.

---

## 📝 Logs

Cada evento registra data e hora, nível e a camada de origem:

```
[2026-12-02T01:24:19.680Z] [INFO] [SERVICE:Auth] Iniciando cadastro de usuário {"email":"diego@teste.com"}
```

**Camadas:** `SERVER`, `DATABASE`, `MIDDLEWARE:*`, `CONTROLLER:*`, `SERVICE:*`, `REPOSITORY:*`

Cada requisição recebe um `requestId`, devolvido no header `X-Request-Id`. Para seguir uma requisição de ponta a ponta, filtre o `logs/app.log` por esse valor.

---

## 🧱 Estrutura do projeto

```
src/
├── server.js              # inicializa o banco, sobe o HTTP e trata sinais e erros globais
├── app.js                 # monta o Express e registra os controllers
├── config/                # porta, segredo JWT, nível de log
├── controllers/           # rotas e verbos
│   ├── authController.js
│   ├── productController.js
│   ├── purchaseController.js
│   ├── healthController.js
│   └── docsController.js
├── middlewares/           # autenticação JWT, log de requisições, tratamento de erros
├── services/              # regras de negócio
├── models/                # entidades e validações
├── repositories/          # acesso ao banco em memória
├── database/memoryDb.js   # banco em memória + dados de teste (seed)
├── docs/swagger.json      # especificação OpenAPI
└── utils/                 # logger, AppError, asyncHandler
```

---

<div align="center">

Feito por **[Douglas](https://github.com/lichyot)** 🛒

<a href="https://www.linkedin.com/in/douglas-ferreira-ti/"><img src="https://img.shields.io/badge/LinkedIn-0d1117?style=flat-square&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI%2BPHBhdGggZmlsbD0iIzdhYTJmNyIgZD0iTTIwLjQ0NyAyMC40NTJoLTMuNTU0di01LjU2OWMwLTEuMzI4LS4wMjctMy4wMzctMS44NTItMy4wMzctMS44NTMgMC0yLjEzNiAxLjQ0NS0yLjEzNiAyLjkzOXY1LjY2N0g5LjM1MVY5aDMuNDE0djEuNTYxaC4wNDZjLjQ3Ny0uOTQgMS42MzctMi4xMTUgMy4zNjgtMi4xMTUgMy42MDIgMCA0LjI2NyAyLjM3IDQuMjY3IDUuNDU1djYuMjg2ek01LjMzNyA3LjQzM2MtMS4xNDQgMC0yLjA2My0uOTI2LTIuMDYzLTIuMDY1IDAtMS4xMzguOTItMi4wNjMgMi4wNjMtMi4wNjMgMS4xNCAwIDIuMDY0LjkyNSAyLjA2NCAyLjA2MyAwIDEuMTM5LS45MjUgMi4wNjUtMi4wNjQgMi4wNjV6bTEuNzgyIDEzLjAxOUgzLjU1NVY5aDMuNTY0djExLjQ1MnpNMjIuMjI1IDBIMS43NzFDLjc5MiAwIDAgLjc3NCAwIDEuNzI5djIwLjU0MkMwIDIzLjIyNy43OTIgMjQgMS43NzEgMjRoMjAuNDUxQzIzLjIgMjQgMjQgMjMuMjI3IDI0IDIyLjI3MVYxLjcyOUMyNCAuNzc0IDIzLjIgMCAyMi4yMjIgMGguMDAzeiIvPjwvc3ZnPg%3D%3D" /></a>
<a href="https://github.com/lichyot"><img src="https://img.shields.io/badge/GitHub-0d1117?style=flat-square&logo=github&logoColor=white" /></a>

</div>
