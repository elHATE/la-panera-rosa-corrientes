import { t } from '../i18n/index.js';
export const dishes=[
 {id:'french-toast',name:'French toast',desc:'Brioche dorado, frutos rojos y ese toque dulce que cambia el día.',price:18900,cat:'dulce',image:'frenchtoast.jpg'},
 {id:'brunch',name:'Brunch para compartir',desc:'Una mesa con opciones dulces y saladas para disfrutar sin apuro.',price:32500,cat:'brunch',image:'brunch.jpg'},
 {id:'waffle',name:'Waffle & café',desc:'Una pausa con waffle, algo dulce y tu café favorito.',price:17500,cat:'dulce',image:'waffle.jpg'},
 {id:'almuerzo',name:'Almuerzo en Panera',desc:'Sabores para cortar el día y quedarse un ratito más.',price:24900,cat:'salado',image:'milanesa.jpg'}
];

export const categories = [{id:'all',label:'Toda la carta'},{id:'brunch',label:'Brunch'},{id:'dulce',label:'Dulce'},{id:'salado',label:'Salado'}];

export function getDishes(lang='es'){return dishes.map(dish=>({...dish,name:t(lang,dish.name),desc:t(lang,dish.desc)}));}
