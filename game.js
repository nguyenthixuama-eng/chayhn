const stage=document.getElementById('stage'),glc=document.getElementById('gl');
const GOAL=100, EDGE_START=1.0, EDGE_END=1.8, rnd=n=>Math.random()*n|0;
const colX=c=>c-2, W=px=>(px-210)/56; /* đổi toạ độ ngang của bản 2D sang đơn vị 3D */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state='start',rows,p,score,path,maxRow,endAt=0,cause='',kind='',dead=0,now=0,edge=-2,edgeV=1,pt=0,camRow=1,camX=.45;
const plankX=r=>W(122+176*Math.abs(((pt/3.6+r.off)%1)*2-1));
/* hàng có vật cản luôn xen giữa hàng trống nên không bao giờ bị kẹt */
function walk(safe){
 const prev=rows[rows.length-1],pots=[],park=[];
 if(!safe&&!prev?.pots?.length){const a=rnd(5);
  for(const c of Math.random()<.4?[a,(a+2+rnd(2))%5]:[a]){pots.push(c);if(Math.random()<.45)park.push(c)}}
 let coin=-1;if(!safe&&Math.random()<.75)do coin=rnd(5);while(pots.includes(coin));
 rows.push({k:'walk',pots,park,coin});
}
function moto(){rows.push({k:'moto',v:(380+rnd(80))/56,off:Math.random()*4,P:4.5+Math.random()*2})}
function pit(){rows.push({k:'pit',off:Math.random()})}
function grow(n){
 while(rows.length<n){
  const f=Math.random()<.55?moto:pit, k=Math.random()<.2?2:1;
  for(let i=0;i<k;i++)f();
  walk();walk();if(Math.random()<.4)walk();
 }
}

