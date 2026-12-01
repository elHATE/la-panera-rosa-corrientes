export function boundedHistory(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  let size = 0;
  // Keep complete user/assistant pairs, with the same limits as the server.
  const candidates = value.slice(-40);
  for (let i = candidates.length - 2; i >= 0; i -= 2) {
    const user = candidates[i], assistant = candidates[i + 1];
    if (user?.role !== 'user' || assistant?.role !== 'assistant' ||
        typeof user.content !== 'string' || typeof assistant.content !== 'string' ||
        !user.content.trim() || !assistant.content.trim() ||
        user.content.length > 2000 || assistant.content.length > 12000) continue;
    size += user.content.length + assistant.content.length;
    if (size > 16000) break;
    result.unshift({ role: 'user', content: user.content }, { role: 'assistant', content: assistant.content });
  }
  return result;
}

export class PaneraChat extends HTMLElement {
  connectedCallback() {
    if (this.cleanup) return;
    const get = name => this.querySelector(`[data-chat-${name}]`);
    const panel = get('panel'), toggle = get('toggle'), close = get('close'), reset = get('reset');
    const form = get('form'), input = get('input'), send = get('send'), log = get('messages');
    const status = get('status'), error = get('error'), errorText = get('error-text'), retry = get('retry'), suggestions = get('suggestions');
    const copy = JSON.parse(this.dataset.copy);
    const key = `chat_history_panera-rosa_${this.dataset.locale}`;
    let history = [], busy = false, failedMessage = null, pendingBubble = null;
    this.requestId = (this.requestId || 0) + 1;
    const save = () => { try { sessionStorage.setItem(key, JSON.stringify(history)); } catch {} };
    const bubble = (role, content) => {
      const element = document.createElement('p');
      element.className = `panera-chat-bubble panera-chat-bubble-${role}`;
      element.setAttribute('aria-label', role === 'user' ? copy.you : copy.assistant);
      element.textContent = content;
      log.append(element); log.scrollTop = log.scrollHeight;
      return element;
    };
    const render = () => {
      log.replaceChildren(); bubble('assistant', copy.welcome);
      history.forEach(item => bubble(item.role, item.content));
      suggestions.hidden = history.length > 0;
    };
    try { history = boundedHistory(JSON.parse(sessionStorage.getItem(key) || '[]')); } catch {}
    render();
    const setOpen = open => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? copy.close : copy.open);
      if (open) { log.scrollTop = log.scrollHeight; (busy ? close : input).focus(); }
      else toggle.focus();
    };
    const setBusy = value => {
      busy = value; input.disabled = send.disabled = retry.disabled = value;
      suggestions.querySelectorAll('button').forEach(button => button.disabled = value);
      status.textContent = value ? copy.thinking : '';
      form.setAttribute('aria-busy', String(value));
    };
    const submit = async (value, isRetry = false) => {
      const message = value.trim().slice(0, 2000);
      if (busy || !message) return;
      if (!isRetry) { pendingBubble?.remove(); pendingBubble = bubble('user', message); }
      failedMessage = null; input.value = ''; error.hidden = true; suggestions.hidden = true;
      setBusy(true);
      const id = ++this.requestId, controller = new AbortController();
      this.controller = controller;
      const timer = window.setTimeout(() => controller.abort(), 60000);
      try {
        const endpoint = this.dataset.webhookUrl?.trim();
        if (!endpoint) throw new Error('unconfigured');
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', signal: controller.signal,
          body: JSON.stringify({ clientId: 'panera-rosa', locale: this.dataset.locale, message, history }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (typeof data?.reply !== 'string' || !data.reply.trim() || data.reply.length > 12000) throw new Error('Invalid reply');
        if (id !== this.requestId) return;
        history = boundedHistory([...history, { role: 'user', content: message }, { role: 'assistant', content: data.reply.trim() }]);
        pendingBubble = null; bubble('assistant', data.reply.trim()); save();
      } catch (cause) {
        if (id !== this.requestId) return;
        failedMessage = message;
        errorText.textContent = cause.message === 'unconfigured' ? copy.unconfigured : copy.unavailable;
        error.hidden = false; retry.hidden = cause.message === 'unconfigured';
      } finally {
        window.clearTimeout(timer);
        if (id === this.requestId) {
          this.controller = null; setBusy(false);
          if (!panel.hidden && this.contains(document.activeElement)) input.focus();
        }
      }
    };
    const events = [];
    const on = (element, event, handler) => { element.addEventListener(event, handler); events.push(() => element.removeEventListener(event, handler)); };
    on(toggle, 'click', () => setOpen(panel.hidden));
    on(close, 'click', () => setOpen(false));
    on(form, 'submit', event => { event.preventDefault(); void submit(input.value); });
    on(retry, 'click', () => { if (failedMessage) void submit(failedMessage, true); });
    on(suggestions, 'click', event => { const button = event.target.closest('[data-chat-question]'); if (button) void submit(button.dataset.chatQuestion); });
    on(reset, 'click', () => {
      ++this.requestId; this.controller?.abort(); this.controller = null;
      history = []; failedMessage = null; pendingBubble = null;
      try { sessionStorage.removeItem(key); } catch {}
      error.hidden = true; input.value = ''; setBusy(false); render();
      status.textContent = copy.restarted; input.focus();
    });
    on(this, 'keydown', event => { if (event.key === 'Escape' && !panel.hidden && this.contains(document.activeElement)) { event.stopPropagation(); setOpen(false); } });
    this.cleanup = () => events.forEach(remove => remove());
  }
  disconnectedCallback() { ++this.requestId; this.controller?.abort(); this.cleanup?.(); this.cleanup = null; }
}
if (!customElements.get('panera-chat')) customElements.define('panera-chat', PaneraChat);
