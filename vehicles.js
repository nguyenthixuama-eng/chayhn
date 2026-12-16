/* Xe cộ, đầu xe hướng +x. Thân xe đùn từ mặt cắt ngang nên có đường cong thật. */
const TYRE='#111214',ALLOY='#b9bec6',DARK='#1c1d21';
function wheelParts(x,r,z,detail){
 const L=[TO(r-.045,.045,TYRE,[x,r,z],undefined,RUBBER,PI*2,detail?18:9,detail?7:3),TO(r-.085,.012,ALLOY,[x,r,z],undefined,CHROME,PI*2,detail?14:7,detail?4:3),
  CY(.035,.035,.13,'#8b9098',[x,r,z],[PI/2,0,0],CHROME,8)];
 for(let a=0;a<(detail?6:3);a++){const t=a*PI/(detail?3:1.5),c=Math.cos(t),s=Math.sin(t);L.push(rod([x+c*.03,r+s*.03,z],[x+c*(r-.085),r+s*(r-.085),z],.011,ALLOY,CHROME,.008,4))}
 if(detail)L.push(CY(.075,.075,.02,'#6d7278',[x,r,z+.05],[PI/2,0,0],CHROME,16));
 return L;
}
/* xe ga kiểu Vision và xe số kiểu Wave */
function bikeParts(type,color,detail=true){
 const L=[...wheelParts(-.43,.21,0,detail),...wheelParts(.45,.21,0,detail)],c=detail?5:3,bv=detail?.035:0;
 const fender=(x,a0,a1,col)=>ext(s=>{s.absarc(x,.21,.27,a0,a1,false);s.absarc(x,.21,.232,a1,a0,true)},.12,detail?.02:0,col,PAINT,0,c);
 L.push(fender(.45,.5,2.35,color),fender(-.43,.75,2.45,DARK));
 if(type==='scooter'){
  /* cốp sau tròn, sàn để chân, yếm trước cong */
  L.push(ext(s=>{s.moveTo(-.66,.47);s.quadraticCurveTo(-.55,.6,-.3,.565);s.lineTo(.02,.55);s.quadraticCurveTo(.1,.45,.07,.25);s.lineTo(-.14,.24);s.quadraticCurveTo(-.22,.45,-.42,.44);s.quadraticCurveTo(-.55,.43,-.66,.47)},.27,bv,color,PAINT,0,c),
   B(.34,.055,.25,DARK,[.14,.25,0],undefined,SATIN),
   ext(s=>{s.moveTo(.24,.24);s.quadraticCurveTo(.32,.25,.37,.42);s.lineTo(.44,.56);s.quadraticCurveTo(.47,.72,.36,.8);s.lineTo(.29,.79);s.quadraticCurveTo(.34,.62,.25,.45);s.quadraticCurveTo(.2,.33,.24,.24)},.3,bv,color,PAINT,0,c));
 }else{
  L.push(ext(s=>{s.moveTo(-.64,.48);s.quadraticCurveTo(-.45,.57,-.14,.53);s.quadraticCurveTo(.06,.5,.2,.64);s.lineTo(.3,.6);s.quadraticCurveTo(.2,.38,-.02,.36);s.quadraticCurveTo(-.3,.36,-.45,.42);s.lineTo(-.64,.48)},.2,bv,color,PAINT,0,c),
   ext(s=>{s.moveTo(.22,.36);s.quadraticCurveTo(.42,.42,.43,.66);s.lineTo(.35,.78);s.quadraticCurveTo(.28,.55,.14,.42);s.lineTo(.22,.36)},.34,detail?.03:0,'#e6e2d8',PAINT,0,c),
   RB(.24,.17,.15,.05,'#777d86',[.01,.27,0],undefined,CHROME),CY(.07,.07,.2,'#9aa0a8',[.07,.25,0],[PI/2,0,0],CHROME));
 }
 L.push(ext(s=>{s.moveTo(-.55,.575);s.quadraticCurveTo(-.35,.66,-.16,.62);s.quadraticCurveTo(-.02,.58,.08,.57);s.lineTo(.04,.53);s.lineTo(-.52,.54)},.2,detail?.04:0,'#1a1a1d',SATIN,0,c),
  RB(.14,.14,.17,.06,color,[.37,.8,0],[0,0,-.25],PAINT),SP(.052,'#fff6d8',[.445,.8,0],[.55,.9,1.2],GLASS,detail?14:6),
  rod([.33,.84,-.24],[.33,.84,.24],.015,'#2a2d33',SATIN),rod([.46,.23,.065],[.36,.72,.055],.022,ALLOY,CHROME),rod([.46,.23,-.065],[.36,.72,-.055],.022,ALLOY,CHROME),
  rod([-.02,.25,.14],[-.62,.3,.15],.028,'#a8adb4',CHROME,.05,detail?12:6),RB(.05,.075,.13,.02,'#c3202a',[-.665,.49,0],undefined,GLASS));
 if(detail){
  for(const s of [-1,1])L.push(CY(.024,.024,.085,TYRE,[.33,.84,s*.25],[PI/2,0,0],RUBBER),rod([.33,.84,s*.17],[.28,.99,s*.23],.007,'#3a3d44',CHROME),SP(.042,DARK,[.28,1.0,s*.235],[.5,.75,1.3],PAINT),SP(.036,'#aebfce',[.263,1.0,s*.235],[.3,.68,1.2],GLASS),
   SP(.022,'#e89a22',[-.6,.44,s*.12],[1.3,.8,.8],GLASS),SP(.022,'#e89a22',[.43,.72,s*.13],[1,.8,.8],GLASS),rod([-.43,.21,s*.08],[-.3,.45,s*.11],.022,'#585e68',CHROME),rod([-.43,.21,s*.08],[0,.27,s*.08],.022,DARK,SATIN));
  L.push(TO(.085,.011,'#2a2b30',[-.6,.56,0],[PI/2,0,0],SATIN,PI*2,16,5));
 }
 return L;
}
function bikeMesh(type,color,rider){
 const key=['bike',type,color,rider?.join()].join('|');
 return make(key,()=>{
  const g=new T3.Group(),parts=bikeParts(type,color,true);
  if(rider)parts.push([riderPart(rider[0],rider[1],true),null,null]);
  const own=parts.filter(p=>p[1]),body=solid(own);g.add(body);
  for(const p of parts)if(!p[1]){const m=new T3.Mesh(p[0],solidMat);m.castShadow=true;g.add(m)}
  g.add(textured([quad('plate',.13,.1,[-.69,.385,0],[0,-PI/2,0])]));return g;
 },true);
}
/* bản nhẹ cho đám tắc đường: xe và người gộp thành một khối */
function jamBike(type,color,coat,helmet){
 return make(['jam',type,color,coat,helmet].join(),()=>{
  const m=new T3.Mesh(mergeWithRider(bikeParts(type,color,false),riderPart(coat,helmet,false)),solidMat);m.castShadow=false;m.receiveShadow=true;return m;
 },true);
}
function mergeWithRider(parts,rider){
 const a=merge(parts),out=new T3.BufferGeometry();
 for(const [n,k] of [['position',3],['normal',3],['color',3],['rm',2]]){const x=a.attributes[n].array,y=rider.attributes[n].array,z=new Float32Array(x.length+y.length);z.set(x);z.set(y,x.length);out.setAttribute(n,new T3.BufferAttribute(z,k))}
 a.dispose();rider.dispose();return out;
}
function carMesh(color,kind){
 return make('car'+color+kind,()=>{
  const g=new T3.Group(),suv=kind==='suv',roof=suv?.95:.86,L=[];
  /* thân dưới có hốc bánh khoét tròn */
  L.push(ext(s=>{s.moveTo(-1.02,.22);s.lineTo(-.84,.2);s.absarc(-.62,.22,.23,PI,0,true);s.lineTo(.4,.2);s.absarc(.63,.22,.23,PI,0,true);s.lineTo(1.0,.22);s.quadraticCurveTo(1.07,.3,1.03,.46);
    s.quadraticCurveTo(.95,.55,.56,.6);s.lineTo(-.92,.63);s.quadraticCurveTo(-1.05,.6,-1.04,.42);s.lineTo(-1.02,.22)},.92,.09,color,PAINT,0,10));
  /* khoang kính, nóc xe và trụ */
  const cab=[suv?-.98:-.74,suv?-.92:-.5,.16,.55];
  L.push(ext(s=>{s.moveTo(cab[0],.6);s.lineTo(cab[1],roof-.04);s.quadraticCurveTo(-.2,roof+.04,cab[2],roof-.02);s.lineTo(cab[3],.6)},.8,.07,'#17242e',GLASS,0,8),
   ext(s=>{s.moveTo(cab[1]-.02,roof-.05);s.quadraticCurveTo(-.2,roof+.09,cab[2]+.04,roof-.03);s.lineTo(cab[2]-.02,roof-.075);s.lineTo(cab[1]+.04,roof-.085)},.78,.035,color,PAINT,0,8),
   rod([cab[3],.6,.38],[cab[2],roof-.04,.36],.022,color,PAINT),rod([cab[3],.6,-.38],[cab[2],roof-.04,-.36],.022,color,PAINT),
   B(.055,roof-.62,.815,color,[-.2,(roof+.56)/2,0],undefined,PAINT),B(.1,roof-.62,.815,color,[cab[1]+.05,(roof+.56)/2,0],undefined,PAINT));
  for(const s of [-1,1]){
   L.push(RB(.1,.075,.13,.035,color,[.42,.66,s*.49],undefined,PAINT),RB(.07,.085,.22,.03,'#fff4d2',[1.01,.44,s*.3],undefined,GLASS),RB(.06,.09,.2,.025,'#b8141c',[-1.02,.5,s*.31],undefined,GLASS),B(.13,.018,.012,ALLOY,[-.02,.53,s*.462],undefined,CHROME),B(.008,.34,.008,'#20242a',[.1,.41,s*.462],undefined,SATIN));
   for(const x of [-.62,.63])L.push(CY(.2,.2,.13,TYRE,[x,.2,s*.4],[PI/2,0,0],RUBBER,20),CY(.125,.125,.02,ALLOY,[x,.2,s*.468],[PI/2,0,0],CHROME,18),CY(.04,.04,.03,DARK,[x,.2,s*.475],[PI/2,0,0],SATIN,8));
   for(const x of [-.62,.63])for(let a=0;a<5;a++){const t=a*PI*.4;L.push(rod([x,.2,s*.48],[x+Math.cos(t)*.12,.2+Math.sin(t)*.12,s*.48],.016,'#70767e',CHROME,.012,4))}
  }
  L.push(B(.02,.09,.4,'#1a1c20',[1.055,.34,0],undefined,SATIN),B(.012,.022,.38,ALLOY,[1.062,.37,0],undefined,CHROME));
  g.add(solid(L,false),textured([quad('plate',.22,.12,[-1.052,.38,0],[0,-PI/2,0]),quad('plate',.22,.1,[1.072,.27,0],[0,PI/2,0])]));return g;
 },true);
}
/* xe buýt xanh Hà Nội */
function busMesh(){
 return make('bus',()=>{
  const g=new T3.Group(),L=[ext(s=>{s.moveTo(-1.7,.3);s.lineTo(1.68,.3);s.quadraticCurveTo(1.78,.9,1.62,1.5);s.lineTo(-1.68,1.52);s.lineTo(-1.72,.3)},1.02,.1,'#1f8a62',PAINT),
   RB(3.3,.1,.96,.045,'#eceee9',[-.04,1.55,0],undefined,PAINT),B(.9,.12,.6,'#c9cdc9',[-.5,1.66,0],undefined,SATIN),B(.03,.62,.86,'#152128',[1.73,1.05,0],[0,0,.11],GLASS),B(.02,.45,.8,'#152128',[-1.725,1.12,0],undefined,GLASS)];
  for(const s of [-1,1]){for(let k=0;k<6;k++)L.push(B(.44,.48,.02,'#1a2a33',[-1.38+k*.52,1.13,s*.512],undefined,GLASS));
   L.push(B(3.36,.09,.015,'#eceee9',[-.02,.72,s*.514],undefined,PAINT));for(const x of [-1.15,1.1])L.push(CY(.27,.27,.16,TYRE,[x,.27,s*.43],[PI/2,0,0],RUBBER,18),CY(.14,.14,.02,ALLOY,[x,.27,s*.52],[PI/2,0,0],CHROME,14));
   L.push(RB(.05,.12,.2,.02,'#b8141c',[-1.73,.6,s*.34],undefined,GLASS))}
  g.add(solid(L,false),textured([quad('plate',.26,.14,[-1.735,.45,0],[0,-PI/2,0])]));return g;
 },true);
}
