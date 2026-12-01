import { t, languageTags } from '../i18n/index.js';
import { asset, page } from '../lib/urls.js';
import { socialLinks } from '../data/social.js';

const lang = document.documentElement.dataset.locale || 'es';
const tr = (key, values) => t(lang, key, values);
const dialog = document.querySelector('#experience');
const content = document.querySelector('#dialog-content');
let opener = null;
let outsideStart = false;
const el = (tag, className, text) => { const element = document.createElement(tag); if (className) element.className = className; if (text !== undefined) element.textContent = text; return element; };
const copy = key => el('p', 'dialog-copy', tr(key));
const closeButton = (key = 'Cerrar') => { const button = el('button', 'dialog-secondary', tr(key)); button.type = 'button'; button.addEventListener('click', () => dialog.close()); return button; };
const link = (key, route, suffix = '') => { const a = el('a', 'button', tr(key)); a.href = page(route, lang) + suffix; return a; };
const actions = (...items) => { const row = el('div', 'dialog-actions'); row.append(...items); return row; };
const note = key => el('p', 'dialog-info', tr(key));
function field(key, name, type = 'text', options) {
  const label = el('div', 'dialog-field');
  const caption = el('label', '', tr(key)); caption.htmlFor = 'dialog-' + name;
  const input = el(options ? 'select' : 'input'); input.id = 'dialog-' + name; input.name = name;
  if (options) options.forEach(([value, text]) => { const option = el('option', '', tr(text)); option.value = value; input.append(option); });
  else input.type = type;
  label.append(caption, input); return { label, input };
}
function branch(number) {
  const result = field('Sucursal', 'local', '', [['1', 'Corrientes · Sucursal 1'], ['2', 'Corrientes · Sucursal 2']]);
  result.input.value = String(number); return result;
}
function detailList(rows) {
  const list = el('dl', 'dialog-details');
  for (const [label, value] of rows) { const row = el('div'); row.append(el('dt', '', tr(label)), el('dd', '', tr(value))); list.append(row); }
  return list;
}
const definitions = {
  reserva: { label:'Reservas', title:'Tu próxima mesa.', description:'Elegí el local y contanos cuándo te gustaría venir.', image:'ambiente.webp' },
  evento: { label:'Eventos', title:'Empecemos a imaginarlo.', description:'Contanos qué querés celebrar. Los detalles se conversan con el salón.', image:'redvelvet.webp' },
  gift: { label:'Gift cards', title:'Un regalo con una pizca de rosa.', description:'Un café, una merienda o un encuentro. Un regalo para disfrutar.', image:'redvelvet.webp' },
  promocion: { label:'Meriendas', title:'Una merienda para dos.', description:'Tu persona favorita, una mesa rosa y algo rico para compartir.', image:'waffle.jpg' },
  express: { label:'Menú express', title:'Tu próximo almuerzo.', description:'Una pausa en el día, con el sabor de Panera.', image:'milanesa.jpg' },
  pedido: { label:'Pedidos', title:'Algo rico, en casa.', description:'Elegí la sucursal desde la que te gustaría pedir.', image:'sandwich.webp' },
  empleo: { label:'Nuestro equipo', title:'Sumate al equipo.', description:'Detrás de cada buen momento, hay personas que lo hacen posible.', image:'ambiente.webp' },
  redes: { label:'Nuestras redes', title:'Sigamos en contacto.', description:'Más sabores, historias y momentos para compartir.', image:'neon.webp' },
};
function formView(kind, number) {
  const form = el('form', 'dialog-form'); form.id = 'demo-form';
  const fields = [];
  if (kind === 'reserva') { const local = branch(number); fields.push(local); form.append(local.label); }
  else { const type = field('Tipo de evento', 'tipo', '', [['cumpleanos','Cumpleaños'],['equipo','Encuentro de trabajo'],['otra','Otra celebración']]); fields.push(type); form.append(type.label); }
  const date = field(kind === 'reserva' ? 'Fecha' : 'Fecha tentativa', 'fecha', 'date');
  const today = new Date(); date.input.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const count = field(kind === 'reserva' ? 'Personas' : 'Invitados aproximados', 'personas', 'number'); count.input.min = '1'; count.input.step = '1'; if (kind === 'reserva') count.input.value = '2';
  const pair = el('div', 'form-pair'); pair.append(date.label, count.label); form.append(pair); fields.push(date, count);
  if (kind === 'reserva') { const time = field('Horario preferido', 'hora', 'time'); fields.push(time); form.append(time.label); }
  const help = el('p', 'dialog-form-help', tr('Todos los campos son obligatorios. La disponibilidad se confirma con el local.')); help.id = 'dialog-form-help'; form.append(help);
  fields.forEach(({input}) => { input.required = true; input.setAttribute('aria-describedby', help.id); input.addEventListener('input', () => { if (input.validity.valid) input.removeAttribute('aria-invalid'); }); });
  form.addEventListener('invalid', event => event.target.setAttribute('aria-invalid', 'true'), true);
  const review = el('button', 'button', tr('Ver resumen')); review.type = 'submit'; form.append(actions(review, closeButton('Cancelar')));
  form.addEventListener('submit', event => {
    event.preventDefault(); if (!form.reportValidity()) return;
    const data = new FormData(form);
    const [year, month, day] = String(data.get('fecha')).split('-').map(Number);
    const formattedDate = new Intl.DateTimeFormat(languageTags[lang], { day:'numeric', month:'long', year:'numeric' }).format(new Date(year, month - 1, day));
    const summary = el('section', 'dialog-summary'); summary.setAttribute('aria-labelledby', 'dialog-summary-title');
    const summaryTitle = el('h3', '', tr('Tu consulta, en resumen')); summaryTitle.id = 'dialog-summary-title'; summaryTitle.tabIndex = -1;
    const rows = kind === 'reserva'
      ? [['Sucursal', tr('Sucursal {n}', {n:data.get('local')})], ['Fecha', formattedDate], ['Horario preferido', data.get('hora')], ['Personas', data.get('personas')]]
      : [['Tipo de evento', form.querySelector('[name="tipo"] option:checked').textContent], ['Fecha tentativa', formattedDate], ['Invitados aproximados', data.get('personas')]];
    const details = el('dl', 'dialog-summary-details');
    rows.forEach(([key, value]) => { const row = el('div'); row.append(el('dt', '', tr(key)), el('dd', '', String(value))); details.append(row); });
    const edit = el('button', 'button', tr('Editar datos')); edit.type = 'button'; edit.addEventListener('click', () => { summary.remove(); form.hidden = false; fields[0].input.focus(); });
    summary.append(summaryTitle, details, copy('Podés volver atrás para ajustar los detalles.'), actions(edit, closeButton()));
    form.hidden = true; content.append(summary); summaryTitle.focus(); dialog.querySelector('.dialog-panel').scrollTop = 0;
  });
  return form;
}
function render(kind, number) {
  if (kind === 'reserva' || kind === 'evento') { content.append(formView(kind, number)); return; }
  if (kind === 'gift') {
    content.append(detailList([['Importes','A confirmar'],['Vigencia','A confirmar'],['Sucursales habilitadas','A confirmar']]), copy('En este mockup no se realizan cobros ni se emiten vouchers.'), actions(link('Ver sucursales', 'sucursales'), closeButton()));
  } else if (kind === 'promocion') {
    content.append(copy('Una muestra de cómo presentar una acción del mes con fotografía, detalle de la propuesta y acceso a la sucursal.'), note('No es una promoción vigente. Composición, precio y condiciones pendientes de definir.'), actions(link('Explorar la carta', 'carta'), closeButton()));
  } else if (kind === 'express') {
    content.append(detailList([['Plato del día','A confirmar'],['Días y horarios','A confirmar'],['Precio por sucursal','A confirmar']]), copy('La propuesta vigente se cargará con información aprobada por el restaurante.'), actions(link('Elegir sucursal', 'sucursales'), closeButton()));
  } else if (kind === 'pedido') {
    const local = branch(number); const menuLink = link('Ver carta de este local', 'carta', '?sucursal=' + local.input.value);
    local.input.addEventListener('change', () => { menuLink.href = page('carta', lang) + '?sucursal=' + local.input.value; });
    content.append(local.label, note('El delivery todavía no está conectado. No se generan pedidos desde esta presentación.'), actions(menuLink, closeButton()));
  } else if (kind === 'empleo') {
    content.append(copy('Un espacio para conocer las áreas de trabajo y enviar tu CV al correo oficial de las sucursales de Corrientes.'), note('El correo y las búsquedas abiertas están pendientes de confirmación.'), actions(link('Conocer Panera', 'nosotros'), closeButton()));
  } else if (kind === 'redes') {
    const channels = el('ul', 'dialog-channels');
    socialLinks.forEach(social => {
      const item = el('li'); const anchor = el('a', '', `${social.name} · ${social.handle}`);
      anchor.href = social.url; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; item.append(anchor); channels.append(item);
    });
    content.append(channels, actions(closeButton()));
  }
}
function openDialog(trigger) {
  const kind = trigger.dataset.action; const definition = definitions[kind]; if (!definition) return;
  opener = trigger; content.replaceChildren(); dialog.dataset.kind = kind;
  document.querySelector('#dialog-eyebrow').textContent = tr(definition.label);
  const title = document.querySelector('#dialog-title'); const words = tr(definition.title).split(' '); const accent = words.pop();
  title.replaceChildren(document.createTextNode(words.join(' ') + ' '), el('em', '', accent));
  document.querySelector('#dialog-description').textContent = tr(definition.description);
  document.querySelector('#dialog-visual-label').textContent = tr(definition.label);
  document.querySelector('#dialog-image').src = asset(definition.image);
  render(kind, trigger.dataset.local || document.querySelector('#menu-local')?.value || '1');
  document.documentElement.classList.add('has-open-dialog'); dialog.showModal(); dialog.querySelector('.dialog-panel').scrollTop = 0; title.focus({preventScroll:true});
}
document.querySelectorAll('[data-action]').forEach(trigger => trigger.addEventListener('click', () => openDialog(trigger)));
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
function outside(event) { const rect = dialog.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; }
dialog.addEventListener('pointerdown', event => { outsideStart = event.target === dialog && outside(event); });
dialog.addEventListener('click', event => { if (event.target === dialog && outsideStart && outside(event)) dialog.close(); outsideStart = false; });
dialog.addEventListener('close', () => { document.documentElement.classList.remove('has-open-dialog'); outsideStart = false; if (opener?.isConnected) opener.focus({preventScroll:true}); });

// Keep keyboard navigation within the visible controls, including after editing a summary.
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !dialog.open) return;
  const controls = [...dialog.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')].filter(control => !control.disabled && control.getClientRects().length && !control.closest('[hidden]'));
  const first = controls[0], last = controls.at(-1), active = document.activeElement;
  if (!first) return;
  if (event.shiftKey && (active === first || active === document.querySelector('#dialog-title'))) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (active === last || !dialog.contains(active))) { event.preventDefault(); first.focus(); }
});
