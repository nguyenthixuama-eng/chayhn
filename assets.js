/* Vật liệu, công cụ dựng khối và hoạ tiết. 1 đơn vị = 1 ô (56px của bản 2D). */
const T3=THREE, PI=Math.PI;
const h=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
const mod=(a,n)=>((a%n)+n)%n;
const FONT='"Baloo 2",system-ui';
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function canvas(w,ht,draw){const c=document.createElement('canvas');c.width=w;c.height=ht;if(draw)draw(c.getContext('2d'),w,ht);return c}
function tex(c,srgb=true){const t=new T3.CanvasTexture(c);if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t}

/* một vật liệu cho mọi khối tô màu; độ nhám và độ kim loại đi theo từng đỉnh */
const solidMat=new T3.MeshStandardMaterial({vertexColors:true});
function perVertexPBR(m){
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 rm;varying vec2 vRM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;');
  s.fragmentShader='varying vec2 vRM;\n'+s.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;');
 };return m;
}
perVertexPBR(solidMat);
/* phố xá dùng vật liệu nhẹ hơn nhiều cho chip đồ hoạ điện thoại */
const envMat=new T3.MeshLambertMaterial({vertexColors:true});
/* bề mặt: [độ nhám, độ kim loại] */
const MATTE=[.92,0],SATIN=[.6,0],PAINT=[.28,.35],CHROME=[.22,.9],GLASS=[.08,.6],RUBBER=[.85,0];
const m4=(pos,rot,scale)=>new T3.Matrix4().compose(new T3.Vector3(...pos),new T3.Quaternion().setFromEuler(new T3.Euler(...rot)),new T3.Vector3(...scale));
function part(geo,color,pos=[0,0,0],rot=[0,0,0],scale=[1,1,1],surf=SATIN){
 const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m4(pos,rot,scale));geo.dispose();return [g,new T3.Color(color),surf];
}
function rboxGeo(w,ht,d,r,seg=3){
 r=Math.min(r,w/2,ht/2,d/2)*.999;
 const g=new T3.BoxGeometry(w,ht,d,seg,seg,seg),P=g.attributes.position,N=g.attributes.normal,v=new T3.Vector3(),c=new T3.Vector3(),half=[w/2,ht/2,d/2];
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);
  /* dồn các hàng đỉnh giữa ra sát mép để bo góc gọn */
  const a=v.toArray().map((x,k)=>Math.abs(x)<half[k]-1e-6?Math.sign(x)*(half[k]-r):x);v.fromArray(a);
  c.set(...a.map((x,k)=>Math.max(-(half[k]-r),Math.min(half[k]-r,x))));
  v.sub(c).normalize();N.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(c);P.setXYZ(i,v.x,v.y,v.z)}
 return g;
}
const B=(w,ht,d,c,p,r,s)=>part(new T3.BoxGeometry(w,ht,d),c,p,r,undefined,s);
const RB=(w,ht,d,rad,c,p,r,s)=>part(rboxGeo(w,ht,d,rad),c,p,r,undefined,s);
const CY=(rt,rb,ht,c,p,r,s,seg=12)=>part(new T3.CylinderGeometry(rt,rb,ht,seg),c,p,r,undefined,s);
const SP=(r,c,p,sc,s,seg=12,rot)=>part(new T3.SphereGeometry(r,seg,Math.max(6,seg*.7|0)),c,p,rot,sc,s);
const TO=(R,t,c,p,r,s,arc=PI*2,seg=24,sides=8)=>part(new T3.TorusGeometry(R,t,sides,seg,arc),c,p,r,undefined,s);
function rod(a,b,r,c,s,r2=r,seg=8){
 const A=new T3.Vector3(...a),d=new T3.Vector3(...b).sub(A),len=d.length();
 const e=new T3.Euler().setFromQuaternion(new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.clone().normalize()));
 return part(new T3.CylinderGeometry(r2,r,len,seg),c,A.addScaledVector(d,.5).toArray(),[e.x,e.y,e.z],undefined,s);
}
/* đùn một mặt cắt nhìn ngang (xy) thành khối có mép bo; bề dày theo trục z */
function ext(draw,depth,bevel,color,surf,z=0,curve=8){
 const sh=new T3.Shape();draw(sh);
 const g=new T3.ExtrudeGeometry(sh,{depth:Math.max(.001,depth-bevel*2),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:1,curveSegments:curve});
 g.translate(0,0,z-(depth-bevel*2)/2);return smooth(part(g,color,undefined,undefined,undefined,surf));
}
/* làm mượt pháp tuyến giữa các mặt lệch nhau ít */
function smooth(p){
 const g=p[0];g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,map=new Map(),n=new T3.Vector3(),m=new T3.Vector3(),out=new Float32Array(N.array.length);
 const key=i=>(P.getX(i)*400|0)+','+(P.getY(i)*400|0)+','+(P.getZ(i)*400|0);
 for(let i=0;i<P.count;i++){const k=key(i);(map.get(k)||map.set(k,[]).get(k)).push(i)}
 for(let i=0;i<P.count;i++){n.fromBufferAttribute(N,i);const sum=new T3.Vector3();for(const j of map.get(key(i))){m.fromBufferAttribute(N,j);if(m.dot(n)>.55)sum.add(m)}sum.normalize().toArray(out,i*3)}
 N.array.set(out);return p;
}
function merge(parts){
 const pos=[],nor=[],col=[],rm=[];
 for(const [g,c,s] of parts){const P=g.attributes.position.array,N=g.attributes.normal.array;
  for(let i=0;i<P.length;i+=3){pos.push(P[i],P[i+1],P[i+2]);nor.push(N[i],N[i+1],N[i+2]);col.push(c.r,c.g,c.b);rm.push(s[0],s[1])}g.dispose()}
 const out=new T3.BufferGeometry();
 [['position',pos,3],['normal',nor,3],['color',col,3],['rm',rm,2]].forEach(([n,a,k])=>out.setAttribute(n,new T3.Float32BufferAttribute(a,k)));
 return out;
}
function solid(parts,cast=true){const m=new T3.Mesh(merge(parts),solidMat);m.castShadow=cast;m.receiveShadow=true;return m}
/* gộp cả một cụm vật thành một lưới cho mỗi vật liệu: càng ít lần vẽ càng mượt */
function bakeGroup(root,pbr=false){
 root.updateMatrixWorld(true);const buckets=new Map();
 root.traverse(o=>{if(!o.isMesh)return;const keep=pbr||o.userData.pbr,m=o.material===solidMat&&!keep?envMat:o.material,key=m.uuid+o.castShadow;
  let b=buckets.get(key);if(!b)buckets.set(key,b={m,cast:o.castShadow,depth:o.customDepthMaterial,geos:[]});
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);b.geos.push(g)});
 const out=new T3.Group();
 for(const b of buckets.values()){
  const names=['position','normal','uv','color','rm'].filter(n=>b.geos[0].attributes[n]&&!(n==='rm'&&b.m!==solidMat)),g=new T3.BufferGeometry();
  for(const n of names){const size=b.geos[0].attributes[n].itemSize,data=new Float32Array(b.geos.reduce((t,x)=>t+x.attributes[n].array.length,0));let at=0;
   for(const x of b.geos){data.set(x.attributes[n].array,at);at+=x.attributes[n].array.length}g.setAttribute(n,new T3.BufferAttribute(data,size))}
  b.geos.forEach(x=>x.dispose());g.computeBoundingSphere();
  const mesh=new T3.Mesh(g,b.m);mesh.castShadow=b.cast;mesh.receiveShadow=true;if(b.depth)mesh.customDepthMaterial=b.depth;if(b.m===solidMat)mesh.userData.pbr=true;out.add(mesh)}
 return out;
}
const protos={};
const make=(key,fn,pbr)=>(protos[key]||(protos[key]=bakeGroup(fn(),pbr))).clone();

