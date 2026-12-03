# Relatório de Testes — Conformidade de JSON Schema (API de Compras)

- **Data de execução:** 2026-12-02
- **Base URL:** http://localhost:3000
- **Fonte dos schemas:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Escopo:** uma verificação por combinação operação (verbo + endpoint) × status code documentado. Nenhuma outra técnica de teste foi aplicada.
- **Autenticação:** token JWT obtido via `POST /auth/login` com o usuário de teste `alice@teste.com` (README).

## Resumo

| Total | Conformes | Não conformes |
|------:|----------:|--------------:|
| 24 | 24 | 0 |

| ID | Operação | Status esperado | Status recebido | Resultado | Observações |
|----|----------|:---------------:|:---------------:|:---------:|-------------|
| CT01 | `GET /health` | 200 | 200 | ✅ Conforme | – |
| CT02 | `POST /auth/register` | 201 | 201 | ✅ Conforme | – |
| CT03 | `POST /auth/register` | 400 | 400 | ✅ Conforme | – |
| CT04 | `POST /auth/register` | 409 | 409 | ✅ Conforme | 1 aviso(s) |
| CT05 | `POST /auth/login` | 200 | 200 | ✅ Conforme | – |
| CT06 | `POST /auth/login` | 400 | 400 | ✅ Conforme | 1 aviso(s) |
| CT07 | `POST /auth/login` | 401 | 401 | ✅ Conforme | 1 aviso(s) |
| CT08 | `GET /products` | 200 | 200 | ✅ Conforme | – |
| CT09 | `POST /products` | 201 | 201 | ✅ Conforme | – |
| CT10 | `POST /products` | 400 | 400 | ✅ Conforme | – |
| CT11 | `POST /products` | 401 | 401 | ✅ Conforme | 1 aviso(s) |
| CT12 | `GET /products/{id}` | 200 | 200 | ✅ Conforme | – |
| CT13 | `GET /products/{id}` | 400 | 400 | ✅ Conforme | 1 aviso(s) |
| CT14 | `GET /products/{id}` | 404 | 404 | ✅ Conforme | 1 aviso(s) |
| CT15 | `POST /purchases` | 201 | 201 | ✅ Conforme | – |
| CT16 | `POST /purchases` | 400 | 400 | ✅ Conforme | 1 aviso(s) |
| CT17 | `POST /purchases` | 401 | 401 | ✅ Conforme | 1 aviso(s) |
| CT18 | `POST /purchases` | 422 | 422 | ✅ Conforme | – |
| CT19 | `GET /purchases` | 200 | 200 | ✅ Conforme | – |
| CT20 | `GET /purchases` | 401 | 401 | ✅ Conforme | 1 aviso(s) |
| CT21 | `GET /purchases/{id}` | 200 | 200 | ✅ Conforme | – |
| CT22 | `GET /purchases/{id}` | 400 | 400 | ✅ Conforme | 1 aviso(s) |
| CT23 | `GET /purchases/{id}` | 401 | 401 | ✅ Conforme | 1 aviso(s) |
| CT24 | `GET /purchases/{id}` | 404 | 404 | ✅ Conforme | 1 aviso(s) |

## Critérios de validação

Para cada teste, o corpo da resposta foi validado contra o schema declarado em `responses.<status>.content.application/json.schema` (com todos os `$ref` resolvidos), verificando:

1. Status code recebido igual ao status cujo schema está sendo verificado;
2. `Content-Type` `application/json`;
3. Corpo é um JSON válido;
4. `type` de cada nó (`object`, `array`, `string`, `number`, `integer`), recursivamente em `properties` e `items`;
5. `format` `date-time` e `email` quando declarados;
6. `required` e `additionalProperties` quando declarados (nenhum schema de resposta os declara).

Além dos erros, foram registrados **avisos** (não reprovam o teste) para propriedades documentadas que não vieram na resposta e propriedades recebidas que não estão documentadas.

## Possíveis erros identificados

**Nenhuma não conformidade** entre as respostas da API e os JSON Schemas do Swagger foi encontrada: os 24 testes passaram.

Pontos de atenção:

1. **Os schemas de resposta não declaram `required`.** Nenhum schema em `components/schemas` (User, LoginResponse, Product, Purchase, PurchaseItem, Health, Error) lista propriedades obrigatórias. Pela especificação JSON Schema, um objeto vazio `{}` passaria em qualquer um deles. O contrato atual não garante a presença de campos essenciais, como `id`, `token` ou `total`, e isso reduz o poder de detecção desta verificação. Recomendação: adicionar `required` aos schemas de resposta, por exemplo `Error.required: ["error"]` e `Product.required: ["id","name","price","stock","createdAt"]`.
2. **`additionalProperties` não está restrito.** Campos extras na resposta, como um vazamento de `password` em `User`, não seriam detectados pelo contrato. Neste teste nenhuma resposta trouxe campo não documentado.
3. **`Error.details` ausente em 12 respostas de erro** (CT04, CT06, CT07, CT11, CT13, CT14, CT16, CT17, CT20, CT22, CT23, CT24). Isso é **conforme**, porque o campo é opcional, mas a documentação não deixa claro quando `details` é retornado. Hoje ele só aparece nas validações de corpo (CT03, CT10) e no 422 (CT18).
4. **O schema `Error` é genérico e compartilhado.** As respostas 400, 401, 404, 409 e 422 usam o mesmo schema. Isso está conforme, mas impede distinguir, pelo contrato, o formato de cada tipo de erro.

