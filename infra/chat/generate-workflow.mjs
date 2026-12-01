import { readFileSync, writeFileSync } from 'node:fs';
const jsCode = readFileSync(new URL('./preparar-consulta.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const origins = 'https://elhate.github.io,http://127.0.0.1:4321,http://localhost:4321,http://127.0.0.1:4322';
const node = (name, type, typeVersion, position, parameters, extra = {}) => ({ id: `panera-${name.toLowerCase().replaceAll(' ', '-')}`, name, type: `n8n-nodes-base.${type}`, typeVersion, position, parameters, ...extra });
const ok = "typeof $json.message?.content === 'string' && $json.message.content.trim() && $json.message.content.length <= 12000";
const workflow = {
  name: 'La Panera Rosa - Asistente demo', active: false,
  nodes: [
    node('Webhook Panera', 'webhook', 2, [0, 0], { httpMethod: 'POST', path: 'panera-rosa-chat', responseMode: 'responseNode', options: { allowedOrigins: origins } }, { webhookId: 'panera-rosa-chat' }),
    node('Preparar consulta', 'code', 2, [240, 0], { jsCode }),
    node('Consulta valida', 'if', 2.2, [480, 0], { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }, conditions: [{ id: 'panera-valid', leftValue: '={{ $json.valid }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} }),
    node('Consultar Ollama', 'httpRequest', 4.2, [720, -100], { method: 'POST', url: 'http://192.168.100.138:11434/api/chat', sendBody: true, specifyBody: 'json', jsonBody: '={{ $json.ollamaBody }}', options: { timeout: 55000 } }, { onError: 'continueRegularOutput' }),
    node('Responder al sitio', 'respondToWebhook', 1.4, [960, -100], { respondWith: 'json', responseBody: `={{ ${ok} ? { reply: $json.message.content.trim() } : { error: 'Asistente temporalmente no disponible' } }}`, options: { responseCode: `={{ ${ok} ? 200 : 502 }}` } }),
    node('Rechazar consulta', 'respondToWebhook', 1.4, [720, 140], { respondWith: 'json', responseBody: '={{ { error: $json.error } }}', options: { responseCode: 400 } }),
  ],
  connections: {},
  settings: { executionOrder: 'v1', saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false }, pinData: {},
};
const edge = name => [{ node: name, type: 'main', index: 0 }];
workflow.connections = {
  'Webhook Panera': { main: [edge('Preparar consulta')] },
  'Preparar consulta': { main: [edge('Consulta valida')] },
  'Consulta valida': { main: [edge('Consultar Ollama'), edge('Rechazar consulta')] },
  'Consultar Ollama': { main: [edge('Responder al sitio')] },
};
writeFileSync(new URL('./panera-rosa-chat.workflow.json', import.meta.url), JSON.stringify(workflow, null, 2) + '\n');
