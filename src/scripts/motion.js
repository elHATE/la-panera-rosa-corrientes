// One-time photo and celebration reveals; content remains visible without JS.
(()=>{
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
 const running=new Set();
 const play=(element,frames,options)=>{if(preference.matches)return;const animation=element.animate(frames,options);running.add(animation);animation.finished.catch(()=>{}).finally(()=>running.delete(animation));};
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   observer.unobserve(entry.target);
   const options={duration:650,easing:'cubic-bezier(.16,1,.3,1)'};
   if(entry.target.classList.contains('event-art'))play(entry.target,[{opacity:.5,transform:'rotate(-5deg) translateY(18px)'},{opacity:1,transform:getComputedStyle(entry.target).transform}],options);
   else if(entry.target.classList.contains('feature'))play(entry.target,[{clipPath:'inset(8% 0 0 0)',opacity:.6},{clipPath:'inset(0)',opacity:1}],options);
   else entry.target.querySelectorAll('img').forEach((img,i)=>play(img,[{opacity:.3,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],{...options,duration:500,delay:i*65}));
  }
 },{threshold:.18});
 document.querySelectorAll('.feature,.event-art,.gallery-grid').forEach(element=>observer.observe(element));
 preference.addEventListener('change',()=>{if(preference.matches){running.forEach(animation=>animation.cancel());running.clear();}});
})();
