/* Tuana 3 · v1.42.0: Local PDF only. Browser IndexedDB, no public scanned pages. */
(function(){
'use strict';
const PACK_ID='tuana-3-vorklausur-2026',DB_NAME='check-liste-local-pdfs-v1',STORE='documents';
if(window.CHECKLIST_PACK?.id!==PACK_ID)return;
const host=document.getElementById('pictures');
if(!host)return;
const section=document.createElement('section');
section.className='tuana3-pdf-panel';
section.setAttribute('aria-label','Yerel çalışma kitabı PDF görüntüleyicisi');
section.innerHTML=[
 '<div class="tuana3-pdf-controls">',
 '<button type="button" class="tuana3-upload">⤴ Ders PDF’sini seç</button>',
 '<input class="tuana3-input" type="file" accept=".pdf,application/pdf" hidden>',
 '<button type="button" class="tuana3-open" hidden>↗ Sayfayı büyüt</button>',
 '</div>',
 '<div class="tuana3-status" aria-live="polite">Soruları görmek için Arbeitsheft PDF’sini bilgisayarından seç.</div>',
 '<div class="tuana3-framebox" hidden><iframe title="Tuana 3 · Orijinal kitap sayfası" loading="lazy"></iframe></div>',
 '<div class="tuana3-privacy">PDF yalnızca bu tarayıcıda saklanır. GitHub’a yüklenmez.</div>'
].join('');
host.insertAdjacentElement('afterend',section);
const css=document.createElement('style');css.textContent=[
 '.tuana3-pdf-panel{margin:16px 0;background:#fff;border:1px solid #e1e9e2;border-radius:17px;padding:12px;box-shadow:0 6px 16px #163a2414;color:#34493a}',
 '.tuana3-pdf-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
 '.tuana3-pdf-controls button{border:1px solid #aec5b3;border-radius:10px;padding:10px 12px;background:#fff;color:#24563c;font:600 14px system-ui;cursor:pointer}',
 '.tuana3-pdf-controls button:hover{background:#f1f7f1}',
 '.tuana3-pdf-controls .tuana3-upload{background:#e8f4eb}',
 '.tuana3-status{font:13px/1.5 system-ui;color:#405647;margin:8px 0}',
 '.tuana3-framebox{height:clamp(390px,58vh,800px);background:#fff;overflow:hidden;border:1px solid #e4e9e4;border-radius:12px}',
 '.tuana3-framebox iframe{width:100%;height:100%;display:block;border:0;background:#fff}',
 '.tuana3-privacy{font:11px/1.45 system-ui;color:#8a958d;margin-top:8px}',
 '@media(max-width:900px){.tuana3-framebox{height:62vh}}'
].join('\n');
document.head.appendChild(css);
const upload=section.querySelector('.tuana3-upload'),input=section.querySelector('.tuana3-input');
const launch=section.querySelector('.tuana3-open'),status=section.querySelector('.tuana3-status');
const framebox=section.querySelector('.tuana3-framebox'),frame=section.querySelector('iframe');
let objectUrl=null,activeQ=null,dbPromise=null;
function openDb(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||new Error('Tarayıcı saklama alanı açılamadı'));
 }).catch(err=>{dbPromise=null;throw err});
 return dbPromise;
}
async function storePdf(blob){
 const db=await openDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');
  tx.objectStore(STORE).put(blob,PACK_ID);
  tx.oncomplete=resolve;
  tx.onerror=()=>reject(tx.error||new Error('PDF kaydedilemedi'));
 });
}
async function readPdf(){
 const db=await openDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(PACK_ID);
  req.onsuccess=()=>resolve(req.result||null);
  req.onerror=()=>reject(req.error||new Error('PDF bulunamadı'));
 });
}
function display(){
 if(!activeQ)return;
 const page=Number(activeQ.pdfFilePage);
 if(!Number.isInteger(page)||page<1||page>148)return;
 if(!objectUrl){
  framebox.hidden=true;launch.hidden=true;
  status.textContent='Kitap s. '+activeQ.pdfBookPage+' · PDF sayfası '+page+'. Sayfayı görmek için PDF’yi seç.';
  return;
 }
 const source=objectUrl+'#page='+page+'&zoom=page-width';
 framebox.hidden=false;launch.hidden=false;
 if(frame.getAttribute('src')!==source)frame.setAttribute('src',source);
 status.textContent='Kitap s. '+activeQ.pdfBookPage+' · PDF sayfası '+page+' · '+(activeQ.exercise||'Sorular');
 launch.onclick=()=>window.open(source,'_blank','noopener');
}
function usePdf(blob){
 if(objectUrl)URL.revokeObjectURL(objectUrl);
 objectUrl=URL.createObjectURL(blob);
 display();
}
async function validPdf(file){
 if(!file||file.size<100||file.size>140*1024*1024)throw new Error('Geçerli, 140 MB’den küçük bir PDF seç.');
 if(await file.slice(0,5).text()!=='%PDF-')throw new Error('Dosya PDF biçiminde değil.');
}
upload.addEventListener('click',()=>input.click());
input.addEventListener('change',async()=>{
 const file=input.files&&input.files[0];if(!file)return;
 status.textContent='PDF okunuyor…';
 try{
  await validPdf(file);usePdf(file);
  try{await storePdf(file);status.textContent+=' · Bu tarayıcıya kaydedildi.'}
  catch(err){status.textContent+=' · Kalıcı kayıt yapılamadı; bu oturumda kullanılabilir.';console.warn(err)}
 }catch(err){status.textContent='PDF açılamadı: '+String(err.message||err)}
 input.value='';
});
window.CheckListePdfAttachment={show(q){activeQ=q;display()}};
const initialHash=decodeURIComponent(location.hash.slice(1));
const initial=window.CHECKLIST_PACK.questions.find(q=>q.id===initialHash)||window.CHECKLIST_PACK.questions[0];
window.CheckListePdfAttachment.show(initial);
(async()=>{
 try{
  status.textContent='Önceden seçilen PDF kontrol ediliyor…';
  const file=await readPdf();
  if(file){await validPdf(file);usePdf(file)}
  else display();
 }catch(err){console.warn('Yerel PDF geri yüklenemedi:',err);display()}
})();
window.addEventListener('pagehide',()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)});
})();