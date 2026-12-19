process.env.OCASO_LOCAL='1'
const handler=require('./api/room')
const files={'/':'index.html','/index.html':'index.html','/game.js':'game.js','/online.js':'online.js','/style.css':'style.css','/sky.svg':'sky.svg'}
require('http').createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/api/room'){
  let body=''
  for await(const chunk of req){body+=chunk;if(body.length>4096)return res.writeHead(413).end()}
  try{req.body=JSON.parse(body)}catch{}
  res.json=data=>res.writeHead(res.statusCode,{'Content-Type':'application/json'}).end(JSON.stringify(data))
  return handler(req,res)
 }
 if(!Object.hasOwn(files,path))return res.writeHead(404).end()
 const file=files[path]
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'})[file.split('.')[1]]+'; charset=utf-8')
 require('fs').createReadStream(require('path').join(__dirname,file)).pipe(res)
}).listen(3789,'0.0.0.0',()=>{
 for(const net of Object.values(require('os').networkInterfaces()).flat())
 if(net.family==='IPv4'&&!net.internal)console.log('Abre en ambos celulares: http://'+net.address+':3789')
})