/* ---------- cảnh 3D ---------- */
let renderer;
try{renderer=new T3.WebGLRenderer({canvas:glc,antialias:true,powerPreference:'high-performance'})}
catch(e){document.querySelector('.loading').textContent='Trình duyệt này không mở được đồ hoạ 3D. Hãy thử Chrome hoặc Safari mới hơn.';throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFShadowMap;
renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new T3.Scene(),HAZE='#cfd6d4';
scene.background=tex(canvas(4,256,q=>{const l=q.createLinearGradient(0,0,0,256);l.addColorStop(0,'#9fc0dd');l.addColorStop(.16,HAZE);l.addColorStop(1,HAZE);q.fillStyle=l;q.fillRect(0,0,4,256)}));
scene.fog=new T3.Fog(HAZE,17,29);
/* môi trường phản chiếu cho sơn xe, kính và kim loại: trời, nắng và dãy phố */
{const env=new T3.Scene(),pm=new T3.PMREMGenerator(renderer);
 const dome=new T3.Mesh(new T3.SphereGeometry(20,24,16),new T3.MeshBasicMaterial({side:T3.BackSide,map:tex(canvas(256,128,q=>{const l=q.createLinearGradient(0,0,0,128);
  [[0,'#7fa8d6'],[.42,'#e8eef2'],[.5,'#b9ab96'],[.62,'#6d665c'],[1,'#3c3a36']].forEach(([t,c])=>l.addColorStop(t,c));q.fillStyle=l;q.fillRect(0,0,256,128);
  for(let i=0;i<22;i++){q.fillStyle=['#8a7f6c','#a89270','#6f7d7a','#94766a'][i%4];q.fillRect(i*12,64-6-h(i)*16,10,8+h(i)*16)}
  q.fillStyle='#fff6df';q.beginPath();q.arc(60,20,9,0,7);q.fill()}))}));
 env.add(dome);scene.environment=pm.fromScene(env,.02).texture;pm.dispose()}
const camera=new T3.PerspectiveCamera(64,420/760,.1,80);
scene.add(new T3.HemisphereLight('#e4eeff','#8a7a66',1.55));
const sun=new T3.DirectionalLight('#ffe6bd',2.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-6,right:7,top:10,bottom:-7,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;
scene.add(sun,sun.target);

const boxGeo=new T3.BoxGeometry(1,1,1),planeGeo=new T3.PlaneGeometry(1,1);
const std=o=>new T3.MeshLambertMaterial(o);
const mats={};
const flat=c=>mats[c]||(mats[c]=std({color:c}));
function block(parent,mat,w,ht,d,x,y,z=0){const m=new T3.Mesh(boxGeo,mat);m.scale.set(w,ht,d);m.position.set(x,y,z);parent.add(m);return m}
function lay(parent,mat,w,d,x,y,z=0){const m=new T3.Mesh(planeGeo,mat);m.rotation.x=-PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m}
/* gộp mọi khối trơn thành một lưới tô màu theo đỉnh */
function bake(grp){
 const parts=[],gone=[];
 for(const m of grp.children)if(m.isMesh&&m.geometry===boxGeo){m.updateMatrix();const x=boxGeo.toNonIndexed();x.applyMatrix4(m.matrix);parts.push([x,m.material.color,MATTE]);gone.push(m)}
 if(!parts.length)return;grp.remove(...gone);grp.add(solid(parts));
}
const soil=std({map:soilTex}),soilSide=flat('#6b4c37'),roadMat=std({map:roadTex}),plankMat=std({map:plankTex});
const walkMats=walks.map(w=>std({map:w.map,bumpMap:w.bump,bumpScale:2.6}));
const dashMat=new T3.MeshBasicMaterial({color:'#e9e6d8',transparent:true,opacity:.3,depthWrite:false});
const shadowMat=new T3.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
const flashMat=new T3.MeshBasicMaterial({color:'#e63946',transparent:true,opacity:.4,depthWrite:false});
const puffMats=[0,1,2].map(()=>new T3.SpriteMaterial({map:shadowTex,transparent:true,depthWrite:false,color:'#ffffff'}));

/* ---------- khuôn dựng sẵn: trong lúc chơi chỉ nhân bản, không dựng gì mới ---------- */
/* một khuôn: dựng, gộp, tắt đổ bóng (mặt đất và nhà không cần) */
function proto(key,fn,casts=false){
 if(!protos[key]){const g=new T3.Group();fn(g);bake(g);protos[key]=bakeGroup(g);if(!casts)protos[key].children.forEach(m=>m.castShadow=false)}
 return protos[key].clone();
}
/* nửa bên phải: bó vỉa, lòng đường, dải phân cách, vỉa hè và nhà bên kia (v<0: không có nhà) */
const rightSide=v=>proto('right'+v,g=>{
 for(let k=0;k<2;k++)block(g,flat(k?'#a5a399':'#b4b2a8'),.22,.55,.485,2.81,-.235,.25-k*.5);
 block(g,flat('#8b897f'),.23,.53,1,2.81,-.25);
 block(g,soilSide,4,.5,1,4.9,-.312);lay(g,roadMat,4,1,4.9,-.06);
 block(g,flat('#8d8f8d'),3.4,.5,1,8.55,-.25);
 const bar=barrier();bar.position.set(6.62,-.06,0);g.add(bar);
 if(v>=0){const o=houseProto(v,2);o.position.set(7.55,0,-.5);o.rotation.y=PI;g.add(o)}
});
const leftHouse=(v,w)=>proto('left'+v+w,g=>{const o=houseProto(v,w);o.position.set(-2.75,0,w>1?-.5:0);g.add(o)});
/* mảnh đá vỡ nằm quanh chỗ nứt, đủ nhỏ để không giống vật cản */
const ground=v=>proto('ground'+v,g=>{
 block(g,soilSide,2.6,.5,1,-4,-.26);block(g,soilSide,5.4,.5,1,0,-.252);lay(g,walkMats[v],5.4,1,0,0);
 walks[v].spots.forEach(([x,z],n)=>{for(let k=0;k<4;k++){const s=.014+h(v+n,k)*(k?.028:.07),m=block(g,flat(['#989b9b','#86898a','#6f6353','#a8aaa6'][k]),s*(1+h(k,n)),s*.35,s,x+(h(v,n*7+k)-.5)*.24,s*.17,z+(h(n*5+k,v)-.5)*.2);m.rotation.set((h(k,v)-.5)*.4,h(v,k+n)*6,(h(n,k)-.5)*.4)}});
});
const ALLEYS=12;
const alley=n=>proto('alley'+n,g=>{
 lay(g,walkMats[n%walks.length],2.5,1,-3.95,.001);block(g,soilSide,2.5,.5,1,-3.95,-.251);
 block(g,flat('#6d675e'),.2,2.5,1,-5.3,1.25);block(g,flat('#8f897c'),.12,.42,1,-2.8,2.2);
 g.add(textured([quad('ngo'+n*2,.74,.37,[-3.2,2.2,.5])]));block(g,flat('#dcd8cc'),.78,.41,.03,-3.2,2.2,.48);
 for(let k=0;k<5;k++)lay(g,dashMat,.5,.06,-1.9+k*.95,.006);
});
const PITS=4;
const pitHole=n=>proto('pit'+n,g=>{
 block(g,soilSide,2.6,.5,1,-4,-.26);lay(g,flat('#120a06'),5.4,2,0,-1.7,-.5);
 const wall=new T3.Mesh(planeGeo,soil);wall.scale.set(5.4,1.3,1);wall.position.set(0,-1.1,-.497);g.add(wall);
 for(let k=0;k<12;k++){const rock=block(g,flat(['#8d8a84','#5a4033','#79695a'][k%3]),.12+h(n,k)*.24,.1+h(k,n)*.18,.16+h(n+k,3)*.28,-2.5+k*.45,-1.62,(h(k,n+1)-.5)*.6);rock.rotation.set(h(n,k)*3,h(k,n)*3,0)}
 g.add(wire([-2.7,-.7,.1],[2.7,-.8,-.2],.25,.028),wire([-2.7,-1.0,-.2],[2.7,-.95,.1],.18,.018));
});
const plankProto=()=>proto('plank',g=>{
 block(g,flat('#6d5134'),1.86,.12,.82,0,-.04);lay(g,plankMat,1.86,.82,0,.022);
 for(const x of [-.78,.78]){block(g,flat('#4b4f57'),.12,.035,.86,x,.035);for(const z of [-.3,.3])block(g,flat('#cfd2d6'),.045,.025,.045,x,.06,z)}
},true);
const crossWires=v=>proto('cross'+v,g=>{g.add(wire([3.05,3.6,0],[-2.7,2.9,-1.4],.3),wire([3.05,3.4,0],[7.55,3.2,.6],.3))});
const dropShadow=()=>proto('shadow',g=>lay(g,shadowMat,1.15,.8,0,.008));
/* xe lao ra: 12 kiểu lặp lại theo hàng */
const rushBike=n=>bikeMesh(n%2?'scooter':'cub',['#b51f28','#23252b','#2457a6','#e4e0d4'][n%4],[['#5d6f8c','#7a5566','#4d6b58'][n%3],['#f0b414','#d8dadd','#c22f2f'][mod(n>>1,3)]]);
const PARKED=['#e8eaec','#9c2a2e','#23252b','#2a5a9a'];
const parkedBike=(t,c)=>bikeMesh(t?'cub':'scooter',PARKED[c]);

function buildRow(r,i){
 const root=new T3.Group(),grp=new T3.Group();root.add(grp);root.position.z=-i;
 r.g=root;r.body=grp;r.objs={};
 /* nhà hai ô khi cả hai hàng đều không phải ngõ; ngược lại mỗi hàng một căn hẹp */
 const other=rows[i^1],wide=other&&other.k!=='moto',v=mod((i>>1)*5+((i>>1)>>3),8);
 grp.add(rightSide(i&1?-1:mod(v+3,8)));
 if(r.k!=='moto'){
  if(!wide)grp.add(leftHouse(mod(v+(i&1)*3,8),1));else if(!(i&1))grp.add(leftHouse(v,2));
  grp.add(wires(mod(i,6)));
  if(mod(i,4)===1){const o=sidewalkLife(mod(i*3+(i>>2),4));o.position.set(-2.72,0,0);grp.add(o)}
  if(mod(i,11)===6&&r.k==='walk'){const t=tree(mod(i,3),1);t.position.set(-2.7,0,.3);t.scale.set(.7,.95,.7);grp.add(t)}
 }
 if(mod(i,5)===3){const t=tree(mod(i,3),-1);t.position.set(7.15,0,0);grp.add(t)}
 if(mod(i,9)===1){const t=powerPole();t.position.set(3.05,-.06,.1);t.scale.setScalar(.92);grp.add(t)}
 if(mod(i,9)===1||mod(i,9)===5)grp.add(crossWires(0));
 if(mod(i,13)===7)grp.add(bunting());
 if(r.k==='pit'){
  grp.add(pitHole(mod(i,PITS)));const plank=plankProto();grp.add(plank);r.objs.plank=plank;
 }else{
  grp.add(ground(mod(i*5+(i>>2),walks.length)));
  if(r.k==='moto')grp.add(alley(mod(i*7,ALLEYS)));
 }
 if(r.k==='walk'){
  r.pots.forEach(c=>{let o;
   if(r.park.includes(c)){o=parkedBike(h(i,c)<.5?0:1,mod(i+c,4));o.scale.setScalar(.74);o.rotation.set(-.06,(h(i,c+1)<.5?0:PI)+(h(c,i)-.5)*.5,0)}
   else o=planter();
   o.position.x=colX(c);grp.add(o);const s=dropShadow();s.position.x=colX(c);grp.add(s)});
  if(r.coin>=0){const coin=new T3.Mesh(coinGeo,[coinRim,coinFace,coinFace]);coin.position.set(colX(r.coin),.55,0);grp.add(coin);r.objs.coin=coin}
 }
 if(r.k==='moto'){
  const b=rushBike(mod(i,12));b.rotation.y=PI;b.visible=false;grp.add(b);r.objs.bike=b;
  const flash=lay(grp,flashMat,5.4,.92,0,.014);flash.visible=false;r.objs.flash=flash;
  const sign=glowSprite(warnDraw,.62,.62);sign.visible=false;grp.add(sign);r.objs.sign=sign;
  r.objs.puffs=puffMats.map(m=>{const s=new T3.Sprite(m);s.visible=false;grp.add(s);return s});
 }
 scene.add(root);
}
/* mọi hình khối và vật liệu đều dùng chung, nên bỏ hàng chỉ cần gỡ khỏi cảnh */
function dropRow(r){if(!r.g)return;scene.remove(r.g);r.g=r.body=r.objs=null}

/* tắc đường: 22 đoạn dựng sẵn, lặp lại nối đuôi nhau */
const jam=new Map(),JAMS=22,COLS=['#c5c9ce','#1d4f7d','#e8e6e0','#7d141c','#2b2f36'],COATS=['#56657a','#8a4f5c','#3f6b55','#8a7a5a','#c4532f'],HELM=['#e8e6e0','#c22f2f','#1d4f7d','#f0b414','#2b2f36'];
const jamProtos=[];
function jamProto(k){
 if(jamProtos[k])return jamProtos[k];
 const outer=new T3.Group(),inner=new T3.Group(),m=mod(k,5);
 const add=(o,x,z,to=outer)=>{o.position.set(x,-.06,z);o.rotation.y=PI/2+(h(k,x)-.5)*.16;to.add(o);lay(to,shadowMat,.6,1.45,x,-.052,z);return o};
 [[3.7,0],[4.4,.45],[6.12,.2]].forEach(([x,z],j)=>{if(h(k,j+2)<.88){const n=mod(k*3+j*5,10);add(jamBike(n%2?'scooter':'cub',COLS[n%5],COATS[mod(n+j,5)],HELM[mod(n*3,5)]),x,z-.3,j?outer:inner)}});
 if(mod(k,11)===4)add(busMesh(),5.3,0);
 else if(mod(k,2)===0&&mod(k,11)!==3&&mod(k,11)!==5)add(carMesh(COLS[mod(k/2+(k/2>>2),5)],mod(k,4)?'suv':'sedan'),5.3,0).scale.setScalar(.95);
 const bake1=g=>{const out=bakeGroup(g);for(const o of [...out.children]){o.castShadow=false;if(o.material===atlasMat)out.remove(o)}return out};
 const whole=new T3.Group(),a=bake1(outer),b=bake1(inner);b.name='inner';whole.add(a,b);
 return jamProtos[k]=whole;
}
function jamSlot(k){
 const grp=jamProto(mod(k,JAMS)).clone();
 if(mod(k,5)===2){const s=glowSprite(beepDraw,.9,.9);s.position.set(4.2,1.7,0);grp.add(s);grp.userData.beep=s}
 scene.add(grp);return grp;
}
function updateJam(){
 const creep=(Math.floor(now/2)*9+Math.min(1,(now%2)/.6)*9)/56,GAP=1.25;
 const a=Math.floor((camRow-6-creep)/GAP),b=a+Math.ceil(27/GAP);
 for(const [k,v] of jam)if(k<a||k>b){scene.remove(v);jam.delete(k)}
 for(let k=a;k<=b;k++){let v=jam.get(k);if(!v)jam.set(k,v=jamSlot(k));
  const s=k*GAP+creep,t=edge-s;v.position.set(0,t>0?-(1.2*t+2.4*t*t):0,-s);v.rotation.x=t>0?-Math.min(.9,t*.45):0;v.visible=t<3;
  v.children[1].visible=rows[Math.round(s)]?.k!=='moto'&&rows[Math.round(s+.45)]?.k!=='moto';
  if(v.userData.beep)v.userData.beep.visible=mod(now+k,3)<.8;
 }
}

/* người chạy, bóng và mép đường sắp sập */
const runner=makeRunner(),hero=runner.root;hero.scale.setScalar(1.14);scene.add(hero);
const heroShadow=lay(scene,shadowMat,.6,.6,0,.012);
const crackMat=new T3.MeshBasicMaterial({color:'#ff8c1a',transparent:true});
const crack=new T3.Group();scene.add(crack);
for(let i=0;i<22;i++){const x0=-2.7+i*.25,z0=h(i,1)*.2-.1,z1=h(i+1,1)*.2-.1;
 const s=lay(crack,crackMat,Math.hypot(.25,z1-z0)+.02,.08,x0+.125,.02,(z0+z1)/2);s.rotation.z=-Math.atan2(z1-z0,.25)}
const debris=Array.from({length:26},(_,i)=>block(scene,flat(i%3?'#7a6655':'#9a9c99'),.14,.1,.14,0,-20));
const abyss=lay(scene,new T3.MeshBasicMaterial({color:'#150f0b',fog:false,toneMapped:false}),70,52,0,-9);

function reset(){
 rows?.forEach(dropRow);jam.forEach(v=>scene.remove(v));jam.clear();
 rows=[];path=2;for(let i=0;i<4;i++)walk(true);grow(20);
 p={c:2,r:1,x:colX(2),r0:1,fx:colX(2),t:1};score=0;maxRow=1;edge=-2;edgeV=1;pt=0;camRow=1;camX=.45;dead=0;kind='';cause='';face=0;camX=.35;queued=null;
 hero.rotation.set(0,0,0);hero.visible=true;runner.run=0;runner.idleFor=9;
}
let face=0;

/* mỗi chu kỳ: cảnh báo WARN giây, sau đó xe phóng ngang qua */
const WARN=1, phase=r=>(now+r.off)%r.P;
const bikesX=r=>{const d=(phase(r)-WARN)*r.v;return d<0||d>470/56?[]:[W(400)-d]};

function updateRows(){
 const lo=Math.max(0,Math.floor(Math.min(camRow-6,edge-2))),hi=Math.floor(camRow)+21;
 grow(hi+3);
 rows.forEach((r,i)=>{
  if(i<lo||i>hi||edge-i>3.2){dropRow(r);return}
  if(!r.g)buildRow(r,i);
  const t=edge-i,b=r.body;
  if(t>0){b.position.y=-(1.2*t+2.4*t*t);b.rotation.set(-Math.min(.9,t*.45),0,(h(i,4)-.5)*Math.min(.7,t*.5))}
  else{const q=calm?0:Math.max(0,1+t);b.position.y=Math.sin(now*47+i)*.022*q;b.rotation.set(0,0,Math.sin(now*31)*.005*q)}
  const o=r.objs;
  if(o.plank)o.plank.position.x=plankX(r);
  if(o.coin){o.coin.visible=r.coin>=0;o.coin.rotation.y=now*3+i;o.coin.position.y=.55+Math.sin(now*4+i)*.07}
  if(r.k==='moto'){
   const ph=phase(r),warn=ph<WARN,xs=bikesX(r);
   o.flash.visible=warn&&ph%.3<.2;o.sign.visible=warn;o.sign.position.set(2.25,1.7+Math.sin(now*12)*.06,0);
   o.bike.visible=warn||xs.length>0;
   if(o.bike.visible){
    const x=warn?W(400)+Math.sin(now*40)*.02:xs[0];
    const lift=!warn&&x>W(310)&&x<W(390)?Math.sin((W(390)-x)/(80/56)*PI)*.2:0;
    o.bike.position.set(x,lift+(x>2.9?-.06:0)+(warn?Math.sin(now*55)*.006:0),0);
    o.bike.rotation.z=warn?0:-Math.cos((W(390)-x)/(80/56)*PI)*(lift>0?.12:0);
   }
   o.puffs.forEach((s,k)=>{s.visible=o.bike.visible;const q=(now*3+k/3)%1;s.position.set(o.bike.position.x+.75+q*.7,.28+q*.4,0);s.scale.setScalar(.18+q*.45);puffMats[k].opacity=.45*(1-q)});
  }
 });
}

function updateHero(vr,hop,dt){
 const moving=p.t<1&&state==='play';
 /* đi đều trong mỗi bước để các bước liên tiếp nối liền, không khựng */
 let x=p.x,z=-vr,y=hop*.3;
 if(moving){const e=p.t;z=-(p.r0+(p.r-p.r0)*e);x=p.fx+(colX(p.c)-p.fx)*e}
 if(state==='over'){dead+=dt;const t=dead;
  if(kind==='moto'){x=p.x-t*3.6;const up=t*4-t*t*7.5;y=Math.max(.1,up);z=-vr+t*.5;hero.rotation.set(0,face,Math.min(t*4.2,1.5));hero.rotation.x=-Math.min(t*2.5,.5)}
  else{y=-(t*1.1+t*t*6.5);hero.rotation.x=-Math.min(1.5,t*2.4);hero.rotation.z=Math.min(.9,t*1.2);if(kind==='sink')z=-vr+t*.6}
 }else{
  const d=Math.atan2(Math.sin(face-hero.rotation.y),Math.cos(face-hero.rotation.y));
  hero.rotation.set(0,hero.rotation.y+d*(1-Math.exp(-dt*18)),0);
  if(state==='win'){const d2=Math.atan2(Math.sin(PI-hero.rotation.y),Math.cos(PI-hero.rotation.y));hero.rotation.y+=d2*(1-Math.exp(-dt*5));y=Math.abs(Math.sin(performance.now()/1000*6.5))*.22}
 }
 hero.position.set(x,y,z);hero.visible=y>-8;
 animate(runner,dt,{time:performance.now()/1000,moving,fall:state==='over',win:state==='win',balance:state==='play'&&!moving&&rows[p.r]?.k==='pit'});
 heroShadow.visible=state!=='over';heroShadow.position.set(x,.016,z);heroShadow.scale.setScalar(.6-y*.5);
}

function updateEdge(){
 const front=Math.floor(edge)+1,frac=edge-Math.floor(edge);
 crack.position.z=-(front-.5);crack.visible=edge>=0;
 crackMat.opacity=.55+.45*Math.sin(now*(8+frac*10));
 debris.forEach((m,i)=>{const k=(now*1.4+h(i,1))%1;m.position.set(-2.7+h(i,2)*10.3,-k*k*5,-(front-.5)+.15+h(i,3)*.5);m.visible=edge>=0;m.rotation.set(k*7+i,k*5,0);m.scale.setScalar(.14*(1-k)+.03)});
 abyss.position.z=-camRow-4;
}

function updateCamera(vr,dt){
 const follow=state==='over'&&kind!=='moto'?camRow:vr, k=1-Math.exp(-dt*7);
 camRow+=(follow-camRow)*k;camX+=((.35+p.x*.22)-camX)*k;
 const hit=state==='over'&&dead<.35&&kind==='moto';
 const q=!calm&&hit?.1:0;
 camera.position.set(camX+Math.sin(now*53+dead*90)*q,5.9+Math.sin(now*41+dead*70)*q,-camRow+7.2);
 camera.lookAt(camX,.7,-camRow-3.6);
 sun.position.set(6,11,-camRow+3);sun.target.position.set(0,0,-camRow-4);
}

/* ---------- vị trí cảnh báo cho giao diện ---------- */
const v3=new T3.Vector3();
function hud(){
 /* xe sắp lao ra nhưng còn ngoài khung hình: báo ở mép phải */
 const marks=[];
 if(state==='play')for(let i=Math.max(0,p.r-2);i<=p.r+9;i++){const r=rows[i];if(r?.k!=='moto'||phase(r)>=WARN||i<=edge||phase(r)%.3>=.2)continue;
  v3.set(2.9,.4,-i).project(camera);const y=Math.round((1-v3.y)*50);if(v3.x>.86&&y>12&&y<95)marks.push(y)}
 ui.sync(marks,state==='play'&&p.r-edge<2);
}
/* ảnh minh hoạ cho phần hướng dẫn, chụp thẳng từ mô hình trong game */
const icons={};
function snapshots(){
 const sc=new T3.Scene();sc.background=new T3.Color('#cfd6d4');sc.environment=scene.environment;
 sc.add(new T3.HemisphereLight('#e4eeff','#8a7a66',1.7));const l=new T3.DirectionalLight('#ffe6bd',2.3);l.position.set(3,6,5);sc.add(l);
 const cam=new T3.PerspectiveCamera(30,1,.1,30);renderer.setPixelRatio(1);renderer.setSize(160,160,false);
 const shot=(name,objs,from,at)=>{sc.add(...objs);cam.position.set(...from);cam.lookAt(...at);renderer.render(sc,cam);icons[name]=glc.toDataURL('image/png');sc.remove(...objs)};
 const coin=new T3.Mesh(coinGeo,[coinRim,coinFace,coinFace]);coin.position.y=.3;coin.rotation.y=.4;shot('coin',[coin],[0,.5,1.25],[0,.3,0]);
 shot('moto',[rushBike(0)],[1.3,1.3,2.6],[0,.6,0]);
 shot('pot',[planter()],[.6,1.5,2.3],[0,.42,0]);
 const hole=pitHole(0),plank=plankProto();shot('pit',[hole,plank],[1.2,3,3.4],[0,-.3,0]);
 const tiles=ground(0),mark=new T3.Mesh(planeGeo,crackMat);mark.rotation.x=-PI/2;mark.scale.set(5,.16,1);mark.position.set(0,.02,.42);shot('fall',[tiles,mark],[1,2.6,3.2],[0,-.1,0]);
}

/* âm thanh tổng hợp bằng Web Audio, bật sau lần chạm đầu tiên */
let ac,mute=false,beat=0,step=0;
function unlock(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function tone(f,d=.1,type='square',v=.08,f2=f,delay=0){
 if(mute||!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),q=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
 q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d)}
/* còi điện xe máy: âm đều, bật tắt gắt, rè nhẹ (màng rung ~110Hz), chất mũi */
function beep(d=0,dur=.13,v=.3){
 if(mute||!ac)return;const t=ac.currentTime+d,m=ac.createGain(),bp=ac.createBiquadFilter(),am=ac.createOscillator(),ad=ac.createGain();
 bp.type='bandpass';bp.frequency.value=1300;bp.Q.value=.6;
 m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(v,t+.006);m.gain.setValueAtTime(v,t+dur-.012);m.gain.linearRampToValueAtTime(0,t+dur);
 am.frequency.value=110;ad.gain.value=v*.35;am.connect(ad).connect(m.gain);
 [['square',470],['sawtooth',478],['square',940]].forEach(([ty,f],i)=>{const o=ac.createOscillator(),q=ac.createGain();
  o.type=ty;o.frequency.value=f;q.gain.value=i===2?.25:1;o.connect(q).connect(bp);o.start(t);o.stop(t+dur+.02)});
 bp.connect(m).connect(ac.destination);am.start(t);am.stop(t+dur+.02)}
const sfx={horn:()=>beep(0,.15,.22),
 honk:()=>[0,.24].forEach(d=>beep(d,.15,.34)),
 hop:()=>tone(300,.09,'sine',.06,640),
 coin:()=>{tone(988,.08,'square',.035);tone(1319,.2,'square',.035,1319,.07)},
 rush:()=>tone(80,.9,'sawtooth',.24,280),
 fall:()=>tone(760,.7,'triangle',.08,60),
 crash:()=>{tone(170,.35,'sawtooth',.14,40);tone(90,.45,'square',.1,30)},
 win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.26,'square',.04,f,i*.13))};