/* ---------- tấm ảnh ghép: biển hiệu, cửa, tường, cờ dùng chung một hoạ tiết ---------- */
const WALLS=['#e9e1cd','#e8c15a','#f3efe6','#9fc3b4','#d9a18c','#c9cfd4'];
const SHOPS=[['PHỞ BÒ GIA TRUYỀN','#b5251c','#fff1b8'],['CÀ PHÊ TRỨNG','#4a2c20','#f6e3c0'],['BÁNH CUỐN NÓNG','#e8a21c','#7a1a10'],['BÚN CHẢ HÀ NỘI','#1d5c3c','#ffffff'],
 ['TẠP HOÁ CÔ LAN','#1c4f9c','#ffffff'],['CHÈ • TRÀ ĐÁ','#c73568','#fff6d6'],['SỬA XE MÁY','#f4d32a','#173a7a'],['MAY ĐO ÁO DÀI','#5b2a78','#ffe9a8']];
const atlasCanvas=canvas(2048,2048),atlasCtx=atlasCanvas.getContext('2d'),cells={};
function cell(name,x,y,w,ht,draw){cells[name]=[x,y,w,ht];atlasCtx.save();atlasCtx.translate(x,y);atlasCtx.beginPath();atlasCtx.rect(0,0,w,ht);atlasCtx.clip();draw(atlasCtx,w,ht);atlasCtx.restore()}
function paintAtlas(){
 const R=seeded(77),rnd=(a,b)=>a+R()*(b-a);
 const box=(q,x,y,w,ht,c)=>{q.fillStyle=c;q.fillRect(x,y,w,ht)};
 const grime=(q,w,ht,n)=>{for(let i=0;i<n;i++){box(q,R()*w,R()*ht,rnd(1,4),rnd(4,46),`rgba(70,55,35,${rnd(.02,.09)})`)}
  const g=q.createLinearGradient(0,ht*.82,0,ht);g.addColorStop(0,'rgba(50,40,25,0)');g.addColorStop(1,'rgba(50,40,25,.3)');box(q,0,ht*.82,w,ht*.18,g)};
 SHOPS.forEach(([t,bg,fg],i)=>cell('sign'+i,(i%4)*512,Math.floor(i/4)*128,512,128,(q,w,ht)=>{box(q,0,0,w,ht,bg);q.strokeStyle=fg;q.lineWidth=5;q.strokeRect(8,8,w-16,ht-16);
  q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';let s=64;do q.font=`800 ${s--}px ${FONT}`;while(q.measureText(t).width>w-50);q.fillText(t,w/2,ht/2-6);
  q.font=`800 20px ${FONT}`;q.fillText('số '+(7+i*13)+' phố cổ  •  0'+(912+i*7)+' 345 '+(100+i*37),w/2,ht-24);grime(q,w,ht,30)}));
 /* mặt tiền tầng trệt: quán ăn, tạp hoá, cửa cuốn, quán cà phê kính */
 cell('shop0',0,256,512,384,(q,w,ht)=>{const g=q.createLinearGradient(0,0,0,ht);g.addColorStop(0,'#20150f');g.addColorStop(1,'#6a5240');box(q,0,0,w,ht,g);
  for(let x=20;x<w;x+=150){box(q,x,40,110,8,'#d9d2c3');q.fillStyle='rgba(255,230,170,.85)';q.beginPath();q.arc(x+55,62,12,0,7);q.fill()}
  box(q,30,210,190,110,'#b9bfc4');box(q,30,200,190,14,'#e8ecef');box(q,40,226,170,70,'#8d949a');for(let k=0;k<3;k++){box(q,50+k*55,160,44,40,'#c9ced2');box(q,48+k*55,156,48,7,'#9aa0a6')}
  for(const x of [270,390]){box(q,x,268,100,10,'#a4713f');box(q,x+8,278,7,70,'#6b4a2a');box(q,x+85,278,7,70,'#6b4a2a');box(q,x+20,246,24,22,'#f1ede2');box(q,x+60,240,10,28,'#c0392b')}
  box(q,250,96,230,90,'#f3ead2');q.fillStyle='#8a1f14';q.font=`800 26px ${FONT}`;q.textAlign='center';['PHỞ TÁI  40k','PHỞ GÀ  35k','QUẨY  5k'].forEach((t,i)=>q.fillText(t,365,124+i*27));box(q,0,348,w,36,'#8d3b2c');for(let x=0;x<w;x+=42)box(q,x,348,2,36,'#5c241a')});
 cell('shop1',512,256,512,384,(q,w,ht)=>{box(q,0,0,w,ht,'#2a1e16');const cols=['#d63b30','#f2c230','#2e8b57','#2a6fc9','#e8e4da','#e67e22'];
  for(let s=0;s<5;s++){const y=44+s*62;box(q,0,y+44,w,8,'#8a6a48');for(let x=8;x<w-10;){const bw=rnd(14,34),bh=rnd(20,42);box(q,x,y+44-bh,bw,bh,cols[R()*6|0]);box(q,x+3,y+44-bh*.65,bw-6,bh*.25,'rgba(255,255,255,.55)');x+=bw+rnd(1,6)}}
  box(q,0,352,w,32,'#9a9387')});
 cell('shop2',1024,256,512,384,(q,w,ht)=>{box(q,0,0,w,ht,'#b9bdc0');for(let y=0;y<ht;y+=17){box(q,0,y,w,3,'#878c91');box(q,0,y+3,w,5,'#d4d7d9')}box(q,0,0,w,34,'#6e7378');box(q,w/2-30,ht-52,60,12,'#555a5f');grime(q,w,ht,90);
  q.fillStyle='rgba(180,40,30,.8)';q.font=`800 30px ${FONT}`;q.textAlign='center';q.fillText('KHÔNG ĐỖ XE TRƯỚC CỬA',w/2,170)});
 cell('shop3',1536,256,512,384,(q,w,ht)=>{box(q,0,0,w,ht,'#7a4a22');for(const [x,bw] of [[18,300],[336,158]]){const g=q.createLinearGradient(x,0,x+bw,ht);g.addColorStop(0,'#9fc4c9');g.addColorStop(.45,'#3c565c');g.addColorStop(1,'#1d2a2e');box(q,x,18,bw,ht-36,g);
   q.fillStyle='rgba(255,255,255,.18)';q.beginPath();q.moveTo(x+bw*.2,18);q.lineTo(x+bw*.45,18);q.lineTo(x+bw*.1,ht-18);q.lineTo(x,ht-18);q.fill()}
  box(q,160,18,10,ht-36,'#7a4a22');for(const x of [70,210]){q.fillStyle='rgba(255,205,120,.85)';q.beginPath();q.arc(x,90,16,0,7);q.fill();box(q,x-1,18,3,60,'#222')}box(q,350,200,8,60,'#d9b36a')});
 /* tường trát vữa loang lổ theo từng màu, và cửa sổ tầng trên */
 WALLS.forEach((c,i)=>cell('wall'+i,i*256,640,256,512,(q,w,ht)=>{box(q,0,0,w,ht,c);for(let k=0;k<700;k++)box(q,R()*w,R()*ht,rnd(1,4),rnd(1,4),`rgba(${R()<.5?'0,0,0':'255,255,255'},.07)`);
  for(let k=0;k<9;k++){const x=R()*w,y=R()*ht,r=rnd(20,70),g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(80,65,40,.14)');g.addColorStop(1,'rgba(80,65,40,0)');box(q,x-r,y-r,r*2,r*2,g)}grime(q,w,ht,110)}));
 const win=(name,x,paint)=>cell(name,x,1152,256,320,paint);
 win('win0',0,(q,w,ht)=>{box(q,0,0,w,ht,'#e9e4d6');box(q,14,14,228,292,'#2c5a48');for(const x of [22,132]){box(q,x,22,102,276,'#3d7a61');for(let y=34;y<290;y+=17){box(q,x+8,y,86,6,'#25503f')}}box(q,124,14,8,292,'#1c3b2f');grime(q,w,ht,30)});
 win('win1',256,(q,w,ht)=>{box(q,0,0,w,ht,'#6d5138');box(q,14,14,228,292,'#2b3a42');const g=q.createLinearGradient(0,0,w,ht);g.addColorStop(0,'rgba(180,210,220,.55)');g.addColorStop(.5,'rgba(180,210,220,.05)');box(q,14,14,228,292,g);box(q,122,14,12,292,'#6d5138');box(q,14,96,228,9,'#6d5138');box(q,30,110,80,190,'rgba(222,190,150,.55)')});
 win('win2',512,(q,w,ht)=>{box(q,0,0,w,ht,'#dcd6c8');box(q,16,16,224,288,'#1d2429');q.strokeStyle='#8f9499';q.lineWidth=6;for(let x=30;x<240;x+=32){q.beginPath();q.moveTo(x,16);q.lineTo(x,304);q.stroke()}for(let y=70;y<304;y+=78){q.beginPath();q.moveTo(16,y);q.lineTo(240,y);q.stroke();for(let x=46;x<240;x+=64){q.beginPath();q.arc(x,y-39,14,0,7);q.stroke()}}});
 win('win3',768,(q,w,ht)=>{box(q,0,0,w,ht,'#35505f');for(let y=0;y<ht;y+=24)box(q,0,y,w,3,'#22343f');box(q,26,40,204,240,'#141c22');box(q,34,48,188,224,'#4e6d7c');box(q,124,48,8,224,'#22343f')});
 cell('flag',1024,1152,128,128,(q,w,ht)=>{box(q,0,0,w,ht,'#d8201c');q.fillStyle='#ffe21f';q.beginPath();for(let i=0;i<10;i++){const r=i%2?16:42,a=-PI/2+i*PI/5;q.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r)}q.fill()});
 cell('lane',1152,1152,128,128,(q,w,ht)=>{box(q,0,0,w,ht,'#1556b8');box(q,0,0,w,8,'#dfe6ee');box(q,0,120,w,8,'#dfe6ee');box(q,16,52,66,24,'#fff');q.fillStyle='#fff';q.beginPath();q.moveTo(70,28);q.lineTo(116,64);q.lineTo(70,100);q.fill()});
 cell('plate',1280,1152,128,96,(q,w,ht)=>{box(q,0,0,w,ht,'#f4f4f0');q.fillStyle='#15171a';q.textAlign='center';q.font=`800 40px ${FONT}`;q.fillText('29-X1',64,42);q.fillText('568.24',64,84)});
 for(let k=0;k<24;k++)cell('ngo'+k,(k%8)*256,1536+Math.floor(k/8)*128,256,128,(q,w,ht)=>{box(q,0,0,w,ht,'#1a4a9e');q.strokeStyle='#fff';q.lineWidth=6;q.strokeRect(8,8,w-16,ht-16);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font=`800 58px ${FONT}`;q.fillText('NGÕ '+(3+k*2),w/2,ht/2+4)});
 atlas.needsUpdate=true;
}
const atlas=tex(atlasCanvas);
const atlasMat=new T3.MeshLambertMaterial({map:atlas,side:T3.DoubleSide});
/* một tấm phẳng lấy một ô ảnh */
function quad(name,w,ht,pos,rot=[0,0,0]){
 const [x,y,cw,ch]=cells[name],g=new T3.PlaneGeometry(w,ht),U=g.attributes.uv;
 for(let i=0;i<U.count;i++)U.setXY(i,(x+2+U.getX(i)*(cw-4))/2048,1-(y+2+(1-U.getY(i))*(ch-4))/2048);
 const n=g.toNonIndexed();n.applyMatrix4(m4(pos,rot,[1,1,1]));g.dispose();return n;
}
function textured(quads){
 const pos=[],nor=[],uv=[];for(const g of quads){pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);g.dispose()}
 const out=new T3.BufferGeometry();[['position',pos,3],['normal',nor,3],['uv',uv,2]].forEach(([n,a,k])=>out.setAttribute(n,new T3.Float32BufferAttribute(a,k)));
 const m=new T3.Mesh(out,atlasMat);m.receiveShadow=true;return m;
}

/* ---------- vỉa hè đá xám: tấm vuông, nứt toác, lún lệch như ảnh chụp ---------- */
const TW=1024,TH=192,PPU=TW/5.4;
function paintWalk(v){
 const R=seeded(9973*(v+1)),rand=(a,b)=>a+R()*(b-a),spots=[];
 const col=canvas(TW,TH),hgt=canvas(TW,TH),q=col.getContext('2d'),u=hgt.getContext('2d');
 const path=(c,p,close=true)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()};
 const fill=(c,p,s)=>{path(c,p);c.fillStyle=s;c.fill()};
 const speck=(n,x,y,w,ht,colors,r0,r1)=>{for(let i=0;i<n;i++){q.fillStyle=colors[R()*colors.length|0];q.beginPath();q.ellipse(x+R()*w,y+R()*ht,rand(r0,r1),rand(r0,r1)*.7,R()*3,0,7);q.fill()}};
 const blot=(x,y,r,rgb,a)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)};
 /* đường gãy tự nhiên: chia đôi đoạn thẳng nhiều lần, mỗi lần đẩy lệch ngẫu nhiên */
 const fracture=(a,b,rough=.24)=>{let p=[a,b];for(let k=0;k<5;k++){const o=[p[0]];for(let i=1;i<p.length;i++){const [x0,y0]=p[i-1],[x1,y1]=p[i],t=rand(.35,.65),d=rand(-1,1)*rough;o.push([x0+(x1-x0)*t-(y1-y0)*d,y0+(y1-y0)*t+(x1-x0)*d],p[i])}p=o;rough*=.82}return p};
 const gapLine=(p,w)=>{for(let i=1;i<p.length;i++){const lw=w*rand(.5,1.5),seg=(c,s,width,dx=0,dy=0)=>{c.strokeStyle=s;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(p[i-1][0]+dx,p[i-1][1]+dy);c.lineTo(p[i][0]+dx,p[i][1]+dy);c.stroke()};
   seg(q,'rgba(245,245,240,.5)',lw*.7,1.1,1.4);seg(q,'rgba(28,27,26,.92)',lw);seg(u,'#1c1c1c',lw*1.3)}};
 q.fillStyle='#4d4c48';q.fillRect(0,0,TW,TH);u.fillStyle='#3c3c3c';u.fillRect(0,0,TW,TH);
 speck(900,0,0,TW,TH,['#3a3833','#6b675e','#46512f'],.5,1.6);
 const S=TH/2,TONES=['#a3a6a6','#999d9e','#adafad','#939799','#a8a7a2','#9da09f'];
 for(let j=0;j<2;j++)for(let c=-1;c<=TW/S;c++){
  const x=c*S+(j&&v%3===0?S/2:0),y=j*S,J=()=>rand(-.8,.8),g=1.4;
  const P=[[x+g+J(),y+g+J()],[x+S-g+J(),y+g+J()],[x+S-g+J(),y+S-g+J()],[x+g+J(),y+S-g+J()]];
  /* dải đá sẫm chạy ngang như vỉa hè Hà Nội */
  const dark=v%7===3&&j===1,base=dark?(R()<.5?'#5f666c':'#686e73'):TONES[R()*TONES.length|0];
  fill(q,P,base);const lift=158+R()*30|0;fill(u,P,`rgb(${lift},${lift},${lift})`);
  q.save();path(q,P);q.clip();
  speck(330,x,y,S,S,['rgba(45,48,50,.5)','rgba(235,238,236,.45)','rgba(130,112,100,.3)','rgba(90,94,98,.45)'],.4,1.4);
  for(let n=0;n<3;n++)blot(x+R()*S,y+R()*S,rand(16,55),R()<.55?'40,38,34':'230,232,228',rand(.07,.2));
  q.lineWidth=2;q.strokeStyle='rgba(255,255,255,.34)';path(q,[P[3],P[0],P[1]],false);q.stroke();q.strokeStyle='rgba(20,20,20,.3)';path(q,[P[1],P[2],P[3]],false);q.stroke();
  const dmg=R(),edge=(e,t)=>[[x+S*t,y],[x+S,y+S*t],[x+S*t,y+S],[x,y+S*t]][e];
  if(dmg<.2){
   const e=R()*4|0,f=(e+1+(R()*3|0))%4,a=edge(e,rand(.2,.8)),b=edge(f,rand(.2,.8)),main=fracture(a,b);
   /* mảng một bên vết nứt bị lún nên sẫm hơn và thấp hơn */
   const corners=[[x+S,y],[x+S,y+S],[x,y+S],[x,y]],side=[...main];for(let k=f;k!==e;k=(k+1)%4)side.push(corners[k]);
   const sunk=R()<.5;fill(q,side,sunk?'rgba(30,30,32,.17)':'rgba(255,255,250,.1)');u.save();path(u,P);u.clip();const l=sunk?112:196;fill(u,side,`rgb(${l},${l},${l})`);u.restore();
   gapLine(main,rand(1.8,dmg<.07?5:3));
   if(dmg<.11){for(let n=0;n<1+(R()*2|0);n++){const s=main[(main.length*rand(.25,.75))|0];gapLine(fracture(s,edge(R()*4|0,rand(.1,.9)),.28),rand(1.2,2.8))}spots.push(main[main.length>>1])}
   else if(R()<.4){const s=main[(main.length*rand(.3,.7))|0];gapLine(fracture(s,[s[0]+rand(-35,35),s[1]+rand(-35,35)],.3),1.1)}
  }else if(dmg<.27){gapLine(fracture(edge(R()*4|0,rand(.2,.8)),[x+S*rand(.25,.75),y+S*rand(.25,.75)],.3),rand(.8,1.4))}
  q.restore();
  if(dmg>=.27&&dmg<.33){ /* vỡ góc, lộ nền cát */
   const k=R()*4|0,[px,py]=P[k],sx=k===0||k===3?1:-1,sy=k<2?1:-1,a=rand(18,46),b=rand(16,40);
   const line=fracture([px+sx*a,py-sy*2],[px-sx*2,py+sy*b],.3),chip=[...line,[px-sx*3,py-sy*3]];
   fill(q,chip,'#6f6353');fill(u,chip,'#404040');q.save();path(q,chip);q.clip();speck(90,px-48,py-48,96,96,['#988a76','#48402f','#aba08e'],.6,2.6);q.restore();gapLine(line,1.8);spots.push([px+sx*12,py+sy*12]);
  }
 }
 for(let n=0;n<6;n++)blot(R()*TW,R()*TH,rand(30,100),'35,30,24',rand(.08,.2));
 speck(11,0,0,TW,TH,['rgba(40,38,36,.55)','rgba(215,212,205,.6)'],1.8,4);
 for(let n=0;n<6;n++){const x=R()*TW,y=R()<.5?S:1;speck(55,x,y-3,rand(20,80),6,['rgba(82,104,44,.7)','rgba(110,130,56,.5)'],.7,2.4)}
 if(v%3===1)for(let n=0;n<3;n++){q.save();q.translate(rand(60,740),rand(30,160));q.rotate(R()*7);q.fillStyle=['#b88a2a','#8c6a28','#a8552a'][n];q.beginPath();q.ellipse(0,0,rand(7,12),rand(3,6),0,0,7);q.fill();q.restore()}
 /* gạch dẫn hướng màu vàng xỉn, đã mòn */
 const tx=4.19*PPU,tw=.25*PPU;q.fillStyle='#b9a35c';q.fillRect(tx,0,tw,TH);u.fillStyle='#a0a0a0';u.fillRect(tx,0,tw,TH);
 for(let k=0;k<4;k++){const x=tx+6+k*(tw-8)/4;q.fillStyle='#7d6d36';q.fillRect(x+2,5,5,TH-10);q.fillStyle='#d2bd76';q.fillRect(x,4,5,TH-12);u.fillStyle='#f4f4f4';u.fillRect(x,4,5,TH-10)}
 speck(600,tx,0,tw,TH,['rgba(70,68,58,.55)','rgba(160,162,156,.6)'],.6,2.4);q.fillStyle='rgba(40,38,34,.6)';q.fillRect(tx,S-1.5,tw,3);q.fillRect(tx,0,tw,2);
 const sh=q.createLinearGradient(0,0,150,0);sh.addColorStop(0,'rgba(30,26,30,.35)');sh.addColorStop(1,'rgba(30,26,30,0)');q.fillStyle=sh;q.fillRect(0,0,150,TH);
 return {map:tex(col),bump:tex(hgt,false),spots:spots.filter(([x,y])=>x>8&&x<TW-8&&y>8&&y<TH-8&&Math.abs(x-tx-tw/2)>40).map(([x,y])=>[x/PPU-2.7,y/PPU-.5])};
}
const walks=Array.from({length:14},(_,v)=>paintWalk(v));
function noiseTex(w,ht,base,colors,n,seed,extra){const R=seeded(seed);return tex(canvas(w,ht,q=>{q.fillStyle=base;q.fillRect(0,0,w,ht);for(let i=0;i<n;i++){q.fillStyle=colors[R()*colors.length|0];q.fillRect(R()*w,R()*ht,1+R()*2,1+R()*2)}extra?.(q,R,w,ht)}))}
const roadTex=noiseTex(512,128,'#55575b',['rgba(0,0,0,.3)','rgba(255,255,255,.16)','rgba(120,105,90,.3)'],5200,5,(q,R,w,ht)=>{
 q.fillStyle='rgba(20,20,22,.22)';q.fillRect(300,18,120,70);q.strokeStyle='rgba(15,15,16,.6)';q.lineWidth=1.6;q.beginPath();q.moveTo(20,40);for(let x=20;x<220;x+=14)q.lineTo(x,40+R()*22);q.stroke();q.fillStyle='rgba(235,235,225,.55)';q.fillRect(236,18,7,74)});
