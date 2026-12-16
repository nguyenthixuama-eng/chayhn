/* Nhà ống, ngõ, cây, dây điện, cờ, đồ vỉa hè, bồn hoa. Mặt tiền hướng +x. */
function awningParts(Q,L,w,y,style){
 if(style<2){const c=style?['#8d9298','#80868c']:['#2f6b52','#d9d4c4'];for(let k=0,n=Math.round(w*11);k<n;k++)L.push(B(.46,.018,w/n*.98,c[k%2],[.2,y,-w/2+(k+.5)*w/n],[0,0,-.34],style?CHROME:MATTE))}
 else for(let k=0,n=Math.round(w*8);k<n;k++){const col=k%2?'#eee8da':'#b22d28';L.push(B(.42,.015,w/n,col,[.18,y,-w/2+(k+.5)*w/n],[0,0,-.42],MATTE),B(.012,.09,w/n*.92,col,[.375,y-.125,-w/2+(k+.5)*w/n],undefined,MATTE))}
}
function railing(L,w,y,x){
 L.push(B(.025,.025,w,'#2a2d30',[x,y+.3,0],undefined,CHROME),B(.02,.02,w,'#2a2d30',[x,y+.06,0],undefined,CHROME));
 for(let z=-w/2+.03;z<w/2;z+=.11)L.push(B(.012,.3,.012,'#2a2d30',[x,y+.16,z],undefined,CHROME));
}
function plantPot(L,x,y,z,s=1,v=0){
 L.push(CY(.07*s,.05*s,.1*s,v%2?'#a4532f':'#4b6a7c',[x,y+.05*s,z],undefined,SATIN,9));
 for(let k=0;k<7;k++)L.push(SP(.05*s,['#2c5a2a','#3f7a34','#5a9240'][k%3],[x+(h(k,v)-.5)*.13*s,y+(.13+h(v,k)*.09)*s,z+(h(k+9,v)-.5)*.13*s],[1,.7,1],MATTE,6));
}
/* một căn nhà; w = 1 hoặc 2 ô. Tường bên và ban công là khối thật. */
function houseProto(v,w){
 return make('house'+v+'-'+w,()=>{
  const g=new T3.Group(),L=[],Q=[],R=seeded(100+v*7+w),wall=WALLS[v%6],floors=2+(R()*2|0)+(v%4===3?1:0),gh=1.45,fh=1.02,top=gh+(floors-1)*fh;
  L.push(B(1.8,top,w-.012,wall,[-.93,top/2,0],undefined,MATTE),B(.07,gh,.09,'#cfc8b8',[0,gh/2,w/2-.05],undefined,MATTE),B(.07,gh,.09,'#cfc8b8',[0,gh/2,-w/2+.05],undefined,MATTE));
  /* tầng trệt: hàng quán và biển hiệu lớn */
  const shop=(v+(w>1?0:2))%4,sign=(v*3+w)%8;
  Q.push(quad('shop'+shop,w-.18,1.06,[-.02,.55,0],[0,PI/2,0]),quad('sign'+sign,w-.06,Math.min(.4,(w-.06)/3.2),[.04,1.3,0],[0,PI/2,0]));
  L.push(B(.05,.44,w-.03,'#3a3d40',[.008,1.3,0],undefined,SATIN),B(.24,.07,w-.03,'#8d8a83',[.02,.035,0],undefined,MATTE));
  awningParts(Q,L,w-.14,1.06,(v+w)%3);
  /* biển vẫy vuông góc, quay mặt về phía người chạy */
  Q.push(quad('sign'+((sign+3)%8),.68,.25,[.38,1.78,w/2-.08]));L.push(B(.7,.27,.025,'#222428',[.38,1.78,w/2-.098],undefined,SATIN),B(.1,.02,.02,'#333',[.02,1.86,w/2-.09],undefined,CHROME));
  for(let f=1;f<floors;f++){
   const y=gh+(f-1)*fh;
   Q.push(quad('wall'+v%6,w-.012,fh,[-.025,y+fh/2,0],[0,PI/2,0]));
   const n=w>1?2:1;for(let k=0;k<n;k++){const z=(k-(n-1)/2)*.9,kind=(v+f+k*(v%2))%4;
    Q.push(quad('win'+kind,.5,.66,[-.018,y+.52,z],[0,PI/2,0]));L.push(B(.1,.04,.6,'#d8d2c4',[0,y+.17,z],undefined,MATTE),B(.09,.05,.62,'#d8d2c4',[0,y+.88,z],undefined,MATTE))}
   if((f+v)%2===0){L.push(B(.34,.06,w-.02,'#c4bcab',[.12,y+.02,0],undefined,MATTE));railing(L,w-.06,y+.05,.27);for(let k=0;k<w*2;k++)plantPot(L,.19,y+.05,-w/2+.2+k*.45+R()*.1,.9,v+f+k)}
   else if(R()<.7){const z=(R()-.5)*(w-.6);L.push(RB(.16,.2,.34,.03,'#e4e6e3',[.07,y+.14,z],undefined,SATIN),CY(.07,.07,.012,'#8d9296',[.156,y+.14,z-.06],[0,0,PI/2],CHROME,14),rod([.03,y+.05,z+.19],[.03,y-.3,z+.19],.008,'#ddd9cc',MATTE))}
   L.push(B(.08,.06,w,'#b9b1a0',[0,y,0],undefined,MATTE));
  }
  /* mái: tôn hoặc ngói, bồn nước inox */
  if(v%3===0){for(let k=0;k<10;k++)L.push(B(.22,.04,w+.02,k%2?'#8e3b29':'#9d4632',[.12-k*.19,top+.06+k*.055,0],[0,0,-.29],SATIN))}
  else{L.push(B(.08,.22,w-.01,wall,[-.05,top+.11,0],undefined,MATTE),B(1.82,.05,w,'#8a877f',[-.93,top+.02,0],undefined,MATTE));
   const z=(R()-.5)*(w-.7);L.push(CY(.24,.24,.62,'#cfd4d8',[-.75,top+.46,z],[0,0,PI/2],CHROME,18),SP(.24,'#cfd4d8',[-.44,top+.46,z],[.3,1,1],CHROME,14),B(.05,.2,.4,'#555a5f',[-.9,top+.12,z],undefined,SATIN),B(.05,.2,.4,'#555a5f',[-.55,top+.12,z],undefined,SATIN));
   if(R()<.6)for(let k=0;k<12;k++)L.push(B(.7,.03,w/13,'#6f7f8a',[-1.35,top+.5,-w/2+(k+.5)*w/12],[0,0,.18],CHROME))}
  g.add(solid(L),textured(Q));return g;
 });
}
/* ghế nhựa, bàn, người ngồi trà đá; nép sát tường để không giống vật cản */
function sidewalkLife(v){
 return make('life'+v,()=>{
  const g=new T3.Group(),L=[],stool=(x,z,c,ht=.2)=>{L.push(RB(.17,.035,.17,.014,c,[x,ht,z],undefined,SATIN));for(const dx of [-.06,.06])for(const dz of [-.06,.06])L.push(rod([x+dx*1.25,0,z+dz*1.25],[x+dx,ht,z+dz],.013,c,SATIN))};
  if(v<2){stool(.13,.18,v?'#1d63c4':'#c6322c');stool(.15,-.3,'#e9e7df');stool(.16,-.05,'#1d63c4',.3);L.push(CY(.025,.022,.07,'#d9c27a',[.16,.35,-.05],undefined,GLASS),CY(.035,.035,.12,'#c73c34',[.16,.38,.0],undefined,PAINT))}
  else if(v===2){plantPot(L,.14,0,.25,1.5,1);plantPot(L,.14,0,-.05,1.1,2);L.push(RB(.2,.28,.24,.05,'#1d63c4',[.13,.14,-.34],undefined,SATIN))}
  else{stool(.12,0,'#c6322c')}
  if(v===1||v===3){const pg=posed({skin:SKIN,shirt:v===1?'#d8dce2':'#3f7f8c',pants:'#343a46',shoe:'#33281f',hair:'#17110d',sleeve:1.0},
    {spine:-.14,head:.1,armL:[.45,0,-.1],armR:[.45,0,.1],foreL:.9,foreR:.9,thighL:[1.55,0,-.16],thighR:[1.55,0,.16],shinL:-1.45,shinR:-1.45,footL:-.1,footR:-.1},.31,true);
   pg.applyMatrix4(m4([.14,0,v===1?.18:0],[0,-PI/2,0],[1,1,1]));const m=new T3.Mesh(pg,solidMat);m.castShadow=true;g.add(m)}
  g.add(solid(L));return g;
 });
}
/* ---------- cây: thân xù xì, tán lá từ nhiều tấm ảnh lá ---------- */
const leafTex=tex(canvas(256,256,q=>{const R=seeded(31);
 for(let i=0;i<230;i++){const a=R()*7,r=Math.sqrt(R())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;q.save();q.translate(x,y);q.rotate(R()*7);
  q.fillStyle=['#2f5c22','#3f7a2a','#579334','#77ad42','#456f28'][R()*5|0];q.beginPath();q.ellipse(0,0,10+R()*9,4+R()*4,0,0,7);q.fill();q.fillStyle='rgba(220,240,160,.35)';q.fillRect(-9,-.6,18,1.2);q.restore()}}));