const melody=[523,0,659,784,880,784,659,0,587,659,784,0,659,587,523,0];
function audio(dt){
 for(let i=Math.max(0,p.r-2);i<=p.r+10;i++){const r=rows[i];if(r?.k!=='moto')continue;
  const t=phase(r),s=t<WARN?1:t<WARN+.3?2:0;if(s!==r.s){if(s===1)sfx.horn();if(s===2){sfx.honk();sfx.rush()}r.s=s}}
 beat-=dt;if(beat<=0){beat=.21-.06*score/GOAL;const n=melody[step%16];if(n)tone(n,.17,'triangle',.025);
  if(step%4===0)tone([131,175,196,131][(step>>2)%4],.22,'sine',.05);step++}
}

/* ---------- luật chơi và vòng lặp ---------- */
function end(s,why,how){queued=null;state=s;cause=why;kind=how||'';dead=0;endAt=performance.now();s==='win'?sfx.win():how==='moto'?sfx.crash():sfx.fall()}
let queued=null;
function startGame(){reset();state='play'}
function goMenu(){reset();state='start'}
function pauseGame(){if(state==='play'){state='paused';queued=null}}
function resumeGame(){if(state==='paused')state='play'}
function move(dc,dr){
 if(state!=='play')return;
 if(p.t<1){queued=[dc,dr];return}
 if(rows[p.r].k==='pit'&&!dr)return;
 const c=Math.max(0,Math.min(4,Math.round(p.x-colX(0))))+dc,r=p.r+dr;
 if(c<0||c>4||r<Math.max(0,maxRow-3)||r>edge+10)return;
 if(rows[r].pots?.includes(c))return;
 face=dr>0?0:dr<0?PI:dc<0?PI/2:-PI/2;
 Object.assign(p,{fx:p.x,r0:p.r,c,r,t:0,off:null});sfx.hop();maxRow=Math.max(maxRow,r);grow(maxRow+16);
}
function update(dt){
 if(state==='play'||state==='start'){now+=dt;pt+=dt*(1+score/GOAL*.7)}
 /* mép sập đuổi theo, càng gần 50 điểm càng nhanh; tốc độ đổi êm, không giật khi ăn xu */
 if(state==='play'){edgeV+=(EDGE_START+(EDGE_END-EDGE_START)*Math.pow(score/GOAL,1.3)-edgeV)*Math.min(1,dt*.9);edge+=dt*edgeV;audio(dt)}
 let vr=p.r,hop=0;
 if(state==='play'){
  if(p.t<1){p.t=Math.min(1,p.t+dt/.13);p.x=p.fx+(colX(p.c)-p.fx)*p.t}
 }
 if(p.t<1){vr=p.r0+(p.r-p.r0)*p.t;hop=Math.sin(PI*p.t)*.3}
 if(state==='play'){
  if(p.r<=edge)end('over','Đường sập mất rồi','sink');
  const here=Math.round(vr),r=rows[here];
  if(state!=='play'){}
  else if(r.k==='moto'&&bikesX(r).some(x=>Math.abs(x-p.x)<40/56))end('over','Bạn đụng xe máy','moto');
  else if(p.t>=1){
   if(r.k==='pit'){
    if(p.off==null){const d=p.x-plankX(r);if(Math.abs(d)<54/56)p.off=Math.max(-.5,Math.min(.5,d));else end('over','Bạn rơi xuống hố','pit')}
    if(p.off!=null)p.x=plankX(r)+p.off;
   }
   else if(r.coin===p.c){r.coin=-1;score+=2;sfx.coin();if(score>=GOAL)end('win','Bạn thắng rồi!')}
  }
 }
 if(queued&&p.t>=1&&state==='play'){const q=queued;queued=null;move(...q)}
 return [vr,hop];
}
function frame(dt){
 const [vr,hop]=update(dt);
 updateCamera(vr,dt);updateRows();updateJam();updateHero(vr,hop,dt);updateEdge();
 renderer.render(scene,camera);hud();
}
let last=0;
/* đo thời gian mỗi khung; máy đuối thì hạ độ phân giải từng nấc, nấc cuối tắt đổ bóng */
const TIERS=[1.5,1.2,1,.8];let tier=0,times=[],ready=false;
function loop(ms){
 const gap=ms-last,dt=Math.max(0,Math.min(.05,gap/1000));last=ms;
 if(state!=='paused'&&gap>0&&gap<250&&!document.hidden){times.push(gap);
  if(times.length===60){times.sort((a,b)=>a-b);if(times[30]>20&&tier<TIERS.length-1){tier++;if(tier===TIERS.length-1)sun.castShadow=false;resize()}times=[]}}
 if(state!=='paused')frame(dt);requestAnimationFrame(loop)}
