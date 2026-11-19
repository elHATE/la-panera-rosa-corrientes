import { getDishes } from '../data/menu.js';
import { asset } from '../lib/urls.js';
import { t, formatPrice, languageTags } from '../i18n/index.js';

const lang = document.documentElement.dataset.locale || 'es';
const tr = (key, values) => t(lang, key, values);
const dishes = getDishes(lang);
const selector = document.querySelector('#menu-local');
const search = document.querySelector('#search');
const normalize = value => value.toLocaleLowerCase(languageTags[lang]).normalize('NFD').replace(/\p{M}/gu, '');

function syncLanguageLinks() {
  document.querySelectorAll('[data-language]').forEach(link => {
    const target = new URL(link.href);
    const branch = new URLSearchParams(location.search).get('sucursal');
    target.search = '';
    if (['1', '2'].includes(branch)) target.searchParams.set('sucursal', branch);
    target.hash = location.hash;
    link.href = target.href;
  });
}
syncLanguageLinks();
document.querySelectorAll('[data-language]').forEach(link => link.addEventListener('click', syncLanguageLinks));

if (search && selector) {
  let filter = 'all';
  const branch = new URLSearchParams(location.search).get('sucursal');
  if (['1', '2'].includes(branch)) selector.value = branch;
  function render() {
    const query = normalize(search.value.trim());
    const selected = dishes.filter(dish => (filter === 'all' || dish.cat === filter) && normalize(dish.name + ' ' + dish.desc).includes(query));
    document.querySelector('#dishes').innerHTML = selected.map(dish => '<article class="dish"><img src="' + asset(dish.image) + '" alt="' + dish.name + ', ' + tr('fotografía de referencia de marca') + '" width="1333" height="2000" loading="lazy"><h3>' + dish.name + '</h3><p>' + dish.desc + '</p><div class="dish-bottom"><strong>' + formatPrice(dish.price, lang) + '</strong><span>' + tr('Precio ilustrativo') + '</span></div></article>').join('');
    document.querySelector('#empty').hidden = selected.length > 0;
    document.querySelector('#menu-status').textContent = tr(selected.length === 1 ? '{count} opción de ejemplo · Sucursal {n}' : '{count} opciones de ejemplo · Sucursal {n}', { count: selected.length, n: selector.value }) + (filter === 'all' ? '' : ' · ' + tr(filter === 'dulce' ? 'Desayunos y meriendas' : 'Almuerzos y cenas'));
    document.querySelector('#reset-menu').hidden = !query && filter === 'all';
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  }
  function reset() { filter = 'all'; search.value = ''; render(); search.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
  search.addEventListener('input', render);
  selector.addEventListener('change', () => { const url = new URL(location.href); url.searchParams.set('sucursal', selector.value); history.replaceState(null, '', url); syncLanguageLinks(); render(); });
  document.querySelector('#reset-menu').addEventListener('click', reset);
  document.querySelector('#clear-filters').addEventListener('click', reset);
  render();
}

const toggle = document.querySelector('#menu-toggle'), header = document.querySelector('header');
function closeMenu(returnFocus = false) { toggle.setAttribute('aria-expanded', 'false'); header.removeAttribute('data-menu-open'); if (returnFocus) toggle.focus(); }
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); header.toggleAttribute('data-menu-open', open); });
document.querySelector('#main-nav').addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { const languages = document.querySelector('.language-switcher'); if (languages.open) { languages.open = false; languages.querySelector('summary').focus(); } else if (toggle.getAttribute('aria-expanded') === 'true') closeMenu(true); } });
document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); const languages = document.querySelector('.language-switcher'); if (!languages.contains(event.target)) languages.open = false; });

