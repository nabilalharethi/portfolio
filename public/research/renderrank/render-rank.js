const variation=document.getElementById('variant'),button=document.getElementById('placeOrder'),overlay=document.getElementById('cover'),note=document.getElementById('rr-note')
function configure(){
 overlay.hidden=variation.value!=='overlay'
 button.onclick=variation.value==='missing'?null:()=>{note.textContent='The handler ran. The simulated order is complete.'}
 note.textContent='Press the button. This is a local simulation.'
}
overlay.onclick=()=>{note.textContent='An invisible layer received the click. A browser hit test can find it.'}
button.parentNode.addEventListener('click',event=>{
 if(variation.value==='missing')note.textContent='The button received the click, but it has no handler. A test must check what happens next.'
 if(variation.value==='overlay'&&event.target===button)note.textContent='Keyboard activation reached the button. The overlay only intercepts pointer clicks.'
})
variation.onchange=configure
configure()