/* máy hẹp thì mở góc nhìn để đủ 5 làn, máy rộng thì thu lại */
function resize(){const b=stage.getBoundingClientRect(),w=b.width||420,ht=b.height||760;
 renderer.setPixelRatio(Math.min(TIERS[tier],devicePixelRatio||1));renderer.setSize(w,ht,false);
 camera.aspect=w/ht;camera.fov=Math.max(52,Math.min(76,2*Math.atan(.3455/camera.aspect)*180/PI));camera.updateProjectionMatrix();
 if(state==='paused')renderer.render(scene,camera)}
addEventListener('resize',resize);new ResizeObserver(()=>ready&&resize()).observe(stage);
/* dựng mọi khuôn và nạp lên chip đồ hoạ trước khi chơi, để trong trận không còn khựng */
function prewarm(){
 const all=new T3.Group();
 for(let v=0;v<8;v++)all.add(rightSide(v),leftHouse(v,1),leftHouse(v,2));
 all.add(rightSide(-1),plankProto(),crossWires(0),dropShadow(),bunting(),powerPole(),planter());
 walks.forEach((w,v)=>all.add(ground(v)));
 for(let n=0;n<ALLEYS;n++)all.add(alley(n));
 for(let n=0;n<PITS;n++)all.add(pitHole(n));
 for(let n=0;n<12;n++)all.add(rushBike(n));
 for(let n=0;n<8;n++)all.add(parkedBike(n>>2,n%4));
 for(let n=0;n<4;n++)all.add(sidewalkLife(n));
 for(let n=0;n<3;n++)all.add(tree(n,1),tree(n,-1));
 for(let n=0;n<6;n++)all.add(wires(n));
 for(let n=0;n<JAMS;n++)all.add(jamProto(n).clone());
 all.add(new T3.Mesh(coinGeo,[coinRim,coinFace,coinFace]),glowSprite(warnDraw,.6,.6),glowSprite(beepDraw,.9,.9),new T3.Sprite(puffMats[0]));
 lay(all,flashMat,1,1,0,0);
 all.traverse(o=>o.frustumCulled=false);scene.add(all);
 camera.position.set(0,6,7);camera.lookAt(0,0,-4);renderer.render(scene,camera);
 scene.remove(all);all.traverse(o=>o.frustumCulled=true);
}
let sx,sy;
const swipe=e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return false;
 sx=undefined;if(Math.abs(dx)>Math.abs(dy))move(Math.sign(dx),0);else move(0,dy<0?1:-1);return true};
glc.onpointerdown=e=>{if(state!=='play')return;unlock();sx=e.clientX;sy=e.clientY;glc.setPointerCapture?.(e.pointerId)};
/* vuốt đủ xa là đi ngay, không đợi nhấc tay */
glc.onpointermove=e=>{if(sx!==undefined)swipe(e)};
glc.onpointercancel=()=>{sx=undefined};
glc.onpointerup=e=>{if(sx===undefined||swipe(e))return;sx=undefined;move(0,1)};
/* chờ phông chữ (tối đa 1,5 giây) để biển hiệu vẽ đúng */
Promise.race([document.fonts.load('800 32px "Baloo 2"','Phở Cà Chả Chè Ngõ Đỗ Hoá').catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).then(()=>new Promise(r=>setTimeout(r,30))).then(()=>{
 paintAtlas();prewarm();snapshots();reset();resize();ready=true;ui.ready();requestAnimationFrame(loop)});
