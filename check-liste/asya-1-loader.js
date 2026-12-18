/* Asya 1 · v1.44.61 · standard Check Liste board and PDF tools */
(function(){'use strict';
const status=document.getElementById('exportStatus');
function load(src){return new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(new Error(src+' yüklenemedi'));document.head.appendChild(s)})}
(async()=>{try{
 await load('./sets/asya-1/data.js?v=1.44.61');
 const p=window.CHECKLIST_PACK;
 if(!p||p.id!=='asya-1-terme-seite89-2026'||!Array.isArray(p.questions)||p.questions.length!==25)throw new Error('Asya 1 soruları doğrulanamadı');
 await load('./app.js?v=1.44.46');
 await load('./pdf-export.js?v=1.44.39');
}catch(err){console.error(err);if(status)status.textContent='Asya 1 açılamadı: '+String(err.message||err);const m=document.getElementById('menu');if(m)m.textContent='Sorular yüklenemedi.'}})();
})();
