/* Giao diện: menu, hướng dẫn, bảng điểm, tạm dừng và kết thúc. Luật chơi nằm ở game.js. */
const $=id=>document.getElementById(id);
const store={get(k,d){try{return localStorage.getItem('chayPho.'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('chayPho.'+k,v)}catch(e){}}};
const ui=(()=>{
 const screens=['sLoad','sMenu','sHelp','sPause','sEnd'];
 let current='sLoad',helpFrom='sMenu',best=+store.get('best',0),pad=store.get('pad','0')==='1',seen=JSON.parse(store.get('hints','{}')),hintFor=0,hintKind='',last={},tapped=false;
 const show=id=>{current=id;for(const s of screens)$(s).hidden=s!==id;const playing=!id||id==='sPause';$('hud').hidden=!playing;
  if(id){const b=$(id).querySelector('.btn.go');b?.focus({preventScroll:true});$(id).scrollTop=0}else document.activeElement?.blur()};
 const soundIcons=()=>document.querySelectorAll('.sound').forEach(b=>{b.textContent=mute?'🔇':'🔊';b.setAttribute('aria-pressed',mute)});
 const padLabel=()=>{$('btnPad').textContent='Nút bấm trên màn hình: '+(pad?'bật':'tắt');$('pad').hidden=!pad};
 const bestLabel=()=>{$('best').textContent=best?`Kỷ lục của bạn: ${best} điểm`:''};
 function menu(){goMenu();bestLabel();show('sMenu')}
 function play(){startGame();last={};tapped=false;show(null);if(!seen.start)hint('start',matchMedia('(pointer:coarse)').matches?'Chạm màn hình để bước tới, vuốt để sang bên':'Bấm ↑ để bước tới, ← → để sang bên')}
 function pause(){if(state!=='play')return;pauseGame();show('sPause')}
 function resume(){resumeGame();show(null)}
 function help(from){helpFrom=from;show('sHelp')}
 function hint(kind,text){seen[kind]=1;store.set('hints',JSON.stringify(seen));hintKind=kind;hintFor=performance.now()+3800;$('hint').textContent=text;$('hint').hidden=false}
 function end(){
  if(score>best){best=score;store.set('best',best)}
  $('endTitle').textContent=cause;$('endScore').textContent=score;
  $('endTip').textContent=state==='win'?'Bạn đã băng qua cả con phố.':{moto:'Mẹo: thấy ô đỏ thì chờ cho xe chạy qua.',pit:'Mẹo: đợi tấm ván tới ngay trước mặt rồi mới bước.',sink:'Mẹo: bước đều tay, đừng đứng một chỗ quá lâu.'}[kind];
  show('sEnd');
  if(state==='over'&&kind==='moto')navigator.vibrate?.(120);
 }
 /* gọi mỗi khung hình, chỉ chạm vào trang khi có thay đổi */
 function sync(marks,near){
  if(last.score!==score){last.score=score;$('score').textContent=score;$('bar').style.width=score/GOAL*100+'%'}
  const m=marks.join();if(last.marks!==m){last.marks=m;$('marks').innerHTML=marks.map(y=>`<i class="mark" style="top:${y}%"></i>`).join('')}
  if(last.near!==near){last.near=near;$('danger').hidden=!near}
  if((state==='over'||state==='win')&&current===null&&(state==='win'||dead>.7))end();
  if(state!=='play')return;
  if(hintFor&&performance.now()>hintFor){hintFor=0;$('hint').hidden=true}
  if(!hintFor){const n=rows[p.r+1];
   if(n?.k==='moto'&&!seen.moto)hint('moto','Phía trước là lối xe lao ra: ô đỏ nhấp nháy thì đừng bước vào');
   else if(n?.k==='pit'&&!seen.pit)hint('pit','Hố trước mặt: chờ ván trôi tới rồi bước lên')}
 }
 const tap=(id,fn)=>$(id).addEventListener('click',()=>{unlock();fn()});
 tap('btnPlay',play);tap('btnAgain',play);tap('btnHome',menu);tap('btnQuit',menu);tap('btnPause',pause);tap('btnResume',resume);
 tap('btnHelp',()=>help('sMenu'));tap('btnPauseHelp',()=>help('sPause'));tap('btnHelpOk',()=>show(helpFrom));
 tap('btnPad',()=>{pad=!pad;store.set('pad',pad?'1':'0');padLabel()});
 document.querySelectorAll('.sound').forEach(b=>b.addEventListener('click',()=>{unlock();mute=!mute;store.set('mute',mute?'1':'0');soundIcons()}));
 document.querySelectorAll('#pad button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();unlock();move(...b.dataset.d.split(',').map(Number))}));
 addEventListener('keydown',e=>{
  if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(state==='play')pause();else if(state==='paused'&&current==='sPause')resume();return}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],' ':[0,1]}[e.key];
  if(d&&state==='play'){e.preventDefault();unlock();if(!e.repeat)move(...d)}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {sync,ready(){mute=store.get('mute','0')==='1';soundIcons();padLabel();
  document.querySelectorAll('img[data-icon]').forEach(i=>i.src=icons[i.dataset.icon]);menu()}};
})();