## Detalhamento dos testes

---

### CT01 — `GET /health` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/health

```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "database": {
      "type": "object",
      "properties": {
        "status": {
          "type": "string"
        },
        "users": {
          "type": "integer"
        },
        "products": {
          "type": "integer"
        },
        "purchases": {
          "type": "integer"
        }
      }
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMB": {
          "type": "number"
        },
        "heapUsedMB": {
          "type": "number"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "status": "UP",
  "timestamp": "2026-12-03T00:54:10.547Z",
  "uptimeSeconds": 39,
  "database": {
    "status": "UP",
    "users": 3,
    "products": 6,
    "purchases": 3
  },
  "memory": {
    "rssMB": 64.98,
    "heapUsedMB": 9.74
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT02 — `POST /auth/register` → 201

**Resultado:** ✅ Conforme (status recebido: 201, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Diego Costa",
  "email": "diego.1796259250545@teste.com",
  "password": "123456"
}
```

**2) JSON Schema esperado** (status 201, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "id": 4,
  "name": "Diego Costa",
  "email": "diego.1796259250545@teste.com",
  "createdAt": "2026-12-03T00:54:10.563Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT03 — `POST /auth/register` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{}
```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Dados de cadastro inválidos",
  "details": [
    "name é obrigatório e deve ter ao menos 2 caracteres",
    "email é obrigatório e deve ser válido",
    "password é obrigatório e deve ter ao menos 6 caracteres"
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT04 — `POST /auth/register` → 409

**Resultado:** ✅ Conforme (status recebido: 409, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Alice Silva",
  "email": "alice@teste.com",
  "password": "123456"
}
```

**2) JSON Schema esperado** (status 409, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Email já cadastrado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT05 — `POST /auth/login` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@teste.com",
  "password": "123456"
}
```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string"
    },
    "expiresIn": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImVtYWlsIjoiYWxpY2VAdGVzdGUuY29tIiwibmFtZSI6IkFsaWNlIFNpbHZhIiwiaWF0IjoxNzk2MjU5MjUwLCJleHAiOjE3OTYyNjI4NTB9.aQtv4abzM57xKgNODxF61eTa2bV02aSOb21QvPQQEdU",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Alice Silva",
    "email": "alice@teste.com",
    "createdAt": "2026-12-03T00:53:31.486Z"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT06 — `POST /auth/login` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{}
```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "email e password são obrigatórios"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT07 — `POST /auth/login` → 401

