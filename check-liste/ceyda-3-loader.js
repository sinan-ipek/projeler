/* Ceyda 3 · v1.44.51 · Direct data loader, shared drawing and PDF engine.
   Keep the same CHECKLIST_PACK.id and question ids to preserve saved work. */
(function(){
'use strict';
const status=document.getElementById('exportStatus');
function load(src){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  el.src=src;el.async=false;
  el.onload=resolve;
  el.onerror=()=>reject(new Error('Dosya açılamadı: '+src));
  document.head.appendChild(el);
 });
}
(async()=>{
 try{
  await load('./sets/ceyda-3/data.js?v=1.44.51');
  const p=window.CHECKLIST_PACK;
  if(!p||p.id!=='ceyda-3-proportionale-zuordnungen-s35-2026'||
     !Array.isArray(p.questions)||p.questions.length!==14||
     p.questions.filter(q=>q.page===37).length!==8)
   throw new Error('Ceyda 3 · 14 kart / Sayfa 37 verileri bulunamadı.');
  await load('./app.js?v=1.44.46');
  await load('./pdf-export.js?v=1.44.39');
 }catch(error){
  console.error(error);
  if(status)status.textContent='Ceyda 3 yükleme hatası: '+(error.message||error);
  const menu=document.getElementById('menu');
  if(menu)menu.textContent='Ceyda 3 soruları yüklenemedi. Ağ bağlantısını ve sayfa yenilemesini kontrol edin.';
 }
})();
})();
