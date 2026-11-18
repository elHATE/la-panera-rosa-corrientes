import { dishes } from '../data/menu.js';
import { asset } from '../lib/urls.js';
let filter='all';
const norm=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const search=document.querySelector('#search'),selector=document.querySelector('#menu-local');
if (search && selector) {
const requestedLocal = new URLSearchParams(location.search).get('sucursal');
if (['1', '2'].includes(requestedLocal)) selector.value = requestedLocal;
function render(){
 const q=norm(search.value.trim());
 const selected=dishes.filter(d=>(filter==='all'||d.cat===filter)&&norm(d.name+' '+d.desc).includes(q));
 document.querySelector('#dishes').innerHTML=selected.map(d=>`<article class="dish"><img src="${asset(d.image)}" alt="${d.name}, fotografía de referencia de marca" width="1333" height="2000" loading="lazy"><h3>${d.name}</h3><p>${d.desc}</p><div class="dish-bottom"><strong>$${d.price.toLocaleString('es-AR')}</strong><span>Precio ilustrativo</span></div></article>`).join('');
 document.querySelector('#empty').hidden=selected.length>0;
 document.querySelector('#menu-status').textContent=selected.length+' '+(selected.length===1?'opción':'opciones')+' de ejemplo · Sucursal '+selector.value+(filter==='all'?'':' · '+(filter==='dulce'?'Desayunos y meriendas':'Almuerzos y cenas'));
 document.querySelector('#reset-menu').hidden=!q&&filter==='all';
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
function resetMenu(){filter='all';search.value='';render();search.focus({preventScroll:true});}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
search.addEventListener('input',render);selector.addEventListener('change',()=>{const url=new URL(location.href);url.searchParams.set('sucursal',selector.value);history.replaceState(null,'',url);render();});
document.querySelector('#reset-menu').addEventListener('click',resetMenu);
document.querySelector('#clear-filters').addEventListener('click',resetMenu);

render();
}

const toggle=document.querySelector('#menu-toggle'),header=document.querySelector('header');
function closeMenu(returnFocus=false){toggle.setAttribute('aria-expanded','false');header.removeAttribute('data-menu-open');if(returnFocus)toggle.focus();}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));header.toggleAttribute('data-menu-open',open);});
document.querySelector('#main-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true')closeMenu(true);});
document.addEventListener('click',e=>{if(!header.contains(e.target))closeMenu();});

const dialog=document.querySelector('#experience'),content=document.querySelector('#dialog-content');
const heading=t=>'<span class="demo-label">Recorrido de ejemplo</span><h2 id="dialog-title">'+t+'</h2><p id="dialog-description" class="dialog-notice">Simulación del sitio: no se envían consultas ni se realizan compras.</p>';
const local=n=>'<label>Sucursal<select name="local"><option value="1" '+(n==='1'?'selected':'')+'>Corrientes · Sucursal 1</option><option value="2" '+(n==='2'?'selected':'')+'>Corrientes · Sucursal 2</option></select></label>';
const views={
 gift:()=>heading('Un regalo con una pizca de rosa.')+'<p>Así se presentaría la compra de gift cards. Los importes, la vigencia y los locales habilitados se definirán con el restaurante.</p><p>En este mockup no se realizan cobros ni se emiten vouchers.</p>',
 express:()=>heading('Tu próximo almuerzo.')+'<p>El menú express tendrá su espacio por sucursal: plato del día, precio, días y horario de vigencia.</p><p>La propuesta vigente se cargará con información aprobada por el restaurante.</p>',
 promocion:()=>heading('Una merienda para dos.')+'<p>Una muestra de cómo presentar una acción del mes con fotografía, detalle de la propuesta y acceso a la sucursal.</p><p>No es una promoción vigente. Composición, precio y condiciones pendientes de definir.</p>',
 pedido:n=>heading('Algo rico, en casa.')+local(n)+'<p>En la web definitiva este paso abrirá el canal de pedidos de la sucursal seleccionada.</p><p>El delivery todavía no está conectado. No se generan pedidos desde esta presentación.</p>',
 empleo:()=>heading('Sumate al equipo.')+'<p>Un espacio para conocer las áreas de trabajo y enviar tu CV al correo oficial de las sucursales de Corrientes.</p><p>El correo y las búsquedas abiertas están pendientes de confirmación.</p>',
 redes:()=>heading('Sigamos en contacto.')+'<p>Acá estarán los perfiles oficiales de Instagram, Facebook y TikTok de los locales.</p><p>Los enlaces se agregarán al confirmar las cuentas del cliente.</p>',
 reserva:n=>heading('Tu próxima mesa.')+'<form id="demo-form">'+local(n)+'<div class="form-pair"><label>Fecha<input name="fecha" type="date" required></label><label>Personas<input name="personas" type="number" min="1" value="2" required></label></div><label>Horario preferido<input name="hora" type="time" required></label><button class="button" type="submit">Simular consulta</button></form>',
 evento:()=>heading('Empecemos a imaginarlo.')+'<form id="demo-form"><div class="form-pair"><label>Tipo de evento<select name="tipo"><option>Cumpleaños</option><option>Encuentro de trabajo</option><option>Otra celebración</option></select></label><label>Invitados aproximados<input name="personas" type="number" min="1" required></label></div><label>Fecha tentativa<input name="fecha" type="date" required></label><button class="button" type="submit">Simular consulta de evento</button></form>'
};
function setupForm(form){
 const now=new Date();form.querySelector('[type=date]').min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 form.addEventListener('submit',e=>{
  e.preventDefault();const data=new FormData(form),summary=document.createElement('div');summary.className='success';summary.setAttribute('role','status');summary.tabIndex=-1;
  const title=document.createElement('h3');title.textContent='¡Así terminaría la consulta!';summary.append(title);
  const values=document.createElement('p');const date=String(data.get('fecha')).split('-').reverse().join('/');
  values.textContent=data.has('local')?'Sucursal '+data.get('local')+' · '+date+' · '+data.get('hora')+' · '+data.get('personas')+' personas':data.get('tipo')+' · '+date+' · '+data.get('personas')+' invitados';summary.append(values);
  const note=document.createElement('p');note.textContent='Esta simulación no envió datos ni confirmó disponibilidad.';summary.append(note);
  const edit=document.createElement('button');edit.type='button';edit.className='text-link';edit.textContent='Editar simulación';edit.addEventListener('click',()=>{summary.remove();form.hidden=false;form.querySelector('select,input').focus();});summary.append(edit);
  form.hidden=true;content.append(summary);summary.focus();
 });
}
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{content.innerHTML=views[b.dataset.action](b.dataset.local||selector?.value||'1');dialog.showModal();const form=content.querySelector('form');if(form)setupForm(form);}));
document.querySelector('#close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

// Links to a specific FAQ open its answer, including after in-page navigation.
function openLinkedAnswer(){
 const answer=document.getElementById(location.hash.slice(1));
 if(answer instanceof HTMLDetailsElement) answer.open=true;
}
openLinkedAnswer();
window.addEventListener('hashchange',openLinkedAnswer);
