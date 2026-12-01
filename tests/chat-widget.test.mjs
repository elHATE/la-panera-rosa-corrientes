import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { chatCopy } from '../src/data/chat.js';
const code = readFileSync(new URL('../src/scripts/chat.js', import.meta.url), 'utf8').replaceAll('export ', '');
function harness(fetcher, initial = '[]', blockedStorage = false) {
  class Element extends EventTarget {
    hidden = false; disabled = false; value = ''; textContent = ''; children = []; attributes = {}; scrollHeight = 100;
    setAttribute(key, value) { this.attributes[key] = value; }
    append(value) { value.parent = this; this.children.push(value); }
    remove() { this.parent.children = this.parent.children.filter(item => item !== this); }
    replaceChildren() { this.children = []; }
    focus() { document.activeElement = this; }
    contains(value) { return Object.values(this.elements || {}).includes(value); }
    querySelector(selector) { return this.elements?.[selector]; }
    querySelectorAll() { return []; }
  }
  const document = new Element(); document.body = new Element(); document.activeElement = document.body;
  document.createElement = () => new Element();
  const key = 'chat_history_panera-rosa_es', data = new Map([[key, initial]]);
  const storage = fn => (...args) => { if (blockedStorage) throw Error(); return fn(...args); };
  const sessionStorage = { getItem: storage(key => data.get(key)), setItem: storage((key, value) => data.set(key, value)), removeItem: storage(key => data.delete(key)) };
  let Constructor, timeout;
  vm.runInNewContext(code, { HTMLElement: Element, document, sessionStorage, customElements: { get() {}, define(name, constructor) { Constructor = constructor; } }, window: { setTimeout(fn) { timeout = fn; return 1; }, clearTimeout() {} }, AbortController, fetch: fetcher });
  const chat = new Constructor(); chat.dataset = { locale: 'es', webhookUrl: 'https://example.test/chat', copy: JSON.stringify(chatCopy.es) };
  chat.elements = Object.fromEntries(['panel', 'toggle', 'close', 'reset', 'form', 'input', 'send', 'retry', 'messages', 'status', 'error', 'error-text', 'suggestions'].map(name => [`[data-chat-${name}]`, new Element()]));
  chat.connectedCallback();
  const element = name => chat.elements[`[data-chat-${name}]`];
  const click = name => element(name).dispatchEvent(new Event('click'));
  const submit = value => { element('input').value = value; element('form').dispatchEvent(new Event('submit', { cancelable: true })); };
  return { chat, element, click, submit, data, key, timeout: () => timeout() };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
const ok = reply => ({ ok: true, json: async () => ({ reply }) });
test('current message and welcome are excluded from history; renders plain text', async () => {
  const calls = [];
  const h = harness(async (url, options) => { calls.push(JSON.parse(options.body)); return ok('<b>Respuesta</b>'); });
  h.submit('Carta'); h.submit('Duplicado'); await settle();
  assert.deepEqual(calls, [{ clientId: 'panera-rosa', locale: 'es', message: 'Carta', history: [] }]);
  assert.equal(h.element('messages').children.at(-1).textContent, '<b>Respuesta</b>');
  h.submit('Reservas'); await settle(); assert.equal(calls[1].history.length, 2);
  const restored = harness(async () => ok('Hola'), h.data.get(h.key));
  assert.equal(restored.element('messages').children.length, 5);
});
test('retry and replacement after failure never duplicate or send failed turns', async () => {
  let count = 0; const calls = [];
  const h = harness(async (url, options) => { calls.push(JSON.parse(options.body)); if (++count === 1) throw Error('Offline'); return ok('Listo'); });
  h.submit('Hola'); await settle(); h.click('retry'); await settle();
  assert.equal(h.element('messages').children.length, 3);
  assert.equal(calls[1].history.length, 0);
  assert.equal(JSON.parse(h.data.get(h.key)).length, 2);
  const replacement = harness(async () => { throw Error(); });
  replacement.submit('Uno'); await settle(); replacement.submit('Dos'); await settle();
  assert.equal(replacement.element('messages').children.length, 2);
  assert.equal(replacement.element('messages').children.at(-1).textContent, 'Dos');
});
test('reset aborts and ignores a late response', async () => {
  let resolve, signal;
  const h = harness((url, options) => { signal = options.signal; return new Promise(done => { resolve = done; }); });
  h.submit('Hola'); h.click('reset'); assert.equal(signal.aborted, true);
  resolve(ok('Late')); await settle();
  assert.equal(h.data.has(h.key), false); assert.equal(h.element('messages').children.length, 1);
});
test('timeout, malformed responses and blocked storage recover controls', async () => {
  const h = harness((url, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(Error('Timeout')))), 'invalid', true);
  h.submit('Hola'); h.timeout(); await settle();
  assert.equal(h.element('send').disabled, false); assert.equal(h.element('error').hidden, false);
  for (const reply of ['', 42, 'x'.repeat(12001)]) {
    const invalid = harness(async () => ok(reply)); invalid.submit('Hola'); await settle();
    assert.equal(invalid.element('error').hidden, false); assert.equal(invalid.element('input').disabled, false);
  }
});
