const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os'),O=require('./rules.js');
const rooms=new Map(),sessions=new Map();const port=Number(process.env.PORT||8787);const root=__dirname;
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json'};
function response(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function token(){return crypto.randomBytes(24).toString('hex')}
function newPin(){let p;do{p=String(crypto.randomInt(100000,1000000))}while(rooms.has(p));return p}
function auth(req){let t=(req.headers.authorization||'').replace(/^Bearer /,'');let a=sessions.get(t);if(!a||!rooms.has(a.pin))throw Error('เซสชันไม่ถูกต้อง');return a}
async function body(req){let b='';for await(let chunk of req){b+=chunk;if(b.length>8192)throw Error('ข้อมูลมากเกินไป')}return JSON.parse(b||'{}')}
const server=http.createServer(async(req,res)=>{try{let u=new URL(req.url,'http://localhost');
 if(req.method==='OPTIONS')return response(res,204,{});
 if(u.pathname==='/api/health')return response(res,200,{ok:true,rooms:rooms.size,max:20});
 if(u.pathname==='/api/create'&&req.method==='POST'){let pin=newPin(),s=O.makeRoom(pin),t=token();rooms.set(pin,s);sessions.set(t,{pin,id:'host',host:true});return response(res,200,{token:t,state:O.state(s,'host',true)})}
 if(u.pathname==='/api/join'&&req.method==='POST'){let b=await body(req),s=rooms.get(String(b.pin));if(!s)throw Error('ไม่พบห้อง');let t=token(),id=crypto.randomBytes(10).toString('hex');O.add(s,id,b.name);sessions.set(t,{pin:s.pin,id,host:false});return response(res,200,{token:t,state:O.state(s,id,false)})}
 if(u.pathname==='/api/state'||u.pathname==='/api/action'){let a=auth(req),s=rooms.get(a.pin);if(u.pathname.endsWith('action')){if(req.method!=='POST')throw Error('ใช้ POST');O.action(s,a.id,await body(req),a.host)}return response(res,200,{state:O.state(s,a.id,a.host)})}
 if(req.method!=='GET'&&req.method!=='HEAD')return response(res,405,{error:'Method not allowed'});
 let f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':type[path.extname(f)]||'application/octet-stream'});if(req.method==='HEAD')return res.end();fs.createReadStream(f).pipe(res)
 }catch(e){response(res,400,{error:e.message||'เกิดข้อผิดพลาด'})}});
setInterval(()=>{for(let s of rooms.values())O.expire(s)},1000).unref();server.listen(port,'0.0.0.0',()=>{console.log('Orbit Quest • http://localhost:'+port);try{for(let a of Object.values(os.networkInterfaces()).flat())if(a&&a.family==='IPv4'&&!a.internal)console.log('LAN: http://'+a.address+':'+port)}catch{}});