const leafMat=new T3.MeshLambertMaterial({map:leafTex,alphaTest:.45,side:T3.DoubleSide,emissive:'#14250a'});
const barkTex=noiseTex(128,256,'#6e6254',['#4a4036','#8a7d6c','#38302a','#7d8270'],2600,13,(q,R,w,ht)=>{q.strokeStyle='rgba(30,24,18,.6)';for(let i=0;i<50;i++){q.lineWidth=1+R()*2.5;const x=R()*w,y=R()*ht;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+R()*10-5,y+20,x+R()*8-4,y+30+R()*40);q.stroke()}});
const barkMat=new T3.MeshLambertMaterial({map:barkTex});
function leafCloud(centres,size,seed){
 const R=seeded(seed),pos=[],nor=[],uv=[],base=new T3.PlaneGeometry(1,1).toNonIndexed(),v=new T3.Vector3();
 for(const [cx,cy,cz,r,n] of centres)for(let i=0;i<n;i++){const d=new T3.Vector3(R()*2-1,(R()*2-1)*.65,R()*2-1).normalize().multiplyScalar(r*(.45+R()*.6));
  const m=m4([cx+d.x,cy+d.y,cz+d.z],[R()*3-1.5,R()*7,R()*3],[size*(.7+R()*.6),size*(.7+R()*.6),1]),nn=d.clone().normalize().add(new T3.Vector3(0,.8,0)).normalize();
  for(let k=0;k<6;k++){v.fromBufferAttribute(base.attributes.position,k).applyMatrix4(m);pos.push(v.x,v.y,v.z);nor.push(nn.x,nn.y,nn.z);uv.push(base.attributes.uv.getX(k),base.attributes.uv.getY(k))}}
 base.dispose();const g=new T3.BufferGeometry();[['position',pos,3],['normal',nor,3],['uv',uv,2]].forEach(([n,a,k])=>g.setAttribute(n,new T3.Float32BufferAttribute(a,k)));
 const m=new T3.Mesh(g,leafMat);m.castShadow=true;m.customDepthMaterial=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:leafTex,alphaTest:.45});return m;
}
/* cành cong, to ở gốc nhỏ dần về ngọn */
function branch(pts,r0,r1){
 const curve=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p))),g=new T3.TubeGeometry(curve,14,1,9,false),P=g.attributes.position,c=new T3.Vector3(),v=new T3.Vector3();
 for(let i=0;i<=14;i++){curve.getPointAt(i/14,c);const r=r0+(r1-r0)*i/14+(i<2?r0*.5*(1-i/2):0);for(let j=0;j<=9;j++){const k=i*10+j;v.fromBufferAttribute(P,k).sub(c).multiplyScalar(r*(1+.16*h(j%9,i))).add(c);P.setXYZ(k,v.x,v.y,v.z)}}
 g.computeVertexNormals();return g;
}
/* lean: nghiêng về phía +x (ra đường) */
function tree(v,lean){
 return make('tree'+v+lean,()=>{
  const g=new T3.Group(),add=(pts,a,b)=>{const m=new T3.Mesh(branch(pts,a,b),barkMat);m.castShadow=true;g.add(m)};
  const top=[lean*.75,2.6,(h(v,1)-.5)*.3],tips=[[top[0]+lean*.55,3.5,.55],[top[0]-.45,3.7,-.3],[top[0]+.2,3.9,-.75],[top[0]+lean*.2,4.1,.1]];
  add([[0,0,0],[lean*.08,.8,.04],[lean*.38,1.7,-.02],top],.17,.1);
  tips.forEach((t,i)=>add([top,[(top[0]+t[0])/2+(h(v,i)-.5)*.3,(top[1]+t[1])/2+.15,(top[2]+t[2])/2],t],.085,.025));
  g.add(leafCloud(tips.map(t=>[t[0],t[1],t[2],.68,32]),.56,v*19+3));
  return g;
 });
}
/* dây điện võng và cờ đỏ sao vàng giăng ngang phố */
const wireMat=new T3.MeshBasicMaterial({color:'#17181a'});
function wire(a,b,sag,r=.006){
 const pts=Array.from({length:9},(_,i)=>{const t=i/8;return new T3.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(PI*t)*sag,a[2]+(b[2]-a[2])*t)});
 return new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts),14,r,3,false),wireMat);
}
function wires(v){
 return make('wires'+v,()=>{const g=new T3.Group();
  for(let k=0;k<5;k++)g.add(wire([-2.66+h(v,k)*.16,2.25+k*.09,.5],[-2.66+h(k,v)*.16,2.25+mod(k+v,5)*.09,-.5],.05+h(k,v+2)*.1,.005));
  return g});
}
function bunting(){
 return make('bunting',()=>{const g=new T3.Group(),Q=[],sag=.5,y=4.5;
  g.add(wire([-2.75,y,0],[8.6,y,0],sag,.007));
  for(let x=-2.5,k=0;x<8.4;x+=.42,k++){const t=(x+2.75)/11.35;Q.push(quad('flag',.3,.22,[x,y-Math.sin(PI*t)*sag-.125,0],[(h(k)-.5)*.5,(h(k,2)-.5)*.6,(h(k,3)-.5)*.14]))}
  g.add(textured(Q));return g});
}
function powerPole(){
 return make('pole',()=>{const g=new T3.Group(),L=[CY(.055,.085,4.2,'#8d8a82',[0,2.1,0],undefined,MATTE),B(.5,.04,.05,'#54575b',[0,4.0,0],undefined,CHROME),B(.4,.04,.05,'#54575b',[0,3.75,0],undefined,CHROME),RB(.18,.3,.12,.02,'#b9bdb6',[0,1.9,.1],undefined,SATIN)];
  for(let k=0;k<14;k++)L.push(TO(.1+h(k)*.07,.006,'#161719',[(h(k,2)-.5)*.1,2.9+h(k,3)*.55,(h(k,4)-.5)*.1],[PI/2+(h(k,5)-.5),(h(k,6)-.5),0],MATTE,PI*2,14,3));
  g.add(solid(L));return g});
}
/* dải phân cách xanh có mũi tên, như ảnh đường Hà Nội giờ tan tầm */
function barrier(){
 return make('barrier',()=>{const g=new T3.Group();
  g.add(solid([RB(.26,.2,.92,.05,'#d8d5cc',[0,.1,0],undefined,MATTE),B(.03,.16,.03,'#9aa0a6',[0,.28,.3],undefined,CHROME),B(.03,.16,.03,'#9aa0a6',[0,.28,-.3],undefined,CHROME),B(.035,.3,.8,'#dfe6ee',[0,.44,0],undefined,PAINT)]),
   textured([quad('lane',.38,.28,[-.02,.44,.2],[0,-PI/2,0]),quad('lane',.38,.28,[-.02,.44,-.2],[0,-PI/2,0]),quad('lane',.38,.28,[0,.44,.405])]));return g});
}
/* bồn hoa gỗ vàng có logo Hà Nội */
const logoTex=tex(canvas(128,128,q=>{const dot=(r,c)=>{q.fillStyle=c;q.beginPath();q.arc(64,64,r,0,7);q.fill()};
 dot(62,'#1f4fb0');dot(48,'#f2e6a8');q.strokeStyle='#1f4fb0';q.lineWidth=11;q.lineCap=q.lineJoin='round';q.beginPath();
 [[38,90],[38,34],[64,60],[90,34],[90,90]].forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()}));
