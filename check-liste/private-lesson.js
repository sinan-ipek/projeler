/* v1.0.0 — local-only Check Liste ZIP reader and round-trip writer. No uploaded JavaScript is executed. */
(() => {
'use strict';
const $=id=>document.getElementById(id), E=new TextEncoder(), D=new TextDecoder('utf-8',{fatal:true});
const MAX=180*1024*1024; let files=null, pack=null, fileName='', started=false;
const txt=(a,b,c)=>({tr:a,de:b,en:c}[document.documentElement.lang.slice(0,2)]||a);
const status=t=>{$('privateStatus').textContent=t};
const fail=t=>{throw Error(t)};
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=crcTable[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0};
async function readZip(file){
 if(file.size>MAX)fail('ZIP çok büyük / ZIP too large');
 const u=new Uint8Array(await file.arrayBuffer()),v=new DataView(u.buffer),r16=p=>v.getUint16(p,true),r32=p=>v.getUint32(p,true);let e=-1;
 for(let p=u.length-22;p>=Math.max(0,u.length-65557);p--)if(r32(p)===0x06054b50&&p+22+r16(p+20)===u.length){e=p;break}
 if(e<0||r16(e+4)||r16(e+6)||r16(e+8)!==r16(e+10))fail('Geçersiz ZIP / Invalid ZIP');
 const count=r16(e+10),len=r32(e+12),off=r32(e+16);if(!count||count>2500||off+len!==e)fail('ZIP directory invalid');
 const out=new Map();let p=off,total=0;
 for(let i=0;i<count;i++){
  if(p+46>e||r32(p)!==0x02014b50)fail('ZIP directory damaged');
  const flag=r16(p+8),method=r16(p+10),checksum=r32(p+16),compressed=r32(p+20),plain=r32(p+24),nl=r16(p+28),xl=r16(p+30),cl=r16(p+32),loc=r32(p+42),next=p+46+nl+xl+cl;
  if(next>e||loc+30>off||r32(loc)!==0x04034b50||flag&1||![0,8].includes(method))fail('Unsupported ZIP entry');
  const name=D.decode(u.subarray(p+46,p+46+nl)); const body=loc+30+r16(loc+26)+r16(loc+28);
  if(!name||name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||out.has(name)||body+compressed>off||plain>MAX||(total+=plain)>MAX)fail('Unsafe ZIP entry');
  let data=u.slice(body,body+compressed);
  if(method===8){const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let parts=[],n=0;try{for(;;){let x=await reader.read();if(x.done)break;if((n+=x.value.length)>plain)fail('ZIP expanded beyond declared size');parts.push(x.value)}}finally{await reader.cancel().catch(()=>{})}data=new Uint8Array(await new Blob(parts).arrayBuffer())}
  if(data.length!==plain||crc(data)!==checksum)fail('ZIP checksum error');
  out.set(name,data);p=next;
 }
 if(p!==e)fail('ZIP directory mismatch');
 return out;
}
function json(name){let b=files.get(name);if(!b)fail('Eksik: '+name);return JSON.parse(D.decode(b))}
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open('check-liste-solution-boards-v1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('boards'))r.result.createObjectStore('boards')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function validateStudy(m,d){
 if(!d||typeof d.id!=='string'||!d.id.match(/^[a-zA-Z0-9_-]{1,160}$/)||d.id!==m.packId||typeof d.title!=='string'||!Array.isArray(d.questions)||!d.questions.length||d.questions.length>12000)fail('Geçersiz ders paketi / Invalid lesson pack');
 if(m.questionCount!=null&&m.questionCount!==d.questions.length)fail('Question count mismatch');
 let ids=new Set();for(const q of d.questions){if(!q||typeof q.id!=='string'||ids.has(q.id)||!(Number.isInteger(q.page)||(typeof q.page==='string'&&q.page.length<150))||typeof q.german!=='string'||typeof q.turkish!=='string')fail('Invalid question');ids.add(q.id);for(const field of ['figureImage','sourceImage','image'])if(q[field]&&!/^data:image\/(?:png|jpeg|webp|svg\+xml)[;,]/i.test(q[field])){if(typeof q[field]==='string'&&q[field].startsWith('./sets/')){const name='original/'+q[field].split('/').pop(),b=files.get(name);if(!b)fail('Missing figure');q[field]=URL.createObjectURL(new Blob([b],{type:'image/svg+xml'}))}else delete q[field]}
 if(q.privateImageFile){if(!/^[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp)$/i.test(q.privateImageFile))fail('Invalid image reference');const b=files.get('images/'+q.privateImageFile);if(!b)fail('Eksik görsel / Missing image: '+q.privateImageFile);const type=q.privateImageFile.endsWith('.png')?'image/png':q.privateImageFile.endsWith('.webp')?'image/webp':'image/jpeg';q.figureImage=URL.createObjectURL(new Blob([b],{type}));}
 }
}
function prefix(){return 'dotem-checkliste-v2:'+pack.id+':'}
async function restore(state){
 if(!state||state.version!==1)return;
 let ls=Object.entries(state.localStorage||{}),bs=Object.entries(state.boards||{}),head=prefix();
 if(ls.length+bs.length>40000||[...ls,...bs].some(([k,v])=>!k.startsWith(head)||typeof v!=='string'))fail('Invalid progress state');
 // Do not replace newer local work silently: existing device values win.
 for(const [k,v] of ls)if(localStorage.getItem(k)===null)localStorage.setItem(k,v);
 if(bs.length){const db=await openDB();await new Promise((ok,no)=>{let tx=db.transaction('boards','readwrite'),st=tx.objectStore('boards');for(const [k,v] of bs){let r=st.get(k);r.onsuccess=()=>{if(r.result===undefined)st.put(v,k)}}tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error)});db.close()}
}
async function collect(){
 await window.CheckListeBoardStorage?.flush();let ls={},boards={},head=prefix();
 for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k.startsWith(head))ls[k]=localStorage.getItem(k)}
 let db=await openDB();await new Promise((ok,no)=>{const tx=db.transaction('boards','readonly'),r=tx.objectStore('boards').openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return;if(typeof c.key==='string'&&c.key.startsWith(head)&&typeof c.value==='string')boards[c.key]=c.value;c.continue()};tx.oncomplete=ok;tx.onerror=()=>no(tx.error)});db.close();return {version:1,localStorage:ls,boards}
}
function zipWrite(map){
 let chunks=[],dir=[],off=0,central=0;
 for(const [name,b] of map){const n=E.encode(name),c=crc(b),h=new Uint8Array(30+n.length),v=new DataView(h.buffer),d=new Uint8Array(46+n.length),w=new DataView(d.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,c,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);h.set(n,30);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint32(16,c,true);w.setUint32(20,b.length,true);w.setUint32(24,b.length,true);w.setUint16(28,n.length,true);w.setUint32(42,off,true);d.set(n,46);chunks.push(h,b);dir.push(d);off+=h.length+b.length;central+=d.length}
 let end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,map.size,true);v.setUint16(10,map.size,true);v.setUint32(12,central,true);v.setUint32(16,off,true);return new Blob([...chunks,...dir,end],{type:'application/zip'})
}
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
$('privateInput').addEventListener('change',async e=>{if(started||!e.target.files[0])return;try{
 const file=e.target.files[0];fileName=file.name;status('ZIP kontrol ediliyor…');$('privateInput').disabled=true;files=await readZip(file);
 const m=files.has('lesson-manifest.json')?json('lesson-manifest.json'):files.has('manifest-v2.json')?json('manifest-v2.json'):null;if(!m||!['check-liste-private-lesson-1','check-liste-local-course-2'].includes(m.format))fail('Bir ders ZIP’i seçin; ana yedek arşivini önce açın.');
 pack=json('study.json');validateStudy(m,pack);if(files.has('state.json'))await restore(json('state.json'));
 window.CHECKLIST_PACK=pack;if(pack.localSolutions)window.TUANA2_SOLUTIONS=pack.localSolutions;
 $('lessonName').textContent=pack.title;$('setTitle').textContent=pack.title;
 // Generic document title stays free of personal data.
 document.title='Liste · Yerel ders';await load('./private-app.js?v=1.0.0');await load('./pdf-export.js?v=1.44.39');await load('./floating-questions.js?v=1.44.24');
 started=true;$('privateGate').hidden=true;$('privateSave').hidden=false;$('privateSave').disabled=false;
 }catch(err){status(String(err.message||err));$('privateInput').disabled=false;$('privateInput').value='';}
});
$('privateSave').addEventListener('click',async()=>{if(!started)return;let button=$('privateSave');button.disabled=true;let handle;
 try{
  if('showSaveFilePicker' in window)try{handle=await showSaveFilePicker({suggestedName:fileName,types:[{description:'ZIP',accept:{'application/zip':['.zip']}}]})}catch(e){if(e.name==='AbortError')return;if(e.name!=='SecurityError'&&e.name!=='NotAllowedError')throw e}
  files.set('state.json',E.encode(JSON.stringify(await collect())));const blob=zipWrite(files);
  if(handle){const writable=await handle.createWritable();await writable.write(blob);await writable.close()}else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fileName;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  $('exportStatus').textContent=txt('ZIP kaydedildi.','ZIP gespeichert.','ZIP saved.');
 }catch(err){$('exportStatus').textContent=String(err.message||err)}finally{button.disabled=false}
});
})();
