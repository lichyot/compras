import fs from 'node:fs';

const BASE = 'http://localhost:3000';
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const outFile = process.argv[3];

// ---------- resolução de $ref ----------
const resolveRef = (ref) => ref.replace(/^#\//, '').split('/').reduce((o, k) => o[k], spec);
function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (node && typeof node === 'object') {
    if (node.$ref) return deref(resolveRef(node.$ref));
    const out = {};
    for (const [k, v] of Object.entries(node)) if (k !== 'example') out[k] = deref(v);
    return out;
  }
  return node;
}
function expectedSchema(path, method, status) {
  let resp = spec.paths[path][method].responses[String(status)];
  if (!resp) return null;
  resp = deref(resp);
  return resp.content?.['application/json']?.schema ?? null;
}

// ---------- validador (subset JSON Schema / OpenAPI 3.0) ----------
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
function validate(schema, value, path = '$', errors = [], warnings = []) {
  const t = typeOf(value);
  if (schema.type) {
    const ok =
      schema.type === 'integer' ? Number.isInteger(value) :
      schema.type === 'number' ? t === 'number' :
      schema.type === t;
    if (!ok) { errors.push(`${path}: esperado tipo "${schema.type}", recebido "${t}" (${JSON.stringify(value)})`); return { errors, warnings }; }
  }
  if (schema.format === 'date-time' && t === 'string' && Number.isNaN(Date.parse(value)))
    errors.push(`${path}: valor "${value}" não está no formato date-time`);
  if (schema.format === 'email' && t === 'string' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))
    errors.push(`${path}: valor "${value}" não está no formato email`);
  if (t === 'object' && schema.properties) {
    for (const r of schema.required || []) if (!(r in value)) errors.push(`${path}: propriedade obrigatória "${r}" ausente`);
    for (const [k, sub] of Object.entries(schema.properties)) {
      if (k in value) validate(sub, value[k], `${path}.${k}`, errors, warnings);
      else warnings.push(`${path}.${k}: propriedade documentada no schema, mas ausente na resposta`);
    }
    for (const k of Object.keys(value))
      if (!(k in schema.properties)) warnings.push(`${path}.${k}: propriedade presente na resposta, mas não documentada no schema`);
  }
  if (t === 'array' && schema.items) value.forEach((v, i) => validate(schema.items, v, `${path}[${i}]`, errors, warnings));
  return { errors, warnings };
}

// ---------- execução ----------
async function call(method, path, { body, token, rawBody } = {}) {
  const headers = {};
  if (body !== undefined || rawBody !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: rawBody ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: res.status, contentType: res.headers.get('content-type'), text, json, headers };
}

const results = [];
async function test(id, opPath, method, expectedStatus, reqPath, opts = {}) {
  const schema = expectedSchema(opPath, method.toLowerCase(), expectedStatus);
  const r = await call(method, reqPath, opts);
  const errors = [];
  let warnings = [];
  if (r.status !== expectedStatus) errors.push(`Status code recebido ${r.status}, esperado ${expectedStatus} (o schema validado abaixo é o do status ${expectedStatus})`);
  if (!r.contentType?.includes('application/json')) errors.push(`Content-Type "${r.contentType}" diferente de application/json`);
  if (r.json === undefined) errors.push('Corpo da resposta não é um JSON válido');
  else if (schema) { const v = validate(schema, r.json); errors.push(...v.errors); warnings = v.warnings; }
  const headersShown = { ...r.headers };
  if (opts.token) headersShown.Authorization = 'Bearer <token da Alice>';
  results.push({
    id, operation: `${method} ${opPath}`, expectedStatus,
    request: { method, url: BASE + reqPath, headers: headersShown, body: opts.rawBody ?? (opts.body !== undefined ? opts.body : null) },
    receivedStatus: r.status, contentType: r.contentType,
    expectedSchema: schema, responseBody: r.json ?? r.text,
    errors, warnings, passed: errors.length === 0,
  });
}

const login = await call('POST', '/auth/login', { body: { email: 'alice@teste.com', password: '123456' } });
const token = login.json.token;
const uniq = Date.now();

await test('CT01', '/health', 'GET', 200, '/health');

await test('CT02', '/auth/register', 'POST', 201, '/auth/register', { body: { name: 'Diego Costa', email: `diego.${uniq}@teste.com`, password: '123456' } });
await test('CT03', '/auth/register', 'POST', 400, '/auth/register', { body: {} });
await test('CT04', '/auth/register', 'POST', 409, '/auth/register', { body: { name: 'Alice Silva', email: 'alice@teste.com', password: '123456' } });

await test('CT05', '/auth/login', 'POST', 200, '/auth/login', { body: { email: 'alice@teste.com', password: '123456' } });
await test('CT06', '/auth/login', 'POST', 400, '/auth/login', { body: {} });
await test('CT07', '/auth/login', 'POST', 401, '/auth/login', { body: { email: 'alice@teste.com', password: 'senhaerrada' } });

await test('CT08', '/products', 'GET', 200, '/products');

await test('CT09', '/products', 'POST', 201, '/products', { token, body: { name: 'Macarrão 500g', description: 'Macarrão espaguete', price: 4.5, stock: 100 } });
await test('CT10', '/products', 'POST', 400, '/products', { token, body: {} });
await test('CT11', '/products', 'POST', 401, '/products', { body: { name: 'Macarrão 500g', description: 'Macarrão espaguete', price: 4.5, stock: 100 } });

await test('CT12', '/products/{id}', 'GET', 200, '/products/1');
await test('CT13', '/products/{id}', 'GET', 400, '/products/abc');
await test('CT14', '/products/{id}', 'GET', 404, '/products/9999');

await test('CT15', '/purchases', 'POST', 201, '/purchases', { token, body: { items: [{ productId: 1, quantity: 1 }] } });
await test('CT16', '/purchases', 'POST', 400, '/purchases', { token, body: { items: [] } });
await test('CT17', '/purchases', 'POST', 401, '/purchases', { body: { items: [{ productId: 1, quantity: 1 }] } });
await test('CT18', '/purchases', 'POST', 422, '/purchases', { token, body: { items: [{ productId: 6, quantity: 1 }] } });

await test('CT19', '/purchases', 'GET', 200, '/purchases', { token });
await test('CT20', '/purchases', 'GET', 401, '/purchases');

await test('CT21', '/purchases/{id}', 'GET', 200, '/purchases/1', { token });
await test('CT22', '/purchases/{id}', 'GET', 400, '/purchases/abc', { token });
await test('CT23', '/purchases/{id}', 'GET', 401, '/purchases/1');
await test('CT24', '/purchases/{id}', 'GET', 404, '/purchases/9999', { token });

fs.writeFileSync(outFile, JSON.stringify(results, null, 2));
for (const r of results)
  console.log(`${r.id} ${r.passed ? 'PASS' : 'FAIL'} ${r.operation} -> esperado ${r.expectedStatus}, recebido ${r.receivedStatus} | erros=${r.errors.length} avisos=${r.warnings.length}`);
for (const r of results) if (r.errors.length || r.warnings.length) console.log(r.id, JSON.stringify(r.errors), JSON.stringify(r.warnings));
