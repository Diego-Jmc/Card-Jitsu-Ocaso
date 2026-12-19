const lobby=$('lobby')
const invite=new URLSearchParams(location.search).get('sala')
const key=sessionStorage.ocaso ||= Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
let room,busy=false,timer
$('nickname').value=localStorage.nickname||''
$('avatar').value=localStorage.avatar||'🦊'
$('code').value=invite||''
function leave(){
 if(room)location.replace(location.pathname)
 else lobby.close()
}
$('close').onclick=leave
lobby.oncancel=e=>{e.preventDefault();leave()}
$('multi').onclick=()=>{
 if(room){
  if(confirm('¿Salir del duelo?'))leave()
 }else{
  if(location.protocol==='file:'){
   $('entry').hidden=true
   $('notice').textContent='Para jugar en la misma Wi-Fi, abre Jugar-WiFi.cmd en la carpeta del juego y usa la dirección que aparece en pantalla.'
  }
  lobby.showModal()
 }
}
$('create').onclick=()=>send('create')
$('join').onclick=()=>send('join')
$('copy').onclick=async()=>{
 try{
  if(!navigator.clipboard)throw Error()
  await navigator.clipboard.writeText(location.href)
  $('copy').textContent='¡Enlace copiado!'
 }catch{prompt('Copia el enlace',location.href)}
}
async function send(action,slot){
 if(busy){
  if(action!=='poll')setTimeout(()=>{if(room)send(action,slot)},100)
  return
 }
 const nick=$('nickname').value.trim()
 if(!nick){$('notice').textContent='Escribe tu nombre.';return}
 busy=true
 clearTimeout(timer)
 localStorage.nickname=nick
 localStorage.avatar=$('avatar').value
 try{
  const body={action,slot,key,turn:room?.turn,code:room?.code||$('code').value.trim().toUpperCase(),name:localStorage.avatar+' '+nick}
  const response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)})
  const data=await response.json()
  if(data.error)throw Error(data.error)
  $('notice').textContent=''
  if(room?.version!==data.version||document.body.dataset.retry){
   delete document.body.dataset.retry
   room=data
   sessionStorage.lastRoom=data.code
   history.replaceState(null,'','?sala='+room.code)
   renderRoom()
  }
 }catch(err){
  document.body.dataset.retry='1'
  $('notice').textContent=err.message
  if(room)$('bonus').textContent='Reconectando… '+err.message
 }finally{
  busy=false
  if(room)timer=setTimeout(()=>send('poll'),1500)
 }
}
function renderRoom(){
 const {players,i,round,star,hand,move,result,ready}=room
 $('multi').textContent='Salir'
 $('reset').hidden=true
 $('entry').hidden=true
 $('waiting').hidden=false
 $('pin').textContent=room.code
 if(players.length===1)return
 lobby.close()
 const other=1-i
 $('me').textContent=players[i]
 $('them').textContent=players[other]
 showWins([room.won?.[i]||[],room.won?.[other]||[]])
 points=[room.points[i],room.points[other]]
 score()
 $('round').textContent='RONDA '+round
 $('next').hidden=true
 $('hand').replaceChildren()
 $('left').innerHTML=move===null?'<div class="slot">+</div>':card(hand[move])
 $('right').innerHTML='<div class="slot back">◈</div>'
 if(!result){
  $('message').textContent=move===null?'Elige tu carta':'Esperando al rival…'
  $('bonus').textContent='✦ Si ganas con '+names[star]+', sumas 2 puntos'
  if(move===null)hand.forEach((c,j)=>{
   const button=document.createElement('button')
   button.innerHTML=card(c)
   button.onclick=()=>send('play',j)
   $('hand').append(button)
  })
  return
 }
 $('right').innerHTML=card(result.cards[other])
 const win=result.win*(i?-1:1)
 $('message').textContent=result.end?(win>0?'¡Ganaste el duelo!':'Perdiste el duelo'):win===0?'Empate':win>0?'¡Ganas la ronda!':'Gana tu rival'
 $('bonus').textContent=ready?'Esperando al rival…':'+'+result.gain+(result.gain===1?' punto':' puntos')
 $('next').hidden=ready
 $('next').textContent=result.end?'Revancha':'Siguiente ronda →'
 $('next').onclick=()=>send('next')
}
if(invite){
 $('multi').click()
 if(localStorage.nickname&&sessionStorage.lastRoom===invite)send('join')
}