const logoMat=new T3.MeshLambertMaterial({map:logoTex,alphaTest:.5});
function planter(){
 return make('planter',()=>{
  const g=new T3.Group(),L=[],tilt=Math.atan(.055/.4);
  /* thành chậu ghép từ nan gỗ nghiêng ra ngoài */
  for(const [ry,half] of [[0,.3],[PI,.3],[PI/2,.36],[-PI/2,.36]]){const wide=Math.abs(Math.sin(ry))<.5?.74:.62,off=half+.03;
   for(let k=0;k<5;k++){const x=(k-2)*wide/5,p=new T3.Vector3(x*1.07,.22,off).applyEuler(new T3.Euler(0,ry,0));L.push(part(rboxGeo(wide/5-.01,.42,.035,.012,1),k%2?'#d9a92c':'#e6b938',[p.x,p.y,p.z],[0,0,0],[1,1,1],SATIN));const a=L[L.length-1][0];
     a.translate(-p.x,-p.y,-p.z);a.applyMatrix4(new T3.Matrix4().makeRotationFromEuler(new T3.Euler(tilt,ry,0,'YXZ')));a.translate(p.x,p.y,p.z)}}
  L.push(RB(.9,.07,.76,.025,'#f0ca50',[0,.45,0],undefined,SATIN),B(.76,.03,.62,'#3b2a1c',[0,.47,0],undefined,MATTE),B(.66,.4,.56,'#8a6a1c',[0,.22,0],undefined,MATTE));
  for(let i=0;i<18;i++){const x=(h(i,6)-.5)*.66,z=(h(i,7)-.5)*.5,y=.74+h(i,8)*.14*(1-Math.abs(x));L.push(part(new T3.IcosahedronGeometry(.045,0),'#fbfaf4',[x,y,z],[0,h(i)*3,0],[1,.35,1],SATIN),part(new T3.OctahedronGeometry(.017),'#e8c33c',[x,y+.02,z],[0,0,0],[1,1,1],SATIN))}
  g.add(solid(L),leafCloud([[-.18,.62,0,.2,30],[.18,.62,0,.2,30],[0,.68,0,.2,24]],.22,5));
  const logo=new T3.Mesh(new T3.CircleGeometry(.12,28),logoMat);logo.position.set(0,.22,.355);logo.rotation.x=tilt;g.add(logo);return g});
}
/* đồng xu vàng số 2 */
const coinFace=new T3.MeshStandardMaterial({map:tex(canvas(128,128,q=>{const d=(r,c)=>{q.fillStyle=c;q.beginPath();q.arc(64,64,r,0,7);q.fill()};d(64,'#b9820f');d(54,'#f7c531');d(42,'#ffdc62');
 q.fillStyle='#8a5a00';q.font='800 74px '+FONT;q.textAlign='center';q.textBaseline='middle';q.fillText('2',64,70)})),metalness:.65,roughness:.28,emissive:'#4a3000'});
const coinRim=new T3.MeshStandardMaterial({color:'#d9a21c',metalness:.9,roughness:.25,emissive:'#3a2400'});
const coinGeo=(()=>{const g=new T3.CylinderGeometry(.22,.22,.055,32);g.rotateX(PI/2);
 const n=g.attributes.normal,u=g.attributes.uv,q=g.attributes.position;
 for(let i=0;i<u.count;i++)if(Math.abs(n.getZ(i))>.9)u.setXY(i,.5+q.getX(i)*2.27*Math.sign(n.getZ(i)),.5+q.getY(i)*2.27);return g})();
