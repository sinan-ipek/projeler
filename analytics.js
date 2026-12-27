/* v1.1.0 — GoatCounter paused; common legal panel loader. */
(() => {
  'use strict';
  window.SI_ANALYTICS={code:'',ready:false,paused:true};
  function init(){
    if(document.getElementById('si-legal-loader')||document.getElementById('si-legal-root'))return;
    const script=document.createElement('script');
    script.id='si-legal-loader';
    script.src='/projeler/legal-panel.js?v=1.1.0';
    script.async=true;
    document.head.appendChild(script);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
