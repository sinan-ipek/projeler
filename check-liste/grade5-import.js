/* Check Liste: private, incremental grade-5 ZIP importer. No uploaded script is executed. */
(function(){
 'use strict';
 const auxiliary=document.currentScript?.dataset.auxiliary==='true';
 const ID=auxiliary?'grade5-yardimci':'lambacher-schweizer-5-nrw',DB='check-liste-private-figures-v1',STORE='files',KEY=ID+':__study__.json';
 const MAX_ZIP=160*1024*1024,MAX_CARDS=30000;
 const decoder=new TextDecoder('utf-8',{fatal:true});
 const fail=msg=>{throw new Error(msg);};
 function parseZip(buffer){
  const bytes=new Uint8Array(buffer),v=new DataView(buffer),len=bytes.length;
  const r16=p=>v.getUint16(p,true),r32=p=>v.getUint32(p,true);
  let end=-1;
  for(let p=len-22;p>=Math.max(0,len-65557);p--){
   if(r32(p)===0x06054b50 && p+22+r16(p+20)===len){end=p;break;}
  }
  if(end<0)fail('Geçerli ZIP son kaydı bulunamadı.');
  const n=r16(end+10),size=r32(end+12),off=r32(end+16);
  if(n<1||n>10000||r16(end+8)!==n||r16(end+4)||r16(end+6)||off+size>end)
   fail('ZIP dizini geçersiz veya desteklenmiyor.');
  const entries=new Map();let pos=off,total=0;
  for(let i=0;i<n;i++){
   if(pos+46>len||r32(pos)!==0x02014b50)fail('ZIP dizini okunamadı.');
   const method=r16(pos+10),flags=r16(pos+8),compressed=r32(pos+20),plain=r32(pos+24);
   const nameLength=r16(pos+28),extra=r16(pos+30),comment=r16(pos+32),local=r32(pos+42);
   const next=pos+46+nameLength+extra+comment;
   if(next>len||local+30>len||r32(local)!==0x04034b50)fail('ZIP kaydı bozuk.');
   if(method!==0||plain!==compressed||flags&1)fail('STORE biçiminde hazırlanmış ZIP paketini seç.');
   const name=decoder.decode(bytes.subarray(pos+46,pos+46+nameLength));
   const body=local+30+r16(local+26)+r16(local+28);
   if(body+plain>off||body<local+30||entries.has(name)||r16(local+8)!==method||r16(local+6)&1||decoder.decode(bytes.subarray(local+30,local+30+r16(local+26)))!==name)fail('ZIP içinde geçersiz dosya kaydı.');
   if(name.startsWith('images/')){
    total+=plain;if(plain>16*1024*1024||total>120*1024*1024)fail('Görseller çok büyük.');
   }
   entries.set(name,{name,start:body,length:plain});
   pos=next;
  }
  if(pos!==off+size)fail('ZIP merkezi dizini eksik.');
  const read=name=>{const e=entries.get(name);return e?bytes.subarray(e.start,e.start+e.length):null;};
  const manifests=[];
  for(const name of ['manifest.json','manifest-v2.json']){
   const raw=read(name);if(!raw)continue;
   if(raw.length>16384)fail('Paket tanımı çok büyük.');
   let m;try{m=JSON.parse(decoder.decode(raw));}catch{fail('Paket tanımı bozuk.');}
   if(!m||m.packId!==ID||!['check-liste-local-course-1','check-liste-local-course-2'].includes(m.format))fail('Bu ZIP 5. sınıf paketi değil.');
   manifests.push(m);
  }
  for(const name of entries.keys()){
   if(!['study.json','inventory.json','issues.json','manifest.json','manifest-v2.json','images/'].includes(name)&&!/^images\/[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp)$/i.test(name)&&!(/^[a-zA-Z0-9_.-]+\.(?:txt|md|json)$/i.test(name)))fail('Desteklenmeyen ZIP kaydı: '+name);
  }
  const images=[];
  for(const [name,e] of entries){
   if(!name.startsWith('images/')||name==='images/')continue;
   const filename=name.slice(7);
   if(!/^[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp)$/i.test(filename))fail('Geçersiz görsel dosyası adı.');
   const head=read(name),x=head[0],y=head[1],ext=filename.split('.').pop().toLowerCase();
   if(!head.length||ext==='png'&&!(x===137&&y===80)||
     (ext==='jpg'||ext==='jpeg')&&!(x===255&&y===216)||
     ext==='webp'&&!(x===82&&y===73))fail('Görsel bozuk: '+filename);
   images.push({filename,entry:e});
  }
  for(const m of manifests){if(m.mediaCount!==undefined&&m.mediaCount!==images.length)fail('Görsel sayısı uyuşmuyor.');}
  return {buffer,bytes,entries,images,read,manifests};
 }

 function normalizeSolution(v){
  if(v===undefined||v===null)return '';
  if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')return String(v);
  if(Array.isArray(v))return v.map(normalizeSolution).join('\n');
  return Object.entries(v).map(([k,x])=>k+': '+normalizeSolution(x).replace(/\n/g,', ')).join('\n');
 }
 function readPart(buffer){
  if(buffer.byteLength<100||buffer.byteLength>MAX_ZIP)fail('Geçerli ZIP dosyası seç.');
  const zip=parseZip(buffer),raw=zip.read('study.json');
  if(!raw||raw.length>32*1024*1024)fail('Çalışma verisi bulunamadı veya çok büyük.');
  const study=JSON.parse(decoder.decode(raw));
  if(!study||study.id!==ID||!Array.isArray(study.questions)||!study.questions.length||study.questions.length>MAX_CARDS)fail('Bu ZIP 5. sınıf çalışma paketi değil.');
  const names=new Set(zip.images.map(x=>x.filename)),ids=new Set(),refs=new Set();
  const questions=study.questions.map(q=>{
   if(!q||typeof q.id!=='string'||!(auxiliary?/^5Y-[a-zA-Z0-9_.-]+$/:/^ls5-[a-zA-Z0-9_.-]+$/).test(q.id)||ids.has(q.id)||!Number.isInteger(q.page)||q.page<1||q.page>1000||typeof q.german!=='string'||typeof q.turkish!=='string'||typeof q.number!=='string'&&typeof q.number!=='number')fail('Geçersiz veya çift soru kimliği.');
   ids.add(q.id);
   // Copy only fields used by the shared renderer. Never accept remote image URLs or executable data.
   const card={id:q.id,page:q.page,number:String(q.number),kind:String(q.kind||'exercise'),german:q.german,turkish:q.turkish};
   const solution=normalizeSolution(q.solution??q.explainedSolution??q.answer);
   if(solution)card.solution=solution;
   if(q.sourcePhotoId)card.sourcePhotoId=String(q.sourcePhotoId);
   if(q.sourceFile)card.sourceFile=String(q.sourceFile);
   if(q.star===true)card.star=true;if(q.plus===true)card.plus=true;
   if(q.privateImageFile){
    const file=String(q.privateImageFile).replace(/^images\//,'');
    if(!names.has(file))fail('Eksik görsel: '+file);
    refs.add(file);card.privateImageFile=file;
   }
   return card;
  });
  for(const m of zip.manifests){if(m.questionCount!==undefined&&m.questionCount!==questions.length)fail('Soru sayısı uyuşmuyor.');}
  if(refs.size!==names.size)fail('ZIP içindeki görseller ile soru referansları uyuşmuyor.');
  return {questions,images:zip.images.map(x=>({name:x.filename,data:zip.read('images/'+x.filename)}))};
 }
 function merge(old,parts){
  const cards=new Map((old?.questions||[]).map(q=>[q.id,q]));
  for(const part of parts)for(const card of part.questions)cards.set(card.id,card);
  if(cards.size>MAX_CARDS)fail('Çok fazla soru.');
  // Stable sort preserves the original exercise order within each page.
  return {id:ID,grade:5,title:auxiliary?'5. sınıf yardımcı':'5. sınıf · Lambacher Schweizer',questions:[...cards.values()].sort((a,b)=>a.page-b.page)};
 }
 function openDB(){
  return new Promise((resolve,reject)=>{
   if(!('indexedDB' in window))return reject(Error('Tarayıcı yerel depolamayı desteklemiyor.'));
   const r=indexedDB.open(DB,1);
   r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
 }
 function get(db,key){return new Promise((resolve,reject)=>{const r=db.transaction(STORE,'readonly').objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);});}
 async function hasStudy(){const db=await openDB();try{return !!await get(db,KEY)}finally{db.close()}}
 async function importFiles(files,progress){
  if(!files.length||files.length>150||files.reduce((s,f)=>s+f.size,0)>MAX_ZIP)fail('ZIP seçimi çok büyük.');
  const parts=[];
  for(const f of files){if(!/\.zip$/i.test(f.name))fail('Yalnız ZIP dosyası seç.');progress?.(f.name+' kontrol ediliyor…');parts.push(readPart(await f.arrayBuffer()));}
  const save=async()=>{
   const db=await openDB();
   try{
    const previous=await get(db,KEY),old=previous?JSON.parse(await previous.text()):null;
    if(old&&(old.id!==ID||!Array.isArray(old.questions)))fail('Önceki yerel paket okunamadı.');
    const study=merge(old,parts);
    const images=new Map();for(const part of parts)for(const img of part.images)images.set(img.name,img.data);
    progress?.(study.questions.length+' kart kaydediliyor…');
    await new Promise((resolve,reject)=>{
     const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);
     tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('Kayıt hatası'));tx.onabort=()=>reject(tx.error||Error('Kayıt iptal edildi'));
     for(const [name,data] of images){const ext=name.split('.').pop().toLowerCase();store.put(new Blob([data],{type:ext==='png'?'image/png':ext==='webp'?'image/webp':'image/jpeg'}),ID+':'+name);}
     store.put(new Blob([JSON.stringify(study)],{type:'application/json'}),KEY);
    });
    return {questions:study.questions.length,added:study.questions.length-(old?.questions?.length||0)};
   }finally{db.close()}
  };
  return window.navigator?.locks?window.navigator.locks.request(ID,save):save();
 }
 window[auxiliary?'CheckListeGrade5Aux':'CheckListeGrade5']=Object.freeze({importFiles,hasStudy});
 const $=id=>document.getElementById(auxiliary?id.replace(/^grade5/,'grade5Aux'):id);
 const choice=$('grade5Choice');if(!choice)return;
 const toggle=$('grade5Toggle'),menu=$('grade5Menu'),upload=$('grade5Upload'),input=$('grade5File'),start=$('grade5Start'),status=$('grade5Status'),language=$('language');
 const labels={tr:['5. sınıf','Çalışmayı aç','ZIP yükle / ekle','Yükleniyor…','Yüklenemedi: ',' kart hazır.'],de:['5. Klasse','Übungen öffnen','ZIP hinzufügen','Wird geladen…','Fehler: ',' Aufgaben bereit.'],en:['Grade 5','Open exercises','Add ZIP files','Loading…','Could not upload: ',' cards ready.']};
 const t=()=>labels[language.value]||labels.tr;
 const translate=()=>{toggle.textContent=auxiliary?({tr:'5. sınıf yardımcı',de:'5. Klasse Übungsbuch',en:'Grade 5 workbook'}[language.value]||'5. sınıf yardımcı'):t()[0];start.textContent=t()[1];upload.textContent=t()[2];};
 translate();language.addEventListener('change',translate);
 function show(on){menu.hidden=!on;toggle.setAttribute('aria-expanded',String(on));}
 toggle.addEventListener('click',()=>show(menu.hidden));
 document.addEventListener('click',e=>{if(!choice.contains(e.target))show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);toggle.focus()}});
 async function refresh(){try{start.hidden=!await hasStudy()}catch{start.hidden=true}}
 void refresh();
 upload.addEventListener('click',()=>input.click());
 input.addEventListener('change',async()=>{
  const files=[...input.files];if(!files.length)return;
  upload.disabled=true;status.textContent=t()[3];
  try{const r=await importFiles(files,msg=>status.textContent=msg);status.textContent=r.questions+t()[5];await refresh();location.assign('./lesson.html?set='+(auxiliary?'grade5-yardimci':'lambacher-5'))}
  catch(e){status.textContent=t()[4]+(e.message||e)}
  finally{upload.disabled=false;input.value='';void refresh()}
 });
})();