const soilTex=tex(canvas(256,128,(q,w,ht)=>{const l=q.createLinearGradient(0,0,0,ht);l.addColorStop(0,'#77614c');l.addColorStop(.18,'#8a5f42');l.addColorStop(.55,'#4a2c1a');l.addColorStop(1,'#130a05');q.fillStyle=l;q.fillRect(0,0,w,ht);
 for(let i=0;i<190;i++){q.fillStyle=['#a07a5e','#35200f','#8d8780'][i%3];q.beginPath();q.ellipse(h(i,2)*w,h(2,i)*ht*.85,1+h(i,i)*5,1+h(i,3)*3,h(3,i)*3,0,7);q.fill()}}));
const plankTex=tex(canvas(256,128,(q,w)=>{for(let k=0;k<3;k++){q.fillStyle=['#a9855c','#96744e','#a07d55'][k];q.fillRect(0,k*43,w,41);q.fillStyle='#3d2a18';q.fillRect(0,k*43+41,w,3);
 q.strokeStyle='rgba(75,52,30,.7)';q.lineWidth=1.4;for(let n=0;n<7;n++){q.beginPath();q.moveTo(0,k*43+4+n*5.5);q.bezierCurveTo(80,k*43+h(k,n)*40,170,k*43+h(n,k)*40,w,k*43+4+n*5.5);q.stroke()}
 q.fillStyle='rgba(220,220,215,.18)';q.fillRect(h(k,1)*150,k*43+6,70,14)}}));
const shadowTex=tex(canvas(64,64,q=>{const g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}));
const spriteMats=new Map();
function glowSprite(draw,sx,sy){let m=spriteMats.get(draw);if(!m)spriteMats.set(draw,m=new T3.SpriteMaterial({map:tex(canvas(128,128,draw)),depthTest:false,transparent:true,fog:false,toneMapped:false}));const s=new T3.Sprite(m);s.scale.set(sx,sy,1);s.renderOrder=5;return s}
const warnDraw=q=>{q.fillStyle='#1d332b';q.beginPath();q.moveTo(64,6);q.lineTo(124,116);q.lineTo(4,116);q.fill();q.fillStyle='#ffd23f';q.beginPath();q.moveTo(64,22);q.lineTo(112,108);q.lineTo(16,108);q.fill();
 q.fillStyle='#d62839';q.font='800 70px '+FONT;q.textAlign='center';q.fillText('!',64,100)};
const beepDraw=q=>{q.font='800 52px '+FONT;q.textAlign='center';q.lineWidth=10;q.strokeStyle='#1d332b';q.strokeText('bíp!',64,80);q.fillStyle='#ffd23f';q.fillText('bíp!',64,80)};
