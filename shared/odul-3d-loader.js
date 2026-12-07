/* Shared Three.js loader for shared reward — v3.11.1.
   No network requests until a feature explicitly calls load().
   Later 3D features can reuse the same cached module. */
(()=>{
  "use strict";
  const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
  let pending=null;
  const load=()=>{
    if(!pending){
      pending=import(THREE_URL).catch(error=>{
        pending=null; // Allow retry after a temporary network failure.
        console.warn("Reward 3D engine could not load",error);
        return null;
      });
    }
    return pending;
  };
  window.Reward3D=Object.freeze({load});
})();
