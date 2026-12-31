const $=q=>document.querySelector(q)
const menu=$('#menu'),nav=$('nav')
function show(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
}
if(menu){
 menu.onclick=()=>show(!nav.classList.contains('open'))
 document.addEventListener('click',e=>{if(!menu.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);menu.focus()}})
}
if($('#object')){
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 const tick=()=>$('#clock').textContent=clock.format(new Date())
 tick();setInterval(tick,1000)
 import('./motion.mjs')
}
