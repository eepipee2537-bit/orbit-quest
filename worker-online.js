(function(root,factory){const x=factory();if(typeof module==='object')module.exports=x;else root.Orbit=x})(typeof globalThis!=='undefined'?globalThis:this,function(){
"use strict";
const COLORS=['#F44336','#FF9100','#FFD600','#D4E157','#76D12D','#00BE75','#6FE7C1','#00B8C8','#00D4FF','#5D9DFF','#315BFF','#6444D8','#A44DFF','#CF9BFF','#E91E95','#FF82AF','#FFAD96','#A86E45','#C4CDD9','#526175'];
const PLANETS=['พุธ','ศุกร์','โลก','อังคาร','พฤหัสบดี','เสาร์','ยูเรนัส','เนปจูน','ดวงจันทร์','แถบดาวเคราะห์น้อย'];
const propertyNames=Array.from({length:20},(_,i)=>PLANETS[i%10]+' '+(i<10?'A':'B'));
const specials={0:['start','จุดปล่อยยาน'],4:['challenge','ท้าทาย'],8:['luck','เสี่ยงดวง'],12:['wormhole','รูหนอน'],16:['station','สถานีอวกาศ'],20:['challenge','ท้าทาย'],24:['luck','เสี่ยงดวง'],28:['blackhole','หลุมดำ']};
const qs=new Set([2,10,18,26]);let k=0;
const CELLS=Array.from({length:32},(_,i)=>{if(specials[i])return {id:i,kind:specials[i][0],name:specials[i][1]};if(qs.has(i))return{id:i,kind:'question',name:'คำถาม',reward:50};const index=k++;return{id:i,kind:'property',name:propertyNames[index],planet:index%10};});
const COST=[0,50,70,100],FEE=[0,20,40,60],BUY=[0,75,180,Infinity],START=150,TARGET=500;
const Q=[
['ดาวเคราะห์ดวงใดอยู่ใกล้ดวงอาทิตย์ที่สุด?','ดาวพุธ','ดาวอังคาร','ดาวศุกร์','โลก',0],
['ดาวเคราะห์ดวงใดมีขนาดใหญ่ที่สุด?','ดาวเสาร์','ดาวพฤหัสบดี','ดาวยูเรนัส','ดาวเนปจูน',1],
['โลกหมุนรอบตัวเองทำให้เกิดอะไร?','กลางวันและกลางคืน','ฤดูกาลเท่านั้น','น้ำขึ้นน้ำลงเท่านั้น','สุริยุปราคาทุกวัน',0],
['ดาวเคราะห์ที่มีวงแหวนเด่นชัดที่สุดคือดวงใด?','ดาวอังคาร','ดาวพุธ','ดาวเสาร์','โลก',2],
['ดวงอาทิตย์จัดเป็นวัตถุชนิดใด?','ดาวหาง','ดาวฤกษ์','ดาวเคราะห์','ดาวบริวาร',1],
['ดาวเคราะห์ดวงใดเรียกว่าดาวแดง?','ดาวศุกร์','ดาวพฤหัสบดี','ดาวอังคาร','ดาวเสาร์',2],
['ดาวบริวารตามธรรมชาติของโลกคืออะไร?','ดวงอาทิตย์','ดาวศุกร์','ดาวอังคาร','ดวงจันทร์',3],
['แสงจากดวงจันทร์ที่เราเห็นส่วนใหญ่มาจากอะไร?','สะท้อนแสงอาทิตย์','สร้างแสงเองเหมือนดาวฤกษ์','แสงจากเมือง','แสงดาวอังคาร',0],
['ดาวเคราะห์ดวงใดมีอุณหภูมิพื้นผิวเฉลี่ยสูงที่สุด?','ดาวพุธ','ดาวศุกร์','ดาวอังคาร','ดาวเนปจูน',1],
['ดาวเคราะห์ที่อยู่ไกลดวงอาทิตย์ที่สุดใน 8 ดวงคืออะไร?','ดาวเสาร์','ดาวยูเรนัส','ดาวเนปจูน','ดาวพฤหัสบดี',2],
['โลกใช้เวลาโคจรรอบดวงอาทิตย์ประมาณเท่าใด?','24 ชั่วโมง','30 วัน','365 วัน','12 ชั่วโมง',2],
['โลกหมุนรอบตัวเองหนึ่งรอบใช้เวลาประมาณเท่าใด?','24 ชั่วโมง','365 วัน','7 วัน','1 ชั่วโมง',0],
['ดาวเคราะห์ดวงใดเป็นดาวเคราะห์หิน?','ดาวพฤหัสบดี','ดาวเสาร์','ดาวเนปจูน','ดาวอังคาร',3],
['แรงใดช่วยให้ดาวเคราะห์โคจรรอบดวงอาทิตย์?','แรงเสียดทาน','แรงโน้มถ่วง','แรงแม่เหล็กอย่างเดียว','แรงลอยตัว',1],
['ดาวเคราะห์ดวงใดอยู่ถัดจากโลกออกไปทางด้านนอก?','ดาวศุกร์','ดาวพุธ','ดาวอังคาร','ดาวเสาร์',2],
['แถบดาวเคราะห์น้อยหลักอยู่ระหว่างดาวใด?','โลก–ดาวศุกร์','ดาวอังคาร–ดาวพฤหัสบดี','ดาวเสาร์–ดาวยูเรนัส','ดาวพุธ–ดาวศุกร์',1],
['ดาวหางประกอบด้วยอะไรเป็นสำคัญ?','น้ำแข็ง ฝุ่น และหิน','เหล็กบริสุทธิ์เท่านั้น','แก๊สออกซิเจนล้วน','ลาวาเท่านั้น',0],
['ดาวเคราะห์ดวงใดเป็นดาวเคราะห์ยักษ์แก๊ส?','ดาวศุกร์','โลก','ดาวพฤหัสบดี','ดาวพุธ',2],
['ดาวยูเรนัสเป็นดาวเคราะห์ลำดับที่เท่าใดจากดวงอาทิตย์?','5','6','7','8',2],
['ดาวเสาร์อยู่ลำดับที่เท่าใดจากดวงอาทิตย์?','3','4','5','6',3],
['เหตุใดดาวเคราะห์จึงมองเห็นได้แม้ไม่สร้างแสงเอง?','สะท้อนแสงอาทิตย์','เกิดฟ้าผ่าเสมอ','เผาไหม้เหมือนดวงอาทิตย์','ไม่มีเหตุผล',0],
['จำนวนดาวเคราะห์ในระบบสุริยะที่ยอมรับในปัจจุบันคือเท่าใด?','7','8','9','10',1],
['สุริยุปราคาเกิดเมื่อวัตถุใดบังแสงดวงอาทิตย์ที่มายังโลก?','ดาวอังคาร','ดวงจันทร์','ดาวพฤหัสบดี','ดาวเสาร์',1],
['จันทรุปราคาเกิดเมื่อดวงจันทร์เข้าสู่เงาของอะไร?','ดวงอาทิตย์','ดาวพุธ','โลก','ดาวศุกร์',2],
['ดาวเคราะห์ดวงไหนมีมหาสมุทรบนพื้นผิวที่เรารู้จักชัดเจน?','โลก','ดาวพุธ','ดาวอังคาร','ดาวศุกร์',0],
['ดวงอาทิตย์ให้พลังงานแก่โลกในรูปแบบใด?','แสงและความร้อน','เสียงเพียงอย่างเดียว','แรงเสียดทาน','น้ำ',0],
['อุปกรณ์ใดใช้สังเกตวัตถุท้องฟ้าที่อยู่ไกล?','กล้องจุลทรรศน์','เทอร์โมมิเตอร์','กล้องโทรทรรศน์','เข็มทิศ',2],
['ดาวเคราะห์ดวงไหนมีวันยาวกว่าปีของตัวเองในแง่คาบหมุนรอบตัวเอง?','ดาวศุกร์','โลก','ดาวอังคาร','ดาวพฤหัสบดี',0],
['เมื่อโลกอยู่ในตำแหน่งหนึ่งของวงโคจร ฤดูกาลเกิดขึ้นหลัก ๆ เพราะอะไร?','แกนโลกเอียงและโลกโคจร','ดวงอาทิตย์ดับ','โลกหยุดหมุน','ดวงจันทร์สร้างความร้อน',0],
['ดาวเคราะห์ดวงใดมีจุดแดงใหญ่เป็นพายุขนาดมหึมา?','ดาวอังคาร','ดาวพฤหัสบดี','ดาวเสาร์','ดาวเนปจูน',1],
['เหตุใดนักบินอวกาศต้องสวมชุดอวกาศเมื่อออกนอกยาน?','เพื่อให้มีอากาศและความดันที่เหมาะสม','เพื่อให้หนักขึ้น','เพื่อเพิ่มความเร็วโคจร','เพื่อให้เกิดแรงโน้มถ่วง',0],
['วัตถุจากอวกาศที่เผาไหม้ขณะผ่านชั้นบรรยากาศ เรียกว่าอะไรในระยะที่เกิดแสง?','ดาวตก','ดาวเคราะห์','ดาวบริวาร','ดาวฤกษ์',0]
];
const LUCK=[['ค้นพบแร่หายาก',70],['ได้รับทุนวิจัย',50],['ช่วยยานขนส่งสำเร็จ',40],['แผงโซลาร์เสียหาย',-30],['รังสีอวกาศทำให้อุปกรณ์เสียหาย',-40],['เก็บตัวอย่างดาวหางสำเร็จ',60],['แลกเปลี่ยนข้อมูลกับสถานีวิจัย',30],['ซ่อมเครื่องยนต์ฉุกเฉิน',-20]];
const pick=a=>a[Math.floor(Math.random()*a.length)], dice=()=>1+Math.floor(Math.random()*6), clone=x=>JSON.parse(JSON.stringify(x));
const CHARGE_MS=1600,BASE_DOUBLE=1/6,MAX_DOUBLE=.75;
const randomTarget=()=>Math.round((.22+Math.random()*.60)*100)/100;
function chargeChance(power,target){const d=Math.abs(Math.max(0,Math.min(1,power))-target);return BASE_DOUBLE+(MAX_DOUBLE-BASE_DOUBLE)*Math.exp(-Math.pow(d/.085,2))}
function pair(power,target,charged=false){const chance=charged?chargeChance(power,target):BASE_DOUBLE;let a=dice(),b;if(Math.random()<chance)b=a;else{const others=[1,2,3,4,5,6].filter(n=>n!==a);b=pick(others)}return {dice:[a,b],sum:a+b,double:a===b,chance:Math.round(chance*100),power:Math.round(power*100)}}
function ensureCharge(s){if(s.phase==='roll'&&!s.charge){s.charge={target:randomTarget(),startedAt:null};return true}return false}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function makeRoom(pin){return {pin,version:0,status:'lobby',phase:'lobby',players:[],properties:{},order:[],turn:0,dice:0,question:null,pending:null,winner:null,deadline:0,log:[],used:[],lastAction:null,lastRoll:null,dicePair:[],extraRoll:false,charge:null}}
function log(s,t){s.log.unshift(t);s.log=s.log.slice(0,45)}
function player(s,id){return s.players.find(p=>p.id===id)}
const active=s=>player(s,s.order[s.turn]);const isTurn=(s,id)=>s.status==='playing'&&active(s)?.id===id;
function add(s,id,name){if(s.status!=='lobby')throw Error('เกมเริ่มแล้ว');if(s.players.length>=4)throw Error('ห้องเต็ม 4 คน');name=String(name||'').trim().slice(0,24);if(!name)throw Error('กรุณาระบุชื่อ');if(s.players.some(p=>p.name===name))throw Error('ชื่อนี้ถูกใช้แล้ว');let index=COLORS.findIndex((_,i)=>!s.players.some(p=>p.index===i));s.players.push({id,name,color:COLORS[index],index,coins:START,pos:0,initial:null,initialDice:null,bot:false});log(s,name+' เข้าร่วมห้อง');s.version++;return player(s,id)}
function bump(s){s.version++;return s}
function setPhase(s,phase,seconds=35){s.phase=phase;s.deadline=Date.now()+seconds*1000;s.charge=phase==='roll'?{target:randomTarget(),startedAt:null}:null}
function checkWin(s){if(s.status==='finished')return true;const win=s.players.find(p=>p.coins>=TARGET);if(win){s.winner=win.id;s.status='finished';s.phase='finished';s.deadline=0;s.question=null;s.pending=null;s.extraRoll=false;s.charge=null;log(s,win.name+' ชนะด้วย '+win.coins+' เหรียญ!');return true}return false}
function credit(s,p,amount,why){let delta=amount>=0?amount:-Math.min(p.coins,-amount);p.coins+=delta;log(s,p.name+' '+(delta>=0?'+':'')+delta+' เหรียญ • '+why);return delta}
function advance(s){if(checkWin(s))return;s.question=null;s.pending=null;const extra=s.extraRoll===true;s.extraRoll=false;if(extra){log(s,active(s).name+' ได้สิทธิ์ทอยอีกครั้งจากแต้มคู่')}else{s.turn=(s.turn+1)%s.order.length}setPhase(s,'roll',45)}
function start(s){if(s.status!=='lobby'||s.players.length<2)throw Error('ต้องมีผู้เล่นอย่างน้อย 2 คน');s.status='ordering';setPhase(s,'initial',45);log(s,'ทอยลูกเต๋าเพื่อเลือกลำดับผู้เล่น')}
function orderDone(s){if(!s.players.every(p=>p.initial!==null))return;const max=Math.max(...s.players.map(p=>p.initial));let first=pick(s.players.filter(p=>p.initial===max));s.order=[first.id,...shuffle(s.players.filter(p=>p.id!==first.id).map(p=>p.id))];s.status='playing';s.turn=0;setPhase(s,'roll',45);log(s,first.name+' ได้เล่นคนแรก')}
function question(s,p,kind,cell){let remaining=Q.map((_,i)=>i).filter(i=>!s.used.includes(i));if(!remaining.length){s.used=[];remaining=Q.map((_,i)=>i)}let idx=pick(remaining);s.used.push(idx);let item=Q[idx],options=shuffle(item.slice(1,5).map((v,i)=>({v,correct:i===item[5]})));s.question={cell,kind,text:item[0],options:options.map(x=>x.v),correct:options.findIndex(x=>x.correct),reward:kind==='challenge'?70:kind==='question'?50:20};setPhase(s,'question',30)}
function land(s,p){if(checkWin(s))return;let t=CELLS[p.pos], prop=s.properties[p.pos];s.pending=null;
 if(t.kind==='property'){
  if(!prop){question(s,p,'build',t.id);return}
  if(prop.owner===p.id){if(prop.level<3)question(s,p,'upgrade',t.id);else{log(s,p.name+' อยู่ฐานระดับ 3 ของตนเอง');advance(s)}return}
  let owner=player(s,prop.owner),fee=Math.min(p.coins,FEE[prop.level]);p.coins-=fee;owner.coins+=fee;log(s,p.name+' จ่ายค่าบริการ '+fee+' เหรียญให้ '+owner.name);
  if(checkWin(s))return;
  if(prop.level<3&&p.coins>=BUY[prop.level]){s.pending={type:'takeover',cell:t.id,cost:BUY[prop.level],owner:owner.id,level:prop.level};setPhase(s,'decision',30)}else advance(s);return;
 }
 if(t.kind==='question'||t.kind==='challenge'){question(s,p,t.kind,t.id);return}
 if(t.kind==='luck'){setPhase(s,'luck',25);return}
 if(t.kind==='station'){credit(s,p,30,'สถานีอวกาศ');advance(s);return}
 if(t.kind==='wormhole'||t.kind==='blackhole'){let steps=t.kind==='wormhole'?5:-3;move(s,p,steps);log(s,p.name+(steps>0?' ผ่านรูหนอน +5 ช่อง':' ถูกหลุมดำดูด 3 ช่อง'));if(!checkWin(s))advance(s);return}
 advance(s)
}
function move(s,p,steps){let raw=p.pos+steps;if(raw>=32)credit(s,p,50,'ผ่านจุดปล่อยยาน');p.pos=(raw+32)%32}
function action(s,id,a,host=false){if(!a||typeof a.type!=='string')throw Error('คำสั่งไม่ถูกต้อง');
 let p=player(s,id);if(a.type==='start'){if(!host)throw Error('เจ้าของห้องเท่านั้น');start(s);return bump(s)}
 if(a.type==='skip'){if(!host)throw Error('เจ้าของห้องเท่านั้น');expire(s,true);return bump(s)}
 if(s.status==='ordering'&&a.type==='initial'){if(!p||p.initial!==null)throw Error('ทอยแล้ว');const v=pair(0,.5,false);p.initial=v.sum;p.initialDice=v.dice;s.lastRoll={...v,id:p.id,kind:'initial',seq:s.version+1,at:Date.now()};log(s,p.name+' ทอยจัดลำดับ '+v.dice.join(' + ')+' = '+v.sum);orderDone(s);return bump(s)}
 if(!p||!isTurn(s,id))throw Error('ยังไม่ใช่ตาของคุณ');
 switch(a.type){
 case 'chargeStart':if(s.phase!=='roll')throw Error('ยังทอยไม่ได้');ensureCharge(s);if(s.charge.startedAt!==null)return s;s.charge.startedAt=Date.now();break;
 case 'roll':{if(s.phase!=='roll')throw Error('ยังทอยไม่ได้');ensureCharge(s);let target=s.charge.target,charged=s.charge.startedAt!==null,power=charged?Math.max(0,Math.min(1,(Date.now()-s.charge.startedAt)/CHARGE_MS)):0;if(p.bot){power=Math.random();charged=true}const v=pair(power,target,charged);s.dice=v.sum;s.dicePair=v.dice;s.extraRoll=v.double;s.lastRoll={...v,id:p.id,kind:'move',seq:s.version+1,at:Date.now(),target:Math.round(target*100)};const from=p.pos;move(s,p,s.dice);s.lastAction={id:p.id,from,to:p.pos,roll:s.dice,seq:s.version+1};log(s,p.name+' ทอยได้ '+v.dice.join(' + ')+' = '+s.dice+(v.double?' • แต้มคู่!':''));land(s,p);break;}

 case 'answer':if(s.phase!=='question'||!s.question)throw Error('ไม่มีคำถาม');const q=s.question;if(!Number.isInteger(a.choice)||a.choice<0||a.choice>=q.options.length)throw Error('เลือกคำตอบ');if(a.choice===q.correct){credit(s,p,q.reward,'ตอบถูก');if(checkWin(s))break;if(['build','upgrade'].includes(q.kind)){const level=q.kind==='build'?1:s.properties[q.cell].level+1;if(p.coins>=COST[level]){s.pending={type:q.kind,cell:q.cell,level,cost:COST[level]};s.question=null;setPhase(s,'decision',30);break}}}else log(s,p.name+' ตอบผิด • '+q.options[q.correct]);advance(s);break;
 case 'luck':if(s.phase!=='luck')throw Error('ไม่มีบัตรเสี่ยงดวง');const card=pick(LUCK);credit(s,p,card[1],card[0]);advance(s);break;
 case 'decision':if(s.phase!=='decision'||!s.pending)throw Error('ไม่มีข้อเสนอ');let d=s.pending;if(a.accept===true){if(p.coins<d.cost)throw Error('เหรียญไม่พอ');if(d.type==='takeover'){let current=s.properties[d.cell];if(!current||current.level===3||current.owner!==d.owner)throw Error('ซื้อไม่ได้');let prev=player(s,d.owner);p.coins-=d.cost;prev.coins+=d.cost;s.properties[d.cell]={owner:p.id,level:current.level};log(s,p.name+' ซื้อฐาน '+CELLS[d.cell].name+' จาก '+prev.name+' '+d.cost+' เหรียญ')}else{p.coins-=d.cost;s.properties[d.cell]={owner:p.id,level:d.level};log(s,p.name+' '+(d.type==='build'?'สร้าง':'อัปเกรด')+' '+CELLS[d.cell].name+' Lv.'+d.level+' −'+d.cost+' เหรียญ')}}advance(s);break;
 default:throw Error('คำสั่งไม่รู้จัก')
 }
 return bump(s)
}
function expire(s,force=false){if(!force&&(!s.deadline||Date.now()<s.deadline))return false;if(s.status==='ordering'){s.players.forEach(p=>{if(p.initial===null){let v=pair(0,.5,false);p.initial=v.sum;p.initialDice=v.dice}});orderDone(s);bump(s);return true}if(s.status==='playing'){let p=active(s);if(p)log(s,p.name+' หมดเวลา / ข้ามตา');advance(s);bump(s);return true}return false}
function state(s,id,host=false){let x=clone(s);delete x.used;if(x.question){delete x.question.correct;if(!host&&!isTurn(s,id)){x.question={kind:x.question.kind,text:'ผู้เล่นกำลังตอบคำถาม',options:[],reward:x.question.reward}}}if(!host&&!isTurn(s,id))x.pending=null;x.you=id;x.host=host;return x}
return {COLORS,PLANETS,CELLS,COST,FEE,BUY,START,TARGET,Q,LUCK,makeRoom,add,action,state,active,expire,dice,checkWin,CHARGE_MS,chargeChance,pair,ensureCharge};
});
const O=globalThis.Orbit;
const TTL=24*60*60*1000;
const heads={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,x-game-token','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Max-Age':'600','Cache-Control':'no-store'};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:heads})}
function fail(message,status=400){let e=new Error(message);e.status=status;throw e}
function bytes(n){return [...crypto.getRandomValues(new Uint8Array(n))].map(n=>n.toString(16).padStart(2,'0')).join('')}
async function hash(s){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(n=>n.toString(16).padStart(2,'0')).join('')}
function pin(){return String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}
async function body(req){const s=await req.text();if(s.length>4096)fail('ข้อมูลมากเกินไป');try{return JSON.parse(s||'{}')}catch{fail('ข้อมูลไม่ถูกต้อง')}}
function snapshot(r,id){const s=O.state(r.game,id,false);s.host=id===r.host;s.hostId=r.host;s.capacity=r.capacity;return s}
function touch(r){r.game.version++}
function addBot(r){let s=r.game;if(s.status!=='lobby')fail('เริ่มเกมแล้ว');if(s.players.length>=r.capacity)fail('ห้องเต็มแล้ว');let n=1;while(s.players.some(p=>p.name==='COM '+String(n).padStart(2,'0')))n++;O.add(s,'bot-'+bytes(8),'COM '+String(n).padStart(2,'0')).bot=true}
function removeBot(r){let s=r.game;if(s.status!=='lobby')fail('เริ่มเกมแล้ว');let index=s.players.findLastIndex(p=>p.bot);if(index<0)fail('ไม่มี COM');let [p]=s.players.splice(index,1);s.log.unshift(p.name+' ออกจากห้อง');s.log=s.log.slice(0,45);touch(r)}
function runBot(r,now){const s=r.game;if(s.status==='ordering'){for(const p of s.players.filter(p=>p.bot&&p.initial===null)){O.action(s,p.id,{type:'initial'});r.nextBotAt=now+1000}return}if(s.status!=='playing'||now<(r.nextBotAt||0))return;let p=O.active(s);if(!p?.bot)return;let a;
if(s.phase==='roll')a={type:'roll'};else if(s.phase==='question')a={type:'answer',choice:Math.random()<.72?s.question.correct:Math.floor(Math.random()*4)};else if(s.phase==='luck')a={type:'luck'};else if(s.phase==='decision')a={type:'decision',accept:p.coins>=s.pending.cost&&Math.random()<.8};
if(a){O.action(s,p.id,a);r.nextBotAt=now+(a.type==='roll'?2800:1500)}}
async function modify(db,code,fn){for(let tryNo=0;tryNo<32;tryNo++){const now=Date.now(),row=await db.prepare('SELECT data, revision FROM rooms WHERE pin=? AND expires_at>?').bind(code,now).first();if(!row)fail('ไม่พบห้องหรือห้องหมดอายุ',404);let r=JSON.parse(row.data),old=JSON.stringify(r),result=await fn(r,now);
const data=JSON.stringify(r);if(data===old)return result;let write=await db.prepare('UPDATE rooms SET data=?, revision=revision+1, expires_at=? WHERE pin=? AND revision=?').bind(data,now+TTL,code,row.revision).run();if(write.meta.changes===1)return result;
await new Promise(resolve=>setTimeout(resolve,15+Math.random()*45))}fail('มีผู้เล่นหลายคนกำลังทำรายการ โปรดลองอีกครั้ง',409)}
async function create(db,b){let capacity=Number(b.capacity??4);if(!Number.isInteger(capacity)||capacity<2||capacity>4)fail('เลือกจำนวนผู้เล่น 2–4 คน');let secret=bytes(24),id=bytes(12),h=await hash(secret);await db.prepare('DELETE FROM rooms WHERE expires_at<?').bind(Date.now()).run();
for(let i=0;i<12;i++){let code=pin(),game=O.makeRoom(code),r={game,auth:{[h]:id},host:id,capacity,nextBotAt:0};O.add(game,id,b.name);let rr=await db.prepare('INSERT OR IGNORE INTO rooms (pin,data,revision,expires_at) VALUES (?,?,0,?)').bind(code,JSON.stringify(r),Date.now()+TTL).run();if(rr.meta.changes===1)return {token:code+'.'+secret,state:snapshot(r,id)}}fail('สร้างห้องไม่ได้ โปรดลองอีกครั้ง',503)}
async function join(db,b){let code=String(b.pin||'');if(!/^\d{6}$/.test(code))fail('กรุณากรอกรหัสห้อง 6 หลัก');let secret=bytes(24),h=await hash(secret),id=bytes(12);return modify(db,code,r=>{if(r.game.players.length>=r.capacity)fail('ห้องเต็มแล้ว');O.add(r.game,id,b.name);r.auth[h]=id;return {token:code+'.'+secret,state:snapshot(r,id)}})}
async function session(req,db,action){let token=req.headers.get('x-game-token')||'',m=/^(\d{6})\.([a-f0-9]{48})$/.exec(token);if(!m)fail('เซสชันไม่ถูกต้อง',401);let h=await hash(m[2]);return modify(db,m[1],(r,now)=>{let id=r.auth[h];if(!id)fail('เซสชันหมดอายุ',401);let s=r.game,host=r.host===id;
if(action?.type==='leave'){if(s.status==='lobby'){s.players=s.players.filter(p=>p.id!==id);delete r.auth[h];if(host)r.host=s.players.find(p=>!p.bot)?.id||null;s.log.unshift('ผู้เล่นออกจากห้อง');s.log=s.log.slice(0,45);touch(r)}return {left:true}}
O.expire(s);if(O.ensureCharge(s))touch(r);if(action){if(action.type==='addBot'||action.type==='removeBot'){if(!host)fail('เจ้าของห้องเท่านั้น',403);action.type==='addBot'?addBot(r):removeBot(r)}else{if(action.type==='skip')fail('ระบบข้ามตาอัตโนมัติเมื่อหมดเวลา');O.action(s,id,action,host&&action.type==='start');r.nextBotAt=now+(action.type==='roll'?2800:1400)}}
runBot(r,now);return {state:snapshot(r,id)}})}
export default {async fetch(req,env){try{const u=new URL(req.url),path=u.pathname,method=req.method;if(method==='OPTIONS')return new Response(null,{status:204,headers:heads});if(path==='/api/health'&&method==='GET')return json({ok:true,version:4,maxPlayers:4});if(path==='/api/create'&&method==='POST')return json(await create(env.DB,await body(req)));if(path==='/api/join'&&method==='POST')return json(await join(env.DB,await body(req)));if(path==='/api/state'&&method==='GET')return json(await session(req,env.DB));if(path==='/api/action'&&method==='POST')return json(await session(req,env.DB,await body(req)));if(path==='/')return new Response('<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>ORBIT QUEST Online</title><body style="background:#07172d;color:white;font:20px system-ui;padding:2rem"><h1>ORBIT QUEST Online</h1><p>ระบบห้องออนไลน์พร้อมใช้งาน</p><a style="color:#6be5ff" href="https://eepipee2537-bit.github.io/orbit-quest/">เข้าเกม ORBIT QUEST</a></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}});return json({error:'ไม่พบหน้า'},404)}catch(e){if(e.status||!(e.message||'').includes('D1_'))return json({error:e.status?e.message:e.message||'เกิดข้อผิดพลาด'},e.status||400);console.error('Database request failed');return json({error:'ระบบห้องขัดข้อง โปรดลองใหม่'},503)}}};
