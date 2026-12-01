import { getDishes, categories } from '../data/menu.js';
import { selectDishes } from '../lib/menu.js';
import { t } from '../i18n/index.js';

const lang = document.documentElement.dataset.locale || 'es';
const tr = (key, values) => t(lang, key, values);
const dishes = getDishes(lang);
const selector = document.querySelector('#menu-local');
const search = document.querySelector('#search');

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
  const sort = document.querySelector('#menu-sort');
  const results = document.querySelector('#dishes');
  const cards = new Map([...results.querySelectorAll('[data-dish-id]')].map(card => [card.dataset.dishId, card]));
  const branch = new URLSearchParams(location.search).get('sucursal');
  if (['1', '2'].includes(branch)) selector.value = branch;
  function render() {
    const selected = selectDishes(dishes, { category: filter, query: search.value, sort: sort.value });
    const selectedIds = new Set(selected.map(dish => dish.id));
    cards.forEach((card, id) => { card.hidden = !selectedIds.has(id); });
    selected.forEach(dish => results.append(cards.get(dish.id)));
    results.hidden = selected.length === 0;
    document.querySelector('#empty').hidden = selected.length > 0;
    document.querySelector('#menu-status').textContent = tr(selected.length === 1 ? '{count} opción de ejemplo · Sucursal {n}' : '{count} opciones de ejemplo · Sucursal {n}', { count: selected.length, n: selector.value }) + (filter === 'all' ? '' : ' · ' + tr(categories.find(category => category.id === filter).label));
    document.querySelector('#reset-menu').hidden = !search.value.trim() && filter === 'all' && sort.value === 'featured';
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  }
  function reset() { filter = 'all'; search.value = ''; sort.value = 'featured'; render(); search.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
  search.addEventListener('input', render);
  sort.addEventListener('change', render);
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

function openLinkedAnswer() { const answer = document.getElementById(location.hash.slice(1)); if (answer instanceof HTMLDetailsElement) answer.open = true; }
openLinkedAnswer();
window.addEventListener('hashchange', () => { openLinkedAnswer(); syncLanguageLinks(); });