**Resultado:** ✅ Conforme (status recebido: 401, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@teste.com",
  "password": "senhaerrada"
}
```

**2) JSON Schema esperado** (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Credenciais inválidas"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT08 — `GET /products` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/products

```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "name": {
        "type": "string"
      },
      "description": {
        "type": "string"
      },
      "price": {
        "type": "number"
      },
      "stock": {
        "type": "integer"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
[
  {
    "id": 1,
    "name": "Arroz 5kg",
    "description": "Arroz branco tipo 1",
    "price": 27.9,
    "stock": 49,
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 2,
    "name": "Feijão 1kg",
    "description": "Feijão carioca",
    "price": 8.49,
    "stock": 78,
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 3,
    "name": "Café 500g",
    "description": "Café torrado e moído",
    "price": 18.9,
    "stock": 39,
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 4,
    "name": "Leite 1L",
    "description": "Leite integral UHT",
    "price": 5.29,
    "stock": 114,
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 5,
    "name": "Açúcar 1kg",
    "description": "Açúcar refinado",
    "price": 4.99,
    "stock": 58,
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 6,
    "name": "Óleo de Soja 900ml",
    "description": "Óleo de soja refinado",
    "price": 7.99,
    "stock": 0,
    "createdAt": "2026-12-03T00:53:31.512Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT09 — `POST /products` → 201

**Resultado:** ✅ Conforme (status recebido: 201, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json
Authorization: Bearer <token da Alice>

{
  "name": "Macarrão 500g",
  "description": "Macarrão espaguete",
  "price": 4.5,
  "stock": 100
}
```

**2) JSON Schema esperado** (status 201, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number"
    },
    "stock": {
      "type": "integer"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "id": 7,
  "name": "Macarrão 500g",
  "description": "Macarrão espaguete",
  "price": 4.5,
  "stock": 100,
  "createdAt": "2026-12-03T00:54:10.596Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT10 — `POST /products` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json
Authorization: Bearer <token da Alice>

{}
```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Dados do produto inválidos",
  "details": [
    "name é obrigatório",
    "price deve ser um número maior que zero",
    "stock deve ser um inteiro maior ou igual a zero"
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT11 — `POST /products` → 401

**Resultado:** ✅ Conforme (status recebido: 401, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/products
Content-Type: application/json

{
  "name": "Macarrão 500g",
  "description": "Macarrão espaguete",
  "price": 4.5,
  "stock": 100
}
```

**2) JSON Schema esperado** (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT12 — `GET /products/{id}` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1

```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number"
    },
    "stock": {
      "type": "integer"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "id": 1,
  "name": "Arroz 5kg",
  "description": "Arroz branco tipo 1",
  "price": 27.9,
  "stock": 49,
  "createdAt": "2026-12-03T00:53:31.512Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT13 — `GET /products/{id}` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc

```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "id deve ser um inteiro positivo"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT14 — `GET /products/{id}` → 404

**Resultado:** ✅ Conforme (status recebido: 404, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/products/9999

```

**2) JSON Schema esperado** (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Produto não encontrado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT15 — `POST /purchases` → 201

**Resultado:** ✅ Conforme (status recebido: 201, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token da Alice>

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (status 201, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number"
    },
    "status": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz 5kg",
      "unitPrice": 27.9,
      "quantity": 1,
      "subtotal": 27.9
    }
  ],
  "total": 27.9,
  "status": "CONCLUIDA",
  "createdAt": "2026-12-03T00:54:10.600Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT16 — `POST /purchases` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token da Alice>

{
  "items": []
}
```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "items deve ser uma lista com ao menos um produto"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT17 — `POST /purchases` → 401

**Resultado:** ✅ Conforme (status recebido: 401, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT18 — `POST /purchases` → 422

**Resultado:** ✅ Conforme (status recebido: 422, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json
Authorization: Bearer <token da Alice>

{
  "items": [
    {
      "productId": 6,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado** (status 422, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Não foi possível realizar a compra",
  "details": [
    "Estoque insuficiente para \"Óleo de Soja 900ml\" (disponível: 0, solicitado: 1)"
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT19 — `GET /purchases` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer <token da Alice>
```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "userId": {
        "type": "integer"
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer"
            },
            "productName": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number"
            },
            "quantity": {
              "type": "integer"
            },
            "subtotal": {
              "type": "number"
            }
          }
        }
      },
      "total": {
        "type": "number"
      },
      "status": {
        "type": "string"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão 1kg",
        "unitPrice": 8.49,
        "quantity": 2,
        "subtotal": 16.98
      }
    ],
    "total": 44.88,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "productName": "Café 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      }
    ],
    "total": 18.9,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-03T00:53:31.512Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      }
    ],
    "total": 27.9,
    "status": "CONCLUIDA",
    "createdAt": "2026-12-03T00:54:10.600Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT20 — `GET /purchases` → 401

**Resultado:** ✅ Conforme (status recebido: 401, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases

```

**2) JSON Schema esperado** (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT21 — `GET /purchases/{id}` → 200

**Resultado:** ✅ Conforme (status recebido: 200, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer <token da Alice>
```

**2) JSON Schema esperado** (status 200, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number"
    },
    "status": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz 5kg",
      "unitPrice": 27.9,
      "quantity": 1,
      "subtotal": 27.9
    },
    {
      "productId": 2,
      "productName": "Feijão 1kg",
      "unitPrice": 8.49,
      "quantity": 2,
      "subtotal": 16.98
    }
  ],
  "total": 44.88,
  "status": "CONCLUIDA",
  "createdAt": "2026-12-03T00:53:31.512Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

---

### CT22 — `GET /purchases/{id}` → 400

**Resultado:** ✅ Conforme (status recebido: 400, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer <token da Alice>
```

**2) JSON Schema esperado** (status 400, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "id deve ser um inteiro positivo"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT23 — `GET /purchases/{id}` → 401

**Resultado:** ✅ Conforme (status recebido: 401, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1

```

**2) JSON Schema esperado** (status 401, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta

---

### CT24 — `GET /purchases/{id}` → 404

**Resultado:** ✅ Conforme (status recebido: 404, Content-Type: `application/json; charset=utf-8`)

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/9999
Authorization: Bearer <token da Alice>
```

**2) JSON Schema esperado** (status 404, `$ref` resolvidos)

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta**

```json
{
  "error": "Compra não encontrada"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Aviso: $.details: propriedade documentada no schema, mas ausente na resposta