const dialog = document.querySelector('#experience'), content = document.querySelector('#dialog-content');
const paragraph = text => '<p>' + tr(text) + '</p>';
const heading = text => '<span class="demo-label">' + tr('Recorrido de ejemplo') + '</span><h2 id="dialog-title">' + tr(text) + '</h2><p id="dialog-description" class="dialog-notice">' + tr('Simulación del sitio: no se envían consultas ni se realizan compras.') + '</p>';
const label = (text, field) => '<label>' + tr(text) + field + '</label>';
const input = (name, type, attributes = '') => '<input name="' + name + '" type="' + type + '" required ' + attributes + '>';
const submit = text => '<button class="button" type="submit">' + tr(text) + '</button>';
const local = number => label('Sucursal', '<select name="local">' + [1, 2].map(n => '<option value="' + n + '" ' + (String(n) === String(number) ? 'selected' : '') + '>Corrientes · ' + tr('Sucursal {n}', { n }) + '</option>').join('') + '</select>');
const views = {
  gift: () => heading('Un regalo con una pizca de rosa.') + paragraph('Así se presentaría la compra de gift cards. Los importes, la vigencia y los locales habilitados se definirán con el restaurante.') + paragraph('En este mockup no se realizan cobros ni se emiten vouchers.'),
  express: () => heading('Tu próximo almuerzo.') + paragraph('El menú express tendrá su espacio por sucursal: plato del día, precio, días y horario de vigencia.') + paragraph('La propuesta vigente se cargará con información aprobada por el restaurante.'),
  promocion: () => heading('Una merienda para dos.') + paragraph('Una muestra de cómo presentar una acción del mes con fotografía, detalle de la propuesta y acceso a la sucursal.') + paragraph('No es una promoción vigente. Composición, precio y condiciones pendientes de definir.'),
  pedido: n => heading('Algo rico, en casa.') + local(n) + paragraph('En la web definitiva este paso abrirá el canal de pedidos de la sucursal seleccionada.') + paragraph('El delivery todavía no está conectado. No se generan pedidos desde esta presentación.'),
  empleo: () => heading('Sumate al equipo.') + paragraph('Un espacio para conocer las áreas de trabajo y enviar tu CV al correo oficial de las sucursales de Corrientes.') + paragraph('El correo y las búsquedas abiertas están pendientes de confirmación.'),
  redes: () => heading('Sigamos en contacto.') + paragraph('Acá estarán los perfiles oficiales de Instagram, Facebook y TikTok de los locales.') + paragraph('Los enlaces se agregarán al confirmar las cuentas del cliente.'),
  reserva: n => heading('Tu próxima mesa.') + '<form id="demo-form">' + local(n) + '<div class="form-pair">' + label('Fecha', input('fecha', 'date')) + label('Personas', input('personas', 'number', 'min="1" value="2"')) + '</div>' + label('Horario preferido', input('hora', 'time')) + submit('Simular consulta') + '</form>',
  evento: () => heading('Empecemos a imaginarlo.') + '<form id="demo-form"><div class="form-pair">' + label('Tipo de evento', '<select name="tipo">' + ['Cumpleaños', 'Encuentro de trabajo', 'Otra celebración'].map(type => '<option>' + tr(type) + '</option>').join('') + '</select>') + label('Invitados aproximados', input('personas', 'number', 'min="1"')) + '</div>' + label('Fecha tentativa', input('fecha', 'date')) + submit('Simular consulta de evento') + '</form>',
};
function setupForm(form) {
  const now = new Date();
  form.querySelector('[type=date]').min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form), summary = document.createElement('div');
    summary.className = 'success'; summary.setAttribute('role', 'status'); summary.tabIndex = -1;
    const title = document.createElement('h3'); title.textContent = tr('¡Así terminaría la consulta!'); summary.append(title);
    const dateParts = String(data.get('fecha')).split('-').map(Number);
    const date = new Intl.DateTimeFormat(languageTags[lang]).format(new Date(dateParts[0], dateParts[1] - 1, dateParts[2]));
    const values = document.createElement('p');
    values.textContent = data.has('local') ? tr('Sucursal {n}', { n: data.get('local') }) + ' · ' + date + ' · ' + data.get('hora') + ' · ' + data.get('personas') + ' ' + tr('personas') : data.get('tipo') + ' · ' + date + ' · ' + data.get('personas') + ' ' + tr('invitados'); summary.append(values);
    const note = document.createElement('p'); note.textContent = tr('Esta simulación no envió datos ni confirmó disponibilidad.'); summary.append(note);
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'text-link'; edit.textContent = tr('Editar simulación'); edit.addEventListener('click', () => { summary.remove(); form.hidden = false; form.querySelector('select,input').focus(); }); summary.append(edit);
    form.hidden = true; content.append(summary); summary.focus();
  });
}
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => { content.innerHTML = views[button.dataset.action](button.dataset.local || selector?.value || '1'); dialog.showModal(); const form = content.querySelector('form'); if (form) setupForm(form); }));
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
function openLinkedAnswer() { const answer = document.getElementById(location.hash.slice(1)); if (answer instanceof HTMLDetailsElement) answer.open = true; }
openLinkedAnswer();
window.addEventListener('hashchange', () => { openLinkedAnswer(); syncLanguageLinks(); });
