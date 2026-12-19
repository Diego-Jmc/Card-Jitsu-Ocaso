const $ = id => document.getElementById(id)
const names = ['Fuego','Nieve','Agua']
const symbols = [
'M50 5C58 32 24 28 30 57Q21 52 22 39C-1 76 31 96 47 94Q28 79 52 55Q51 66 62 69L65 57Q79 78 56 94C98 88 95 48 73 30Q76 43 66 47Q73 24 50 5',
'M47 50L47 28L35 16L39 12L47 20L47 4L53 4L53 20L61 12L65 16L53 28L53 50ZM49 47L68 36L72 20L77 21L74 32L88 24L91 30L77 38L88 41L87 46L71 42L52 53ZM52 47L71 58L87 54L88 59L77 62L91 70L88 76L74 68L77 79L72 80L68 64L49 53ZM53 50L53 72L65 84L61 88L53 80L53 96L47 96L47 80L39 88L35 84L47 72L47 50ZM52 53L32 64L28 80L23 79L26 68L12 76L9 70L23 62L12 59L13 54L29 58L49 47ZM49 53L29 42L13 46L12 41L23 38L9 30L12 24L26 32L23 21L28 20L32 36L52 47Z',
'M50 4C44 26 15 47 16 64A34 32 0 0 0 84 64C85 47 56 26 50 4M29 54Q28 75 53 84Q21 86 29 54']
const random = n => Math.floor(Math.random()*n)
const draw = e => ({e:e ?? random(3),n:1+random(9)})
function card({e,n}){
 return `<span class="card e${e}"><strong>${n}</strong><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${symbols[e]}"/></svg>${names[e]}</span>`
}
function winner(a,b){
 return a.e===b.e ? Math.sign(a.n-b.n) : (a.e+1)%3===b.e ? 1 : -1
}
let hand, rival, points, turn, star, locked
let won
function showWins(lists){
 ;['myWins','theirWins'].forEach((id,i)=>{
  $(id).innerHTML=lists[i].map(({e,n})=>`<span class="e${e}" aria-label="${names[e]} ${n}" title="${names[e]} ${n}"><svg viewBox="0 0 100 100"><path fill="currentColor" fill-rule="evenodd" d="${symbols[e]}"/></svg>${n}</span>`).join('')||'—'
 })
}
function score(){
 ;['mine','cpu'].forEach((id,i)=>$(id).innerHTML=Array.from({length:5},(_,j)=>j<points[i]?'◆':'◇').join(' '))
}
function start(){
 won=[[],[]]
 showWins(won)
 points=[0,0]
 turn=0
 hand=[draw(0),draw(1),draw(2),draw(),draw()]
 prepare()
}
function prepare(){
 locked=false
 rival=draw()
 star=random(3)
 $('round').textContent='RONDA '+String(++turn).padStart(2,'0')
 $('message').textContent='Elige tu carta'
 $('bonus').textContent='✦  Si ganas con '+names[star]+', sumas 2 puntos'
 $('next').hidden=true
 $('left').innerHTML='<div class="slot">+</div>'
 $('right').innerHTML='<div class="slot back">◈</div>'
 $('hand').innerHTML=hand.map(c=>'<button>'+card(c)+'</button>').join('')
 Array.from($('hand').children).forEach((b,i)=>b.onclick=()=>play(i))
 score()
}
function play(i){
 if(locked)return
 locked=true
 const a=hand[i], result=winner(a,rival)
 const gain=result ? ((result>0?a:rival).e===star?2:1) : 0
 if(result)won[result>0?0:1].push(result>0?a:rival)
 showWins(won)
 if(result)points[result>0?0:1]+=gain
 score()
 $('left').innerHTML=card(a)
 $('right').innerHTML=card(rival)
 $('hand').replaceChildren()
 hand[i]=draw()
 const end=Math.max(...points)>=5
 $('message').textContent=end?(result>0?'¡Ganaste el duelo!':'Kaia gana el duelo'):result===0?'Empate':(result>0?'¡Ganas la ronda!':'Kaia gana la ronda')
 $('bonus').textContent=(a.e===rival.e?a.n+' vs '+rival.n:names[result>0?a.e:rival.e]+' vence a '+names[result>0?rival.e:a.e])+' · +'+gain+(gain===1?' punto':' puntos')
 const button=$('next')
 button.hidden=false
 button.textContent=end?'Volver a jugar':'Siguiente ronda →'
 button.onclick=end?start:prepare
 button.focus({preventScroll:true})
}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('reset').onclick=()=>{if(confirm('¿Reiniciar el duelo?'))start()}
start()
