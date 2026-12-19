/* Eski satranç sayfaları için uyumluluk yönlendiricisi.
   Ödül modelleri yalnızca ../shared/odul-tavsan-3d.js dosyasındadır. */
(()=>{
 "use strict";
 const url=new URL("../shared/odul-tavsan-3d.js?v=3.16.0",document.currentScript?.src||document.baseURI).href;
 window.Reward3DAssetBase=url;
 let pending=null,ticket=0;
 function load(){
   if(window.Reward3DRabbit)return Promise.resolve(window.Reward3DRabbit);
   if(!pending)pending=import(url).then(()=>window.Reward3DRabbit).catch(()=>{pending=null;return null;});
   return pending;
 }
 window.Igor3DRabbit=Object.freeze({
   async dance(fallback,soundAllowed){
     const mine=++ticket;
     const api=await load();if(mine!==ticket)return;
     if(api)return api.dance(fallback,undefined,soundAllowed);
     return fallback?.();
   },
   stop(){ticket++;window.Reward3DRabbit?.stop();},
   preload(){return load().then(api=>api?.preload());}
 });
})();
