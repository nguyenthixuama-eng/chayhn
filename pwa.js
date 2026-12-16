/* Cài game ra màn hình chính và chơi ngoại tuyến. Nạp sớm để không lỡ sự kiện của trình duyệt. */
(()=>{
 const ua=navigator.userAgent;
 const ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/.test(ua);
 /* trình duyệt nhúng trong ứng dụng (Threads, Facebook, Zalo...) không cho cài */
 const inApp=/FBAN|FBAV|FB_IAB|Instagram|Barcelona|Threads|Zalo|Line\/|MicroMessenger|TikTok|; wv\)/i.test(ua);
 const installed=()=>matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches||navigator.standalone===true;
 /* chỉ cài được từ địa chỉ riêng của game: không phải tệp mở trực tiếp, không nằm trong khung */
 const ownPage=window.top===window&&location.protocol!=='file:'&&window.isSecureContext;
 let deferred=null;
 const $=id=>document.getElementById(id);
 const refresh=()=>{const b=$('btnInstall');if(b)b.hidden=installed()};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;refresh()});
 addEventListener('appinstalled',()=>{deferred=null;const b=$('btnInstall');if(b)b.hidden=true;const s=$('sInstall');if(s)s.hidden=true});

 const share='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 9H5v12h14V9h-3M12 15V3M8 6.5 12 2.5l4 4"/></svg>';
 function guide(){
  if(!ownPage)return ['Trang đang mở không cài được (đang xem trong khung hoặc mở từ tệp). Hãy đưa game lên địa chỉ web riêng (https), rồi mở địa chỉ đó trên điện thoại.',[],false];
  if(inApp)return ['Trình duyệt bên trong ứng dụng này không cài được game.',[
    'Bấm nút <b>⋯</b> ở góc màn hình.',`Chọn <b>Mở bằng ${ios?'Safari':'Chrome'}</b>.`,'Bấm lại <b>Thêm vào màn hình chính</b>.'],true];
  if(ios)return ['Trên iPhone và iPad:',[
    `Bấm nút <b>Chia sẻ</b> ${share} của trình duyệt (có thể nằm trong nút <b>⋯</b>).`,
    'Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).','Bấm <b>Thêm</b>. Mở game từ biểu tượng mới.'],false];
  if(android)return ['Trên điện thoại Android:',[
    'Bấm nút <b>⋮</b> của trình duyệt.','Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.','Bấm <b>Cài đặt</b> (hoặc <b>Thêm</b>) để xác nhận.','Nếu menu không có mục này: mở game bằng <b>Chrome</b>, chơi thử một lúc, tải lại trang rồi thử lại.'],false];
  return ['Trên máy tính:',['Bấm biểu tượng cài đặt ở cuối thanh địa chỉ (Chrome, Edge).','Hoặc mở địa chỉ này trên điện thoại để cài vào màn hình chính.'],true];
 }
 async function install(){
  /* Android và Chrome máy tính: hiện hộp cài đặt thật của trình duyệt */
  if(deferred){const e=deferred;deferred=null;e.prompt();await e.userChoice.catch(()=>{});return}
  const [note,steps,copy]=guide();
  $('installNote').textContent=note;$('installSteps').innerHTML=steps.map(t=>`<li><span>${t}</span></li>`).join('');
  $('sInstall').classList.toggle('ios',ios&&!inApp&&ownPage);
  $('btnCopy').hidden=!copy;$('btnCopy').textContent='Sao chép địa chỉ game';$('sInstall').hidden=false;$('btnInstallOk').focus({preventScroll:true});
 }
 addEventListener('DOMContentLoaded',()=>{
  refresh();
  $('btnInstall').addEventListener('click',install);
  $('btnInstallOk').addEventListener('click',()=>{$('sInstall').hidden=true;$('btnInstall').focus({preventScroll:true})});
  $('btnCopy').addEventListener('click',()=>navigator.clipboard?.writeText(location.href).then(()=>{$('btnCopy').textContent='Đã sao chép'},()=>{$('btnCopy').textContent=location.href}));
 });
 if(ownPage&&'serviceWorker' in navigator)addEventListener('load',()=>{
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{const o=$('offline');if(o)o.hidden=false}).catch(()=>{});
 });
})();
