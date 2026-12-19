const {randomInt,randomBytes}=require('node:crypto')
const local=new Map()
const ttl=6*3600000
const draw=(e=randomInt(3))=>({e,n:1+randomInt(9)})
function deal(s){
 s.round=1
 s.won=[[],[]]
 s.points=[0,0]
 s.hands=[0,1].map(()=>[draw(0),draw(1),draw(2),draw(),draw()])
 clearRound(s)
}
function clearRound(s){
 s.star=randomInt(3)
 s.moves=[null,null]
 s.ready=[false,false]
 s.result=null
}
function resolve(s){
 const [a,b]=s.moves.map((m,i)=>s.hands[i][m])
 const win=a.e===b.e?Math.sign(a.n-b.n):(a.e+1)%3===b.e?1:-1
 const i=win===1?0:1
 const gain=win===0?0:[a,b][i].e===s.star?2:1
 s.won ??= [[],[]]
 if(win)s.won[i].push([a,b][i])
 s.points[i]+=gain
 s.result={win,gain,cards:[a,b],end:s.points[i]>=5}
}
function update(s,p,i){
 if(i<0){
  if(p.action!=='join'||s.keys.length===2)throw Error('Sala llena o acceso inválido.')
  s.keys.push(p.key)
  s.players.push(p.name.trim().slice(0,16))
  return
 }
 if(s.players.length!==2||p.turn!==s.turn)return
 if(p.action==='play'&&!s.result&&s.moves[i]===null&&Number.isInteger(p.slot)&&p.slot>=0&&p.slot<5){
  s.moves[i]=p.slot
  if(s.moves.every(m=>m!==null))resolve(s)
 }else if(p.action==='next'&&s.result&&!s.ready[i]){
  s.ready[i]=true
  if(s.ready.every(Boolean)){
   s.turn++
   if(s.result.end)deal(s)
   else{
    s.moves.forEach((m,j)=>s.hands[j][m]=draw())
    s.round++
    clearRound(s)
   }
  }
 }
}
async function storage(code,row){
 const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:key}=process.env
 if(!process.env.VERCEL&&process.env.OCASO_LOCAL==='1'){
  const old=local.get(code)
  if(!row)return structuredClone(old)
  if((old?.version??-1)!==row.version-1)return false
  local.set(code,structuredClone(row))
  return true
 }
 if(!url||!key)throw Error('Falta configurar Supabase en el servidor.')
 const method=!row?'GET':row.version?'PATCH':'POST'
 const filter=method==='POST'?'':'?code=eq.'+code+(row?'&version=eq.'+(row.version-1):'')
 const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'}
 if(key.startsWith('ey'))headers.Authorization='Bearer '+key
 const r=await fetch(url.replace(/\/$/,'')+'/rest/v1/ocaso_rooms'+filter,{method,headers,body:JSON.stringify(row),cache:'no-store'})
 if(!r.ok)throw Error('No se pudo acceder a Supabase.')
 const data=await r.json()
 return row?data.length===1:data[0]
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 try{
  const p=req.body
  if(req.method!=='POST'||typeof p?.key!=='string'||!/^[a-f0-9]{48}$/.test(p.key)||typeof p.name!=='string'||!p.name.trim())throw Error('Datos inválidos.')
  const create=p.action==='create'
  const code=create?randomBytes(4).toString('hex').toUpperCase():p.code
  if(typeof code!=='string'||!/^([A-F0-9]{8})$/.test(code))throw Error('Código inválido.')
  for(let attempt=0;attempt<5;attempt++){
   let row
   if(create){
    const state={keys:[p.key],players:[p.name.trim().slice(0,16)],turn:1}
    deal(state)
    row={code,state,version:-1,expires:Date.now()+ttl}
   }else row=await storage(code)
   if(!row||row.expires<Date.now())throw Error('La sala no existe o caducó.')
   const s=row.state
   const before=JSON.stringify(s)
   update(s,p,s.keys.indexOf(p.key))
   if(create||before!==JSON.stringify(s)){
    row.version++
    if(!await storage(code,row))continue
   }
   const i=s.keys.indexOf(p.key)
   return res.json({code,i,players:s.players,points:s.points,won:s.won,turn:s.turn,round:s.round,star:s.star,hand:s.hands[i],move:s.moves[i],ready:s.ready[i],result:s.result,version:row.version})
  }
  throw Error('Intenta otra vez.')
 }catch(e){
  res.statusCode=400
  res.json({error:e.message})
 }
}
