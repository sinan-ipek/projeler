/* Miray 3 · v1.44.62 · standard Check Liste drawing and PDF engine. */
(function(){'use strict';
const status=document.getElementById('exportStatus');
function load(src){return new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(new Error(src+' yüklenemedi'));document.head.appendChild(s)})}
(async()=>{try{
 await load('./sets/miray-3/data.js?v=1.44.62');
 const p=window.CHECKLIST_PACK;
 if(!p||p.id!=='miray-3-rationale-zahlen-trainingsblatt-s6-2026'||!Array.isArray(p.questions)||p.questions.length!==11)throw new Error('Miray 3 soruları doğrulanamadı');
 await load('./app.js?v=1.44.46');
 await load('./pdf-export.js?v=1.44.39');
}catch(err){console.error(err);if(status)status.textContent='Miray 3 açılamadı: '+String(err.message||err);const m=document.getElementById('menu');if(m)m.textContent='Sorular yüklenemedi.'}})();
})();
