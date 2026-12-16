/* Người dựng bằng khung xương và lưới mềm: khớp gối, khuỷu uốn liền, không rời khối.
   Đứng ở gốc toạ độ, mặt hướng -z, cao khoảng 1,5 đơn vị. */
const BONES=[ /* tên, cha, vị trí nghỉ */
 ['hips',-1,0,.76,0],['spine',0,0,.88,0],['chest',1,0,1.03,0],['neck',2,0,1.24,0],['head',3,0,1.3,0],
 ['armL',2,-.175,1.17,0],['foreL',5,-.21,.95,0],['handL',6,-.23,.74,0],
 ['armR',2,.175,1.17,0],['foreR',8,.21,.95,0],['handR',9,.23,.74,0],
 ['thighL',0,-.085,.74,0],['shinL',11,-.09,.42,0],['footL',12,-.09,.09,0],
 ['thighR',0,.085,.74,0],['shinR',14,.09,.42,0],['footR',15,.09,.09,0]];
const BI=Object.fromEntries(BONES.map((b,i)=>[b[0],i]));
function skinGeo(o,detail){
 const seg=detail?10:5,pos=[],nor=[],col=[],rm=[],si=[],sw=[];
 function add(g,colorOf,weightOf,surf=MATTE){
  const n=g.index?g.toNonIndexed():g,P=n.attributes.position,N=n.attributes.normal;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),c=new T3.Color(colorOf(x,y,z)),w=weightOf(y);
   pos.push(x,y,z);nor.push(N.getX(i),N.getY(i),N.getZ(i));col.push(c.r,c.g,c.b);rm.push(...surf);si.push(w[0],w[2]??0,0,0);sw.push(w[1],w[3]??0,0,0)}
  g.dispose();if(n!==g)n.dispose();
 }
 /* ống mềm qua các tiết diện [y, x, z, bán kính ngang, bán kính trước sau], xếp từ dưới lên */
 function loft(rings,colorOf,weightOf,surf){
  const v=[],ix=[],n=rings.length;
  for(const [y,x,z,rx,rz] of rings)for(let a=0;a<seg;a++){const t=a/seg*PI*2;v.push(x+Math.cos(t)*rx,y,z+Math.sin(t)*rz)}
  for(let r=0;r<n-1;r++)for(let a=0;a<seg;a++){const i=r*seg+a,j=r*seg+(a+1)%seg;ix.push(i,i+seg,j+seg,i,j+seg,j)}
  for(const [r,up] of [[0,false],[n-1,true]]){const [y,x,z]=rings[r],c=v.length/3;v.push(x,y+(up?.012:-.012),z);
   for(let a=0;a<seg;a++){const i=r*seg+a,j=r*seg+(a+1)%seg;up?ix.push(i,c,j):ix.push(i,j,c)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();add(g,colorOf,weightOf,surf);
 }
 /* trọng số chuyển dần qua khớp */
 const blend=(joint,upper,lower,band=.06)=>y=>{const t=Math.max(0,Math.min(1,(y-joint)/band*.5+.5));return [upper,t,lower,1-t]};
 const one=i=>()=>[i,1];
 const ball=(r,p,sc,color,bone,surf,rot=[0,0,0],s=seg)=>{const g=new T3.SphereGeometry(r,s,Math.max(detail?5:3,s*.7|0));g.applyMatrix4(m4(p,rot,sc));add(g,()=>color,one(bone),surf)};
 const block=(w,ht,d,r,p,color,bone,surf,rot=[0,0,0])=>{const g=rboxGeo(w,ht,d,r,detail?3:1);g.applyMatrix4(m4(p,rot,[1,1,1]));add(g,()=>color,one(bone),surf)};
 /* thân: mông, eo, ngực, vai */
 loft([[.68,0,0,.07,.065],[.73,0,.005,.135,.1],[.8,0,.005,.128,.095],[.87,0,0,.105,.078],[.95,0,0,.118,.085],[1.05,0,-.004,.148,.1],[1.13,0,0,.165,.098],[1.19,0,0,.168,.085],[1.23,0,0,.11,.07],[1.25,0,0,.05,.05]],
  (x,y)=>y<.832?o.pants:y<.846?'#3a2a1c':o.shirt,
  y=>y<.92?blend(.86,BI.spine,BI.hips,.08)(y):y<1.0?[BI.spine,1]:blend(1.04,BI.chest,BI.spine,.1)(y));
 loft([[1.22,0,0,.043,.043],[1.27,0,0,.04,.04],[1.33,0,-.005,.042,.042]],()=>o.skin,blend(1.25,BI.neck,BI.chest,.04),SATIN);
 for(const [s,a,f,hd,th,sh,ft] of [[-1,BI.armL,BI.foreL,BI.handL,BI.thighL,BI.shinL,BI.footL],[1,BI.armR,BI.foreR,BI.handR,BI.thighR,BI.shinR,BI.footR]]){
  ball(.062,[s*.165,1.165,0],[1,.95,1],o.shirt,a);
  loft([[.735,s*.228,0,.024,.026],[.8,s*.222,0,.03,.03],[.9,s*.214,0,.04,.04],[.95,s*.21,0,.036,.036],[1.0,s*.203,0,.043,.042],[1.09,s*.19,0,.05,.048],[1.17,s*.172,0,.056,.055]],
   (x,y)=>y<o.sleeve?o.skin:o.shirt,y=>y<.82?[f,1]:blend(.95,a,f,.05)(y));
  ball(.03,[s*.232,.705,-.004],[.8,1.35,1],o.skin,hd,SATIN);ball(.014,[s*.214,.715,-.024],[1,1.6,1],o.skin,hd,SATIN);
  loft([[.09,s*.09,.004,.036,.042],[.18,s*.09,.012,.04,.046],[.3,s*.09,.012,.054,.058],[.38,s*.09,0,.048,.05],[.43,s*.09,-.004,.052,.056],[.55,s*.088,0,.066,.068],[.66,s*.087,0,.078,.08],[.75,s*.082,0,.078,.082]],
   ()=>o.pants,y=>y<.25?[sh,1]:blend(.42,th,sh,.07)(y));
  block(.078,.056,.165,.028,[s*.09,.06,-.032],o.shoe,ft,SATIN);block(.082,.022,.174,.01,[s*.09,.024,-.032],'#d9d5cb',ft,SATIN);
  if(detail){block(.04,.01,.055,.004,[s*.09,.09,-.052],'#d0342c',ft);ball(.036,[s*.09,.086,.004],[1,.7,1.1],o.shoe,ft)}
 }
 /* đầu: sọ, hàm, tai, mũi, mắt, tóc */
 ball(.092,[0,1.405,0],[.92,1.08,.98],o.skin,BI.head,SATIN);ball(.062,[0,1.368,-.024],[1,.88,1],o.skin,BI.head,SATIN);
 ball(.098,[0,1.425,.014],[.98,1.03,1],o.hair,BI.head,SATIN);ball(.07,[0,1.385,.04],[1.15,1,.85],o.hair,BI.head,SATIN);
 if(detail){for(const s of [-1,1]){ball(.022,[s*.087,1.4,.004],[.5,1.2,.9],o.skin,BI.head,SATIN);ball(.011,[s*.031,1.412,-.086],[1,.7,.5],'#2a1a12',BI.head,SATIN);ball(.02,[s*.032,1.431,-.084],[1.2,.3,.4],o.hair,BI.head)}
  ball(.017,[0,1.388,-.092],[.85,1.1,1],o.skin,BI.head,SATIN);ball(.02,[0,1.353,-.082],[1.1,.35,.4],'#9d5a4c',BI.head,SATIN)}
 if(o.pack){block(.23,.29,.13,.055,[0,1.02,.145],o.pack,BI.chest,MATTE);block(.17,.12,.05,.022,[0,.95,.218],'#c99a45',BI.chest,MATTE);
  for(const s of [-1,1]){block(.03,.2,.02,.009,[s*.085,1.085,-.088],'#23392f',BI.chest);block(.032,.02,.12,.009,[s*.085,1.192,.035],'#23392f',BI.chest)}}
 if(o.mask)ball(.05,[0,1.372,-.06],[1.45,.95,.8],o.mask,BI.head);
 if(o.helmet){const g=new T3.SphereGeometry(.122,detail?18:8,detail?10:5,0,PI*2,0,PI*.56);g.applyMatrix4(m4([0,1.428,.008],[.14,0,0],[1,1,1.08]));add(g,()=>o.helmet,one(BI.head),PAINT);
  if(detail){const t=new T3.TorusGeometry(.12,.009,6,24);t.applyMatrix4(m4([0,1.412,.01],[PI/2+.14,0,0],[1,1.08,1]));add(t,()=>'#222428',one(BI.head),SATIN)}}
 const out=new T3.BufferGeometry();
 [['position',pos,3],['normal',nor,3],['color',col,3],['rm',rm,2],['skinWeight',sw,4]].forEach(([n,a,k])=>out.setAttribute(n,new T3.Float32BufferAttribute(a,k)));
 out.setAttribute('skinIndex',new T3.Uint16BufferAttribute(si,4));return out;
}
const skinMat=perVertexPBR(new T3.MeshStandardMaterial({vertexColors:true}));
function person(o,detail=true){
 const mesh=new T3.SkinnedMesh(skinGeo(o,detail),skinMat),bones=BONES.map(([name,p,x,y,z])=>{const b=new T3.Bone();b.name=name;const q=p<0?[0,0,0]:BONES[p].slice(2);b.position.set(x-q[0],y-q[1],z-q[2]);return b});
 BONES.forEach(([,p],i)=>{if(p>=0)bones[p].add(bones[i])});mesh.add(bones[0]);mesh.bind(new T3.Skeleton(bones));mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 return {mesh,b:Object.fromEntries(bones.map(b=>[b.name,b]))};
}
/* đóng băng một tư thế thành khối tĩnh (người ngồi xe, người ngồi vỉa hè) */
function posed(o,pose,hipY,detail){
 const {mesh,b}=person(o,detail);
 for(const [n,r] of Object.entries(pose))b[n].rotation.set(...(Array.isArray(r)?r:[r,0,0]));
 b.hips.position.y=hipY;mesh.updateMatrixWorld(true);mesh.skeleton.update();
 const g=mesh.geometry,P=g.attributes.position,N=g.attributes.normal,v=new T3.Vector3(),w=new T3.Vector3(),P2=P.array.slice(),N2=N.array.slice();
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);w.fromBufferAttribute(N,i).multiplyScalar(.01).add(v);mesh.applyBoneTransform(i,v);mesh.applyBoneTransform(i,w);v.toArray(P2,i*3);w.sub(v).normalize().toArray(N2,i*3)}
 P.array.set(P2);N.array.set(N2);g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');mesh.skeleton.dispose();return g;
}
const SKIN='#d9a47c';
const RIDING={spine:-.12,chest:-.1,head:.18,armL:[.62,0,-.06],armR:[.62,0,.06],foreL:.62,foreR:.62,thighL:[1.42,0,-.08],thighR:[1.42,0,.08],shinL:-1.38,shinR:-1.38,footL:-.04,footR:-.04};
/* người lái: áo chống nắng, khẩu trang, mũ bảo hiểm; hướng +x theo xe */
function riderPart(coat,helmet,detail){
 const g=posed({skin:SKIN,shirt:coat,pants:'#2b3040',shoe:'#3a2f28',hair:'#191310',sleeve:.79,helmet,mask:'#7c9aa8'},RIDING,.66,detail);
 g.applyMatrix4(m4([-.14,0,0],[0,-PI/2,0],[1,1,1]));return g;
}

