import * as T from 'three';
import { GLTFLoader } from './GLTFLoader.js';
import { mergeGeometries } from './BufferGeometryUtils.js';
// ORBIT QUEST • the actual WebGL board. The game server/rules remain the authority.
const O=window.Orbit, $=id=>document.getElementById(id), board=$('board'), stage=$('boardStage');
const CELL=1.8, origin=4, DEG=Math.PI/180, PI=Math.PI, C=O.CELLS;
const accentColors=[0x358baf,0xb87944,0x299b7e,0xb45047,0x487db7,0xa07e44,0x39899d,0x5969bb,0x657889,0x8d68b6];
const kindColors={start:0x258698,question:0xa9d5e4,challenge:0x7864b9,luck:0xcb9634,wormhole:0x258f9b,station:0x367fba,blackhole:0x9b4280};
const textDark=new Set(['question','luck']);
const worldColors=['#93877b','#d4a461','#4a91bc','#bf6544','#d4a779','#d5c59a','#73bbcd','#4277bd','#b3b7ba','#81766a'];
function cellPos(i){if(i<9)return[9,i+1];if(i<17)return[17-i,9];if(i<25)return[1,25-i];return[i-23,1]}
function loc(i){const [r,c]=cellPos(i);return new T.Vector3((c-5)*CELL,0,(r-5)*CELL)}
function yaw(i){const [r,c]=cellPos(i);return (c===1||c===9)&&r!==1&&r!==9 ? -PI/2 : 0;}
function col(c){return c.kind==='property'?accentColors[c.planet]:kindColors[c.kind]||0x267f9b}
const materialCache=new Map();
function paint(c,base,roughness=.44,metalness=.25){const key=[c,roughness,metalness].join('-');if(!materialCache.has(key))materialCache.set(key,new T.MeshStandardMaterial({color:c,roughness,metalness}));return materialCache.get(key)}
function box(w,h,d,m,x=0,y=0,z=0){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cylinder(r1,r2,h,m,x=0,y=0,z=0,n=36){let o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);return o}
function ring(r,t,c,y=.13){let o=new T.Mesh(new T.TorusGeometry(r,t,6,96),new T.MeshBasicMaterial({color:c}));o.rotation.x=-PI/2;o.position.y=y;return o}
function optimize(root,name,preserveChildren=false){
 // Bake the static geometry of a kit template by material, reducing hundreds of draw calls.
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),parts=new Map();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));let m=o.material;if(Array.isArray(m))return;
  // Blender assets vary attributes; strip UV/colour because all kit materials are solid.
  for(const attr of Object.keys(g.attributes))if(!['position','normal'].includes(attr))g.deleteAttribute(attr);
  const flat=g.index?g.toNonIndexed():g;
  if(g.index)g.dispose();
  if(!parts.has(m))parts.set(m,[]);parts.get(m).push(flat);
 });
 let out=new T.Group();out.name=name;
 for(const [m,gs] of parts){let g=mergeGeometries(gs,false);gs.forEach(v=>v.dispose());if(!g)continue;let mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=m.name;out.add(mesh)}
 return out;
}
function tintTemplate(root,name,color){
 const copy=root.clone(true);copy.traverse(o=>{if(o.isMesh&&o.material.name.toLowerCase().includes(name)){const source=o.material,key=source.uuid+'-'+color;if(!materialCache.has(key)){const m=source.clone();m.color.set(color);if(m.emissive){m.emissive.set(color);m.emissiveIntensity=.24}materialCache.set(key,m)}o.material=materialCache.get(key)}});return copy
}
function textureForPlanet(i){
 const w=384,h=192,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;let ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),bc=new T.Color(worldColors[i]);let base=[bc.r,bc.g,bc.b].map(x=>Math.round(T.MathUtils.clamp(x,0,1)*255)); // actual sRGB from hex below
 base=worldColors[i].slice(1).match(/../g).map(x=>parseInt(x,16));
 const rnd=(x,y)=>{let v=Math.sin(x*127.1+y*311.7+i*83.1)*43758.5453;return v-Math.floor(v)};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w*PI*2,v=y/h*PI;
  let n=Math.sin(u*4+Math.sin(v*5)*2)+Math.sin(v*9+Math.cos(u*3)*2)*.7+Math.sin(u*16+v*10)*.25+Math.sin(u*33-v*22)*.12;
  const grain=(rnd(x,y)-.5)*14;
  let rgb=base.map(z=>z+n*17+grain);
  if(i===2){const continent=Math.sin(u*3+Math.sin(v*5)*1.2)+.66*Math.sin(v*9+u*5)+.38*Math.cos(u*8-v*4);rgb=continent>.68?[78+16*n,139+18*n,78+12*n]:[33+13*n,99+20*n,166+20*n];let cloud=Math.sin(u*11+v*3+Math.sin(v*5)*2)+Math.sin(v*18-u*3)*.5;if(cloud>1.14)rgb=rgb.map(q=>q*.43+144);if(y<12||y>h-12)rgb=[207,227,233]}
  if([4,5,6,7].includes(i)){let f=Math.sin(v*(i===4?29:19)+.3*Math.sin(u*4)+.13*Math.cos(u*11));rgb=base.map((q,j)=>q+f*(i===4?24:13)+grain*.4+n*8);if(i===4&&Math.abs(v-1.95)<.15&&Math.abs(u-3.3)<.5)rgb=[151+grain,83+grain,52+grain]}
  if(i===1)rgb=base.map(q=>q+Math.sin(v*14+Math.sin(u*5)*2)*19+n*6);
  const p=(y*w+x)*4;img.data[p]=rgb[0];img.data[p+1]=rgb[1];img.data[p+2]=rgb[2];img.data[p+3]=255;
 }
 ctx.putImageData(img,0,0);if([0,3,8,9].includes(i)){for(let k=0;k<31;k++){let x=rnd(k,41)*w,y=rnd(k,6)*h,r=2+rnd(k,85)*9;let grad=ctx.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,'rgba(22,18,25,.25)');grad.addColorStop(.75,'rgba(50,36,36,.13)');grad.addColorStop(.9,'rgba(255,244,212,.16)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()}}
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const planetGeometries=new Map(),planetMaterials=new Map();
function planet(i,r){
 if(!planetMaterials.has(i))planetMaterials.set(i,new T.MeshStandardMaterial({map:textureForPlanet(i),roughness:.8,metalness:0}));
 if(!planetGeometries.has('sphere'))planetGeometries.set('sphere',new T.SphereGeometry(1,32,20));
 let g=new T.Group(),p=new T.Mesh(planetGeometries.get('sphere'),planetMaterials.get(i));p.scale.setScalar(r);p.castShadow=true;p.receiveShadow=true;g.add(p);
 if(i===5){let ring=new T.Mesh(new T.RingGeometry(r*1.24,r*1.96,56,3),new T.MeshStandardMaterial({color:0xcbba99,roughness:.9,side:T.DoubleSide,transparent:true,opacity:.76}));ring.rotation.x=-PI/2+.37;ring.rotation.z=.15;g.add(ring)}
 g.userData.globe=p;return g
}
function createTileLabel(c,owner,level){
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=220;const ct=canvas.getContext('2d');const dark=textDark.has(c.kind);let name=c.name.replace('แถบดาวเคราะห์น้อย','แถบดาวฯ');
 let text=owner?('L'+level+'  •  '+O.FEE[level]+' ◈'):c.kind==='property'?'50 ◈':({start:'รับ 50 เมื่อผ่าน',question:'+50 ◈',challenge:'+70 ◈',luck:'สุ่มเหตุการณ์',station:'+30 ◈',wormhole:'+5 ช่อง',blackhole:'−3 ช่อง'})[c.kind]||'';
 ct.clearRect(0,0,640,240);ct.textAlign='center';ct.textBaseline='middle';ct.lineJoin='round';let fs=138;do{ct.font='800 '+fs+'px NotoThai, sans-serif';if(ct.measureText(name).width<=620)break;fs-=4}while(fs>70);
 ct.strokeStyle='rgba(235,252,255,.42)';ct.lineWidth=3.5;ct.strokeText(name,320,69);ct.fillStyle='#081c2e';ct.fillText(name,320,69);
 ct.font='800 96px NotoThai,sans-serif';while(ct.measureText(text).width>610){let v=parseInt(ct.font.match(/(\d+)px/)[1])-4;ct.font='800 '+v+'px NotoThai,sans-serif'}ct.fillStyle='#0a2639';ct.fillText(text,320,167);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return tex
}
function markerTexture(symbol,kind){
 const c=document.createElement('canvas');c.width=256;c.height=256;let ctx=c.getContext('2d');ctx.clearRect(0,0,256,256);ctx.beginPath();ctx.arc(128,128,102,0,PI*2);ctx.fillStyle='rgba(6,22,38,.78)';ctx.fill();ctx.lineWidth=8;ctx.strokeStyle=kind==='challenge'?'#c4c0ff':kind==='luck'?'#ffe3a0':'#e2efff';ctx.stroke();ctx.font='900 155px NotoThai,sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(symbol,128,132);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function surfaceMarker(symbol,kind){let o=new T.Mesh(new T.PlaneGeometry(.68,.68),new T.MeshBasicMaterial({map:markerTexture(symbol,kind),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));o.rotation.x=-PI/2;o.position.set(0,.132,-.36);return o}
const app={ready:false,state:null,zoom:1,px:0,py:0,top:false,tiles:[],players:new Map(),templates:new Map(),moving:null,pending:null,lastActionSeq:null,sunPlanets:[],needsRender:true};
window.Orbit3D=app;
let renderer,scene,camera,resizeObserver,light,solar,clockStart=performance.now(),raycaster=new T.Raycaster(),pointer=new T.Vector2(),hitMeshes=[],nameLayer,selectedRing;
function makeShadow(){const c=document.createElement('canvas');c.width=c.height=64;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);let tex=new T.CanvasTexture(c),m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});return m}
let shadowMat;
function shadow(size,x,z){let o=new T.Mesh(new T.PlaneGeometry(size,size),shadowMat);o.rotation.x=-PI/2;o.position.set(x,.135,z);return o}
function addSolar(){
 solar=new T.Group();scene.add(solar);
 // Inset command observatory in deep sapphire; open center has a luminous orrery.
 let floor=cylinder(5.65,5.65,.12,paint(0x071725,.92,.10),0,-.58,0,96);floor.receiveShadow=true;solar.add(floor);
 solar.add(ring(5.65,.025,0x285772,-.50),ring(5.50,.014,0x1b4f6b,-.49));
 const radii=[.96,1.52,2.08,2.63,3.20,3.76,4.36,4.94],sizes=[.13,.18,.21,.17,.38,.31,.24,.24];
 for(let i=0;i<8;i++){solar.add(ring(radii[i],.009,0x34556c,-.46));let p=planet(i,sizes[i]);solar.add(p);app.sunPlanets.push({g:p,r:radii[i],speed:.28/(1+i*.45),phase:i*2.12});}
 // Textured luminous sun. Glow is a sprite rather than a costly postprocessing pass.
 let sm=new T.MeshStandardMaterial({color:0xffce64,emissive:0xffb531,emissiveIntensity:1.24,roughness:.8});
 let sun=new T.Mesh(new T.SphereGeometry(.66,40,24),sm);sun.position.y=.13;solar.add(sun);
 let c=document.createElement('canvas');c.width=c.height=128;let cx=c.getContext('2d'),gr=cx.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,'rgba(255,212,92,.65)');gr.addColorStop(.35,'rgba(255,183,56,.27)');gr.addColorStop(1,'rgba(255,162,42,0)');cx.fillStyle=gr;cx.fillRect(0,0,128,128);let g=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));g.position.y=.11;g.scale.set(2.6,2.6,1);solar.add(g);
 // Small orbital-range notches and restrained luminous telemetry at cardinal directions.
 for(let a=0;a<PI*2-.1;a+=PI/12){const m=box(.025,.014,.22,paint(0x4a879e,.4,.4),5.42*Math.cos(a),-.43,5.42*Math.sin(a));m.rotation.y=-a;solar.add(m)}
 const pl=new T.PointLight(0xffc15a,11,4,.9);pl.position.set(0,.65,0);solar.add(pl);
}
function addSpace(){
 let pts=[],cols=[];const rnd=(n)=>{let r=Math.sin(n*127.1+96.2)*43758.5453;return r-Math.floor(r)};
 for(let i=0;i<1100;i++){let x=(rnd(i*4)-.5)*67,z=(rnd(i*4+2)-.5)*67,y=-4-rnd(i*4+1)*30;pts.push(x,y,z);const a=.25+rnd(i*4+3)*.65;cols.push(a*.68,a*.82,a)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));scene.add(new T.Points(geo,new T.PointsMaterial({size:.055,vertexColors:true,transparent:true,opacity:.76,sizeAttenuation:false})));
 // Inner and outer illuminated rails follow four straight 3-D edges under the tiles.
 const base=paint(0x1e4056,.44,.7),strip=new T.MeshBasicMaterial({color:0x387f9c});
 for(let sign of [-1,1]){
  const p=box(16.25,.19,.18,base,0,-.48,sign*8.02);scene.add(p);scene.add(box(.18,.19,16.25,base,sign*8.02,-.48,0));
  scene.add(box(15.95,.028,.025,strip,0,-.46,sign*8.13));scene.add(box(.025,.028,15.95,strip,sign*8.13,-.46,0));
 }
}
function tileInfo(c){
 const root=new T.Group();root.position.copy(loc(c.id));root.rotation.y=yaw(c.id);root.name='tile-'+c.id;scene.add(root);
 const hull=tintTemplate(app.templates.get('kit_tile'),'tile accent',col(c));root.add(hull);let sub=box(1.71,.22,1.71,paint(0x102539,.49,.6),0,-.62,0);sub.castShadow=true;sub.receiveShadow=true;root.add(sub);
 // Use a very simple invisible ray plane per tile. Text is a texture on top of the actual deck.
 const hit=new T.Mesh(new T.PlaneGeometry(1.78,1.78),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}));hit.rotation.x=-PI/2;hit.position.y=.14;hit.userData.cell=c.id;root.add(hit);hitMeshes.push(hit);
 const label=new T.Mesh(new T.PlaneGeometry(1.60,.78),new T.MeshBasicMaterial({map:createTileLabel(c,null,0),toneMapped:false,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));label.rotation.x=-PI/2;label.position.set(0,.137,.47);root.add(label);
 const model=new T.Group();model.position.set(0,.128,-.42);root.add(model);
 let active=new T.Mesh(new T.RingGeometry(.67,.79,4),new T.MeshBasicMaterial({color:0xffe780,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false}));active.rotation.x=-PI/2;active.rotation.z=PI/4;active.position.y=.143;active.scale.set(1.4,1.4,1.4);active.visible=false;root.add(active);
 const t={root,model,label,active,ownerKey:null,c,deck:hull};
 // A physical edge light signals the theme of the square; model variations are genuinely 3-D.
 app.tiles[c.id]=t;updateProperty(t,null,null);
}
function disposeChildren(g){while(g.children.length)g.remove(g.children[0])}
function updateProperty(t,prop,owner){
 let c=t.c,key=owner?owner.id+':'+prop.level:'none';
 if(key===t.ownerKey)return;t.ownerKey=key;disposeChildren(t.model);
 // Change the tile's physical material and only its integrated information texture.
 t.label.material.map.dispose();t.label.material.map=createTileLabel(c,owner,prop?.level||0);t.label.material.needsUpdate=true;
 const tileCol=owner?new T.Color(col(c)).lerp(new T.Color(owner.color),.37):new T.Color(col(c));
 t.deck.traverse(o=>{if(o.isMesh&&o.material.name.toLowerCase().includes('tile accent')){const k='tile-'+tileCol.getHex();if(!materialCache.has(k)){let m=o.material.clone();m.color.copy(tileCol);materialCache.set(k,m)}o.material=materialCache.get(k)}});
 if(c.kind==='property'){
  if(owner){const obj=tintTemplate(app.templates.get('station_'+c.planet+'_'+prop.level),'crew color',owner.color);obj.scale.setScalar(.48);obj.rotation.y=PI;obj.position.set(0,0,0);t.model.add(shadow(1.15,0,0),obj)}
  else{const p=planet(c.planet,.31);p.position.y=.345;t.model.add(shadow(.65,0,0),p);t.globe=p}
 }else{
  const special={start:'kit_launch',station:'kit_beacon',wormhole:'kit_gate',blackhole:'kit_gate'}[c.kind];
  if(special){let a=app.templates.get(special).clone(true);a.scale.setScalar(.79);if(c.kind==='blackhole'){a.rotation.y=PI/2;a.traverse(o=>{if(o.isMesh&&o.material.name.includes('emissive'))o.material=paint(0xb94b9c,.28,.1)})}t.model.add(a)}
  else {let icon=surfaceMarker(c.kind==='challenge'?'!':'?',c.kind);icon.position.set(0,.017,0);t.model.add(icon)}
 }
}
function createAstronaut(p){
 const g=new T.Group();g.name='player-'+p.name;const a=app.templates.get('kit_astronaut').clone(true);
 // Tint only suit and boots, keep visor / ceramic body independent. 
 a.traverse(o=>{if(o.isMesh&&o.material.name.toLowerCase().includes('crew color')){const k='suit-'+p.color;if(!materialCache.has(k)){let m=o.material.clone();m.color.set(p.color);materialCache.set(k,m)}o.material=materialCache.get(k)}})
 a.scale.setScalar(.78);a.rotation.y=-PI/4;g.add(a);
 const feet=new T.Mesh(new T.RingGeometry(.23,.30,32),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));feet.rotation.x=-PI/2;feet.position.y=.014;g.add(feet);
 scene.add(g);let el=document.createElement('div');el.className='astroName';el.style.setProperty('--crew',p.color);el.textContent=p.name;nameLayer.append(el);
 let joints={al:a.getObjectByName('astro_arm_L'),ar:a.getObjectByName('astro_arm_R'),ll:a.getObjectByName('astro_leg_L'),lr:a.getObjectByName('astro_leg_R'),core:a.getObjectByName('astro_core')};let q={id:p.id,g,a,el,joints,pos:p.pos,info:p,foot:feet};app.players.set(p.id,q);return q
}
function tokenPosition(pos,id,ids){
 const base=loc(pos),rot=yaw(pos),idx=Math.max(0,ids.indexOf(id)),n=ids.length;
 // One explorer uses the left or right landing lane, two to four share the same tile.
 const coords=n<=1?[[.57,-.12]]:n===2?[[-.56,-.10],[.56,-.10]]:n===3?[[-.57,-.08],[.57,-.08],[0,-.53]]:[[-.57,-.08],[.57,-.08],[-.52,-.43],[.52,-.43]];
 let [x,z]=coords[Math.min(idx,coords.length-1)];
 if(pos===0&&n>=3){x=(idx%2===0?-.49:.49);z=idx<2?.01:-.44}
 let v=new T.Vector3(x,.138,z).applyAxisAngle(new T.Vector3(0,1,0),rot);return base.add(v)
}
function idsOn(pos){return (app.state?.players||[]).filter(p=>p.pos===pos).map(p=>p.id)}
function setPlayerPos(q,pos){q.pos=pos;q.g.position.copy(tokenPosition(pos,q.id,idsOn(pos)))}
app.sync=function(s){
 app.state=s;if(!app.ready||!s)return;
 if(app.pin!==s.pin){app.pin=s.pin;app.lastActionSeq=null;app.pending=null;app.moving=null;for(const q of app.players.values()){scene.remove(q.g);q.el.remove()}app.players.clear()}
 const act=O.active(s);
 for(const t of app.tiles){const prop=s.properties[t.c.id],owner=prop&&s.players.find(p=>p.id===prop.owner);updateProperty(t,prop,owner);t.active.visible=!!act&&act.pos===t.c.id}
 const action=s.lastAction,lastRoll=s.lastRoll;
 if(action&&action.seq!==app.lastActionSeq&&lastRoll?.seq===action.seq&&Date.now()-(lastRoll.at||0)<4000){app.lastActionSeq=action.seq;app.pending={...action,at:performance.now()}}
 for(const p of s.players){let q=app.players.get(p.id)||createAstronaut(p);q.info=p;q.el.textContent=p.name;q.el.title=p.name;q.el.classList.toggle('turn',act?.id===p.id);q.foot.material.opacity=act?.id===p.id?1:.64;
  if(app.moving?.id===p.id)continue;if(app.pending?.id===p.id){setPlayerPos(q,app.pending.from);continue}setPlayerPos(q,p.pos)}
 for(const [id,q] of app.players)if(!s.players.some(p=>p.id===id)){scene.remove(q.g);q.el.remove();app.players.delete(id)}
 app.needsRender=true;
}
app.animate=function(a){if(!app.ready)return false;const q=app.players.get(a.id);if(!q)return false;app.pending=null;let steps=[];for(let j=0;j<=a.roll;j++)steps.push((a.from+j)%32);const final=app.state?.players.find(p=>p.id===a.id)?.pos;if(final!=null&&final!==steps.at(-1))steps.push(final);app.moving={id:a.id,steps,time:performance.now(),duration:Math.max(420,Math.min(1750,(steps.length-1)*135)),final:final??a.to};return true}
app.setView=function(top){app.top=top;app.px=app.py=0;app.zoom=1;fitCamera();app.needsRender=true};
app.setZoom=function(z,x,y){app.zoom=z;app.px=x;app.py=y;fitCamera();app.needsRender=true};
function fitCamera(){
 if(!renderer||!camera)return;let w=board.clientWidth,h=board.clientHeight;if(!w||!h)return;
 // Orthographic projection with a deliberately steeper camera. All 32 tiles fit at 100%.
 let aspect=w/h,angle=app.top?89.8*DEG:39.8*DEG;const az=-PI/4;
 camera.position.set(Math.sin(az)*31*Math.cos(angle),31*Math.sin(angle),Math.cos(az)*31*Math.cos(angle));
 camera.up.set(0,1,0);camera.lookAt(0,.12,0);camera.updateMatrixWorld(true)
 // Fit to the actual deck's bounding box and tall figures; no stretched/skewed coordinates.
 let maxX=0,minX=0,maxY=0,minY=0;const inv=camera.matrixWorldInverse;for(let x of [-8.2,8.2])for(let z of [-8.2,8.2])for(let y of [-.73,1.45]){let p=new T.Vector3(x,y,z).applyMatrix4(inv);maxX=Math.max(maxX,p.x);minX=Math.min(minX,p.x);maxY=Math.max(maxY,p.y);minY=Math.min(minY,p.y)}
 // camera-space Z irrelevant; x/y view extents include camera lookAt translation. 
 const halfH=Math.max((maxY-minY)/2,(maxX-minX)/2/aspect)*1.014/app.zoom,halfW=halfH*aspect;
 const cy=(maxY+minY)/2, cx=(maxX+minX)/2;
 const shiftX=-app.px/w*2*halfW,shiftY=app.py/h*2*halfH;
 camera.left=-halfW+cx+shiftX;camera.right=halfW+cx+shiftX;camera.top=halfH+cy+shiftY;camera.bottom=-halfH+cy+shiftY;camera.updateProjectionMatrix();
}
function resize(){if(!renderer)return;let w=board.clientWidth,h=board.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);fitCamera();app.needsRender=true}
app.resize=resize;
app.reset=function(){app.state=null;app.pin=undefined;app.pending=null;app.moving=null;app.lastActionSeq=null;};
function animate(now){
 requestAnimationFrame(animate);if(!app.ready||$('game').hidden||!board.clientWidth)return;
 // Limit the render rate on classroom devices; pause in background tabs.
 if(document.hidden||now-(app.lastFrame||0)<30)return;app.lastFrame=now;
 const t=(now-clockStart)/1000;
 for(const p of app.sunPlanets){let a=p.phase+t*p.speed;p.g.position.set(p.r*Math.cos(a),-.15+.05*Math.sin(a),p.r*Math.sin(a));p.g.userData.globe.rotation.y=t*.44}
 for(const t of app.tiles)if(t.globe&&t.ownerKey==='none')t.globe.rotation.y+=.005;
 if(app.pending&&now-app.pending.at>3500){app.pending=null;app.sync(app.state)}
 let moving=app.moving;
 if(moving){let q=app.players.get(moving.id);if(q){let p=T.MathUtils.clamp((now-moving.time)/moving.duration,0,1),j=p*(moving.steps.length-1),n=Math.min(moving.steps.length-2,Math.floor(j)),f=j-n,from=loc(moving.steps[n]),to=loc(moving.steps[n+1]);q.g.position.copy(from.lerp(to,f));q.g.position.y=.14+Math.sin(f*PI)*.21;q.a.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);let stride=Math.sin(j*PI*2)*.58;for(const [key,ang] of Object.entries({ll:stride,lr:-stride,al:-stride*.72,ar:stride*.72}))if(q.joints[key])q.joints[key].rotation.x=ang;
  if(p>=1){app.moving=null;setPlayerPos(q,moving.final);q.a.rotation.y=-PI/4;for(let k of ['ll','lr','al','ar'])if(q.joints[k])q.joints[k].rotation.x=0}
 }else app.moving=null}
 for(const q of app.players.values()){
  if(app.moving?.id!==q.id){q.a.position.y=.023*Math.sin(t*3+q.info.index*1.3);for(const k of ['al','ar'])if(q.joints[k])q.joints[k].rotation.z=.04*Math.sin(t*2+q.info.index);}
  let pos=q.g.position.clone().add(new T.Vector3(0,1.10,0)).project(camera);let coloc=idsOn(q.pos),idx=coloc.indexOf(q.id);q.el.textContent=coloc.length>2&&q.info.id!==O.active(app.state)?.id?'P'+String(q.info.index+1).padStart(2,'0'):q.info.name;q.el.style.left='calc('+((pos.x+1)*50)+'% + '+(coloc.length>1?(idx%2===0?-12:12):0)+'px)';q.el.style.top='calc('+((1-pos.y)*50)+'% - '+(coloc.length>1&&idx>=2?11:0)+'px)';q.el.hidden=pos.z>1||pos.x<-1||pos.x>1||pos.y<-1||pos.y>1;
 }
 renderer.render(scene,camera)
}
function initEvents(){
 let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;down=null;let r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(pointer,camera);let hits=raycaster.intersectObjects(hitMeshes,false);if(hits.length)window.orbitInspect?.(hits[0].object.userData.cell)});
}
async function init(){
 try{
  const status=document.createElement('div');status.className='loading3d';status.textContent='กำลังโหลดโมเดลอวกาศ 3 มิติ…';stage.append(status);app.loading=status;
  if(document.fonts?.ready)await document.fonts.ready;
  renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.domElement.className='orbitCanvas';renderer.domElement.setAttribute('aria-label','กระดานสามมิติระบบสุริยะ คลิกช่องเพื่อดูข้อมูล');
  scene=new T.Scene();camera=new T.OrthographicCamera(-12,12,8,-8,.1,100);
  scene.add(new T.HemisphereLight(0xd1ecff,0x31405a,1.5));light=new T.DirectionalLight(0xffedd4,2.45);light.position.set(-9,18,11);light.castShadow=true;light.shadow.mapSize.set(1536,1536);Object.assign(light.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});light.shadow.bias=-.00015;light.shadow.normalBias=.035;scene.add(light);const fill=new T.DirectionalLight(0x75b9ff,.90);fill.position.set(10,9,-10);scene.add(fill);
  shadowMat=makeShadow();
  const gltf=await new GLTFLoader().loadAsync('./OrbitQuest3D.glb',e=>{if(e.total)status.textContent='กำลังโหลดโมเดล 3 มิติ '+Math.min(100,Math.round(e.loaded/e.total*100))+'%'});
  gltf.scene.updateMatrixWorld(true);
  for(const root of gltf.scene.children){
   if(root.name==='kit_astronaut'){let group=new T.Group();group.name=root.name;for(const node of root.children){let part=optimize(node,node.name);part.position.copy(node.position);part.quaternion.copy(node.quaternion);group.add(part)}app.templates.set(root.name,group)}
   else if(root.name.startsWith('kit_')||root.name.startsWith('station_'))app.templates.set(root.name,optimize(root,root.name));
  }
  if(app.templates.size<35)throw new Error('Incomplete model set: '+app.templates.size);
  // Build real geometry, then reveal WebGL only when all 32 cells and labels exist.
  addSpace();addSolar();for(const c of C)tileInfo(c);nameLayer=document.createElement('div');nameLayer.className='astroNames';board.append(renderer.domElement,nameLayer);
  board.classList.add('webgl-ready');app.ready=true;status.remove();initEvents();resizeObserver=new ResizeObserver(resize);resizeObserver.observe(board);resize();if(window.orbitCurrent?.())app.sync(window.orbitCurrent());requestAnimationFrame(animate);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();app.ready=false;board.classList.remove('webgl-ready');renderer.domElement.hidden=true;nameLayer.hidden=true;window.orbitFallback?.('WebGL หยุดทำงาน ใช้แผนที่พื้นฐานชั่วคราว')});
 }catch(e){console.error('Orbit3D fallback',e);app.loading?.remove();app.ready=false;board.classList.remove('webgl-ready');window.orbitFallback?.('ไม่สามารถโหลด 3 มิติบนอุปกรณ์นี้ จึงใช้แผนที่แบบพื้นฐาน');}
}
init();
