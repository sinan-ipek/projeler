/* Asena 1 · v1.44.58 · Dedicated cache-safe entry, common board engine. */
(function(){'use strict';
const status=document.getElementById('exportStatus');
function load(src){return new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(new Error(src+' yüklenemedi'));document.head.appendChild(s)})}
(async()=>{try{
 await load('./sets/asena-1/data.js?v=1.44.58');
 const p=window.CHECKLIST_PACK;
 if(!p||p.id!=='asena-1-prozentrechnung-aufgaben-5-6-2026'||!Array.isArray(p.questions)||p.questions.length!==4)throw new Error('Asena 1 soruları doğrulanamadı');
 await load('./app.js?v=1.44.46');
 await load('./pdf-export.js?v=1.44.39');
}catch(err){console.error(err);if(status)status.textContent='Asena 1 açılamadı: '+String(err.message||err);const m=document.getElementById('menu');if(m)m.textContent='Sorular yüklenemedi.'}})();
})();