/* ---------- người chạy: áo đỏ, quần bò, ba lô, nón lá ---------- */
const hatTex=tex(canvas(512,128,(q,w,ht)=>{const l=q.createLinearGradient(0,0,0,ht);l.addColorStop(0,'#f6e7bd');l.addColorStop(1,'#d8bd82');q.fillStyle=l;q.fillRect(0,0,w,ht);
 for(let y=8;y<ht;y+=9){q.fillStyle='rgba(120,88,45,.42)';q.fillRect(0,y,w,1.4);q.fillStyle='rgba(255,250,225,.5)';q.fillRect(0,y+1.4,w,1.4)}
 for(let x=0;x<w;x+=5){q.fillStyle=`rgba(${h(x)<.5?'110,80,40':'255,248,220'},${.1+h(x,2)*.22})`;q.fillRect(x,0,1.6,ht)}}));
function makeRunner(){
 const root=new T3.Group(),{mesh,b}=person({skin:SKIN,shirt:'#c62f33',pants:'#2f4668',shoe:'#f4f3ee',hair:'#1c140f',sleeve:1.02,pack:'#2f6a50'});
 const hat=new T3.Mesh(new T3.ConeGeometry(.295,.165,40,1,true),new T3.MeshStandardMaterial({map:hatTex,roughness:.7,side:T3.DoubleSide}));
 hat.position.set(0,.232,.005);hat.rotation.x=.07;hat.castShadow=true;b.head.add(hat);
 const trim=solid([TO(.293,.006,'#9c7743',[0,.15,.005],[PI/2+.07,0,0],MATTE,PI*2,40,5),rod([-.1,.165,0],[0,.02,-.09],.004,'#7a2434',MATTE),rod([.1,.165,0],[0,.02,-.09],.004,'#7a2434',MATTE)]);b.head.add(trim);
 root.add(mesh);return {root,b,mesh,phase:0,run:0,idleFor:9,cur:{}};
}
/* tư thế mục tiêu cho từng trạng thái; mỗi khớp đuổi theo mục tiêu nên chuyển cảnh mượt */
function animate(r,dt,s){
 r.idleFor=s.moving?0:r.idleFor+dt;
 r.run+=((r.idleFor<.16?1:0)-r.run)*Math.min(1,dt*12);
 r.phase+=dt*(6+9*r.run);
 const t=s.time,ph=r.phase,k=r.run,i=1-k,sn=Math.sin(ph),cs=Math.cos(ph),breathe=Math.sin(t*2.1);
 const P={hipsY:.76+i*breathe*.004+k*(Math.abs(cs)*.045-.035),hips:[0,sn*.12*k,0],spine:[-.2*k-.02*i*breathe,-sn*.1*k,0],chest:[-.05*k+.018*breathe*i,-sn*.14*k,0],
  neck:[.1*k,0,0],head:[.1*k,Math.sin(t*.55)*.45*Math.max(0,Math.sin(t*.21))*i+sn*.08*k,0],
  armL:[-sn*.95*k+.04,0,-.07-.03*i],armR:[sn*.95*k+.04,0,.07+.03*i],foreL:[.16+k*(1.15-sn*.3),0,0],foreR:[.16+k*(1.15+sn*.3),0,0],
  thighL:[sn*.88*k+.12*k,0,-.02],thighR:[-sn*.88*k+.12*k,0,.02],
  shinL:[-.04-k*(.3+1.25*Math.max(0,cs)),0,0],shinR:[-.04-k*(.3+1.25*Math.max(0,-cs)),0,0],footL:[k*sn*.3,0,0],footR:[-k*sn*.3,0,0]};
 if(s.balance&&i>.3){const w=Math.sin(t*5.3);P.hipsY-=.05;P.armL=[.15+w*.12,0,-1.05-w*.2];P.armR=[.15-w*.12,0,1.05-w*.2];P.foreL=P.foreR=[.3,0,0];P.thighL=[.3,0,-.07];P.thighR=[.3,0,.07];P.shinL=P.shinR=[-.55,0,0];P.footL=P.footR=[.25,0,0];P.spine=[-.14,0,w*.05]}
 if(s.win){const j=Math.abs(Math.sin(t*6.5));P.armL=[.2,0,-2.6+Math.sin(t*13)*.2];P.armR=[.2,0,2.6-Math.sin(t*13)*.2];P.foreL=P.foreR=[.35,0,0];P.thighL=P.thighR=[(1-j)*.55,0,0];P.shinL=P.shinR=[-(1-j)*1.1,0,0];P.hipsY=.72+j*.04;P.spine=[.05,0,0];P.head=[.2,0,0]}
 if(s.fall){const w=t*17;P.armL=[Math.sin(w)*.8,0,-2.1+Math.cos(w)*.5];P.armR=[-Math.sin(w)*.8,0,2.1-Math.cos(w*1.1)*.5];P.foreL=[.5+Math.sin(w*1.3)*.5,0,0];P.foreR=[.5-Math.sin(w*1.3)*.5,0,0];
  P.thighL=[.6+Math.sin(w*.8)*.6,0,-.2];P.thighR=[.6-Math.sin(w*.8)*.6,0,.2];P.shinL=[-1+Math.cos(w)*.4,0,0];P.shinR=[-1-Math.cos(w)*.4,0,0];P.spine=[.25,0,0];P.head=[.3,0,0]}
 const e=1-Math.exp(-dt*(s.fall?14:24));
 for(const [n,v] of Object.entries(P)){if(n==='hipsY'){r.b.hips.position.y+=(v-r.b.hips.position.y)*e;continue}
  const q=r.b[n].rotation;q.set(q.x+(v[0]-q.x)*e,q.y+(v[1]-q.y)*e,q.z+(v[2]-q.z)*e)}
}
