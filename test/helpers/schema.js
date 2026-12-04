const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const swagger = require('../../src/docs/swagger.json');

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

// Resolve recursivamente os $ref internos do Swagger (#/components/...)
const resolverRef = (ref) => ref.replace(/^#\//, '').split('/').reduce((obj, chave) => obj[chave], swagger);
function desreferenciar(no) {
  if (Array.isArray(no)) return no.map(desreferenciar);
  if (no && typeof no === 'object') {
    if (no.$ref) return desreferenciar(resolverRef(no.$ref));
    const saida = {};
    for (const [chave, valor] of Object.entries(no)) if (chave !== 'example') saida[chave] = desreferenciar(valor);
    return saida;
  }
  return no;
}

/** Retorna o JSON Schema documentado no Swagger para operação + status code. */
function obterSchema(caminho, metodo, status) {
  const resposta = swagger.paths[caminho]?.[metodo.toLowerCase()]?.responses?.[String(status)];
  if (!resposta) throw new Error(`Status ${status} não documentado para ${metodo.toUpperCase()} ${caminho}`);
  const schema = desreferenciar(resposta).content?.['application/json']?.schema;
  if (!schema) throw new Error(`Sem schema application/json para ${metodo.toUpperCase()} ${caminho} ${status}`);
  return schema;
}

/** Valida o corpo contra o schema; retorna a lista de erros (vazia se válido). */
function validarSchema(caminho, metodo, status, corpo) {
  const validar = ajv.compile(obterSchema(caminho, metodo, status));
  return validar(corpo) ? [] : validar.errors.map((e) => `${e.instancePath || '$'} ${e.message}`);
}

module.exports = { obterSchema, validarSchema };
