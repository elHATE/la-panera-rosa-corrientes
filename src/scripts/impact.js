import { t } from '../i18n/index.js';
const language = document.documentElement.dataset.locale || 'es';
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const slides=[...document.querySelectorAll('.stack-photo')],stack=document.querySelector('#photo-stack');let current=0,startX=null;
 if(stack && slides.length){
 const names=['Momentos para compartir','Un antojo bien dulce','La mesa está servida'].map(key => t(language, key));
 function paint(){slides.forEach((slide,i)=>{const position=(i-current+slides.length)%slides.length;slide.dataset.position=position;slide.setAttribute('aria-hidden',String(position!==0));});const status=document.querySelector('#deck-status');status.replaceChildren();const count=document.createElement('span');count.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');status.append(count,document.createTextNode(names[current]));}
 function change(step){current=(current+step+slides.length)%slides.length;paint();}
 document.querySelector('#deck-prev').addEventListener('click',()=>change(-1));document.querySelector('#deck-next').addEventListener('click',()=>change(1));
 document.querySelector('.hero-deck').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1);}});
 stack.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')startX=e.clientX;});stack.addEventListener('pointerup',e=>{if(startX!==null&&Math.abs(e.clientX-startX)>45)change(e.clientX<startX?1:-1);startX=null;});stack.addEventListener('pointercancel',()=>startX=null);
 paint();
 }
 const rail=document.querySelector('#gallery-rail'),prev=document.querySelector('#gallery-prev'),next=document.querySelector('#gallery-next');
 if(rail && prev && next){
 function bounds(){const startPadding=parseFloat(getComputedStyle(rail).paddingLeft)||0;prev.disabled=rail.scrollLeft<=startPadding+2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-3;}
 function move(step){const item=rail.querySelector('li');const distance=item.getBoundingClientRect().width+parseFloat(getComputedStyle(rail).gap);rail.scrollBy({left:step*distance,behavior:reduced.matches?'instant':'smooth'});}
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));rail.addEventListener('scroll',bounds,{passive:true});window.addEventListener('resize',bounds);
 rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();rail.scrollTo({left:e.key==='Home'?0:rail.scrollWidth,behavior:reduced.matches?'instant':'smooth'});}});
 let drag=null;rail.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,left:rail.scrollLeft};rail.setPointerCapture(e.pointerId);rail.classList.add('is-dragging');});rail.addEventListener('pointermove',e=>{if(drag)rail.scrollLeft=drag.left+drag.x-e.clientX;});const endDrag=()=>{drag=null;rail.classList.remove('is-dragging');bounds();};rail.addEventListener('pointerup',endDrag);rail.addEventListener('pointercancel',endDrag);rail.addEventListener('lostpointercapture',endDrag);bounds();
 }
})();
