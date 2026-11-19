/** Menu filtering is shared by the browser and its behavioural checks. */
export const normalizeSearch = value => value.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export function selectDishes(dishes, {category = 'all', query = '', sort = 'featured'} = {}) {
  const needle = normalizeSearch(query.trim());
  const result = dishes.filter(dish => (category === 'all' || dish.cat === category) && normalizeSearch(dish.name + ' ' + dish.desc).includes(needle));
  if (sort === 'price-asc') result.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc') result.sort((a,b) => b.price - a.price);
  return result;
}
