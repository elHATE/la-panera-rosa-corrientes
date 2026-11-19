import assert from 'node:assert/strict';
import { selectDishes, normalizeSearch } from '../src/lib/menu.js';
const menu = [
  {id:'coffee',name:'Waffle & café',desc:'Café con leche',cat:'dulce',price:17500},
  {id:'toast',name:'French toast',desc:'Brioche y frutos rojos',cat:'dulce',price:18900},
  {id:'brunch',name:'Brunch para compartir',desc:'Opciones dulces y saladas',cat:'brunch',price:32500},
  {id:'lunch',name:'Almuerzo',desc:'Una pausa para comer',cat:'salado',price:24900},
];
assert.equal(normalizeSearch('CAFÉ'), 'cafe');
assert.deepEqual(selectDishes(menu,{query:'  CAFE  '}).map(d=>d.id),['coffee']);
assert.deepEqual(selectDishes(menu,{category:'dulce',query:'brioche'}).map(d=>d.id),['toast']);
assert.deepEqual(selectDishes(menu,{category:'brunch'}).map(d=>d.id),['brunch']);
assert.deepEqual(selectDishes(menu,{category:'salado',query:'cafe'}),[]);
assert.deepEqual(selectDishes(menu,{sort:'price-desc'}).map(d=>d.id),['brunch','lunch','toast','coffee']);
assert.deepEqual(selectDishes(menu,{category:'dulce',sort:'price-asc'}).map(d=>d.id),['coffee','toast']);
assert.deepEqual(menu.map(d=>d.id),['coffee','toast','brunch','lunch'],'Sorting must not mutate the catalog');
assert.equal(selectDishes(menu).length,4,'Reset defaults must restore the full menu');
console.log('Menu checks passed: accent-insensitive search, combined filters, empty state, sorting and reset defaults.');
