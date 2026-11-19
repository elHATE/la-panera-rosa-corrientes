import { t } from '../i18n/index.js';
export const dishes=[
 {name:'French toast',desc:'Brioche dorado, frutos rojos y ese toque dulce que cambia el día.',price:18900,cat:'dulce',image:'frenchtoast.jpg'},
 {name:'Brunch para compartir',desc:'Una mesa con opciones dulces y saladas para disfrutar sin apuro.',price:32500,cat:'salado',image:'brunch.jpg'},
 {name:'Waffle & café',desc:'Una pausa con waffle, algo dulce y tu café favorito.',price:17500,cat:'dulce',image:'waffle.jpg'},
 {name:'Almuerzo en Panera',desc:'Sabores para cortar el día y quedarse un ratito más.',price:24900,cat:'salado',image:'milanesa.jpg'}
];

export function getDishes(lang='es'){return dishes.map(dish=>({...dish,name:t(lang,dish.name),desc:t(lang,dish.desc)}));}
