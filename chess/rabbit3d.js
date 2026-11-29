/* Igor 3D Rabbit v3.11.0 — small articulated Three.js character.
   Three.js is loaded only once, in idle time; 3D work runs only during success.
   The SVG rabbit remains the fallback if WebGL/CDN is unavailable. */
(()=>{
  "use strict";
  const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
  let threePromise=null, session=null, ticket=0;
  const preload=()=> {
    if(!threePromise)threePromise=import(THREE_URL).catch(()=>null);
    return threePromise;
  };
  function stop(){
    ticket++;
    if(session){session.stop();session=null;}
  }
  async function dance(fallback){
    stop();
    const mine=ticket;
    let fallbackHandle=null;
    let fallbackShown=false;
    const showFallback=()=>{
      if(!fallbackShown&&ticket===mine){fallbackShown=true;fallbackHandle=fallback?.();}
    };
    let fallbackTimer=setTimeout(showFallback,350);
    const THREE=await preload();
    clearTimeout(fallbackTimer);
    if(mine!==ticket)return;
    if(!THREE || !document.createElement("canvas").getContext("webgl")){
      showFallback();
      return;
    }
    // On slow networks SVG may already be playing. Never allocate a new GPU
    // context when the audio/celebration has almost finished.
    if(performance.now()-startedAt>1500){return;}
    try{
      session=create(THREE);
      if(typeof fallbackHandle==="function")fallbackHandle();
      session.start();
    }catch(e){
      console.warn("Igor 3D rabbit unavailable",e);
      session?.stop();session=null;
      showFallback();
    }
  }
  let startedAt=0;
  const api={dance(fallback){startedAt=performance.now();return dance(fallback)},stop,preload};
  window.Igor3DRabbit=api;
  if("requestIdleCallback" in window)requestIdleCallback(()=>preload(),{timeout:3000});
  else window.addEventListener("load",()=>setTimeout(preload,650),{once:true});

  function create(T){
    const wrap=document.createElement("div");
    wrap.className="igor-3d-rabbit";
    wrap.setAttribute("aria-hidden","true");
    Object.assign(wrap.style,{
      position:"fixed",right:"clamp(7px,4vw,72px)",bottom:"clamp(10px,4vh,55px)",
      width:"114px",height:"152px",pointerEvents:"none",zIndex:"10036",
      opacity:"0",transition:"opacity .16s ease"
    });
    document.body.appendChild(wrap);
    const renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
    renderer.setSize(114,152,false);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.setClearColor(0x000000,0);
    renderer.domElement.style.cssText="width:100%;height:100%;display:block";
    wrap.appendChild(renderer.domElement);
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(32,114/152,.1,40);
    camera.position.set(0,1.65,7.8);
    camera.lookAt(0,1.34,0);
    scene.add(new T.HemisphereLight(0xffffff,0xa89a9a,2.2));
    const key=new T.DirectionalLight(0xffffff,2.5);
    key.position.set(-2,5,5);scene.add(key);
    const fill=new T.DirectionalLight(0xa9d6ff,.8);
    fill.position.set(3,2,2);scene.add(fill);
    const mat=(color,roughness=.75)=>new T.MeshStandardMaterial({color,roughness,metalness:0});
    const white=mat(0xf5f1ed),belly=mat(0xfffbf6),pink=mat(0xf3a2b7),pinkDark=mat(0xda668b),ink=mat(0x25202a,.35),shine=mat(0xffffff,.25);
    const bow=mat(0xf04c80),gold=mat(0xffd34e,.4),blue=mat(0x5ac7f5);
    const sphere=new T.SphereGeometry(1,12,9);
    const root=new T.Group();scene.add(root);
    function ell(parent,m,x,y,z,sx,sy,sz){
      const mesh=new T.Mesh(sphere,m);
      mesh.position.set(x,y,z);
      mesh.scale.set(sx,sy,sz);
      parent.add(mesh);return mesh;
    }
    // Joint hierarchy: pivot groups control ears, arms, feet and tail.
    ell(root,white,0,1.08,0,.57,.68,.39);
    ell(root,belly,0,1.07,.28,.40,.48,.17);
    ell(root,white,0,2.09,0,.59,.56,.48);
    ell(root,belly,-.19,1.96,.416,.23,.19,.09);
    ell(root,belly,.19,1.96,.416,.23,.19,.09);
    const leftEar=new T.Group(),rightEar=new T.Group();
    leftEar.position.set(-.31,2.46,0);
    rightEar.position.set(.31,2.46,0);
    root.add(leftEar,rightEar);
    ell(leftEar,white,0,.43,0,.19,.55,.12);
    ell(leftEar,pink,0,.46,.1,.105,.40,.046);
    ell(rightEar,white,0,.43,0,.19,.55,.12);
    ell(rightEar,pink,0,.46,.1,.105,.40,.046);
    for(const x of [-.23,.23]){
      ell(root,ink,x,2.16,.442,.075,.105,.04);
      ell(root,shine,x-.025,2.2,.475,.022,.028,.018);
      ell(root,pink,x*1.45,1.93,.401,.125,.065,.025);
    }
    ell(root,pink,0,2.00,.48,.115,.075,.068);
    ell(root,ink,0,1.915,.493,.035,.04,.018);
    const mouthMat=mat(0x73565e);
    ell(root,mouthMat,-.095,1.85,.435,.09,.025,.014);
    ell(root,mouthMat,.095,1.85,.435,.09,.025,.014);
    // Bowtie: separate 3-D mesh lobes and a gold button.
    const leftBow=ell(root,bow,-.17,1.60,.41,.21,.12,.075);
    leftBow.rotation.z=-.25;
    const rightBow=ell(root,bow,.17,1.60,.41,.21,.12,.075);
    rightBow.rotation.z=.25;
    ell(root,gold,0,1.60,.485,.075,.075,.045);
    const leftArm=new T.Group(),rightArm=new T.Group();
    leftArm.position.set(-.5,1.52,0);
    rightArm.position.set(.5,1.52,0);
    root.add(leftArm,rightArm);
    ell(leftArm,white,-.18,-.2,0,.19,.35,.20).rotation.z=-.28;
    ell(rightArm,white,.18,-.2,0,.19,.35,.20).rotation.z=.28;
    const leftFoot=new T.Group(),rightFoot=new T.Group();
    leftFoot.position.set(-.32,.60,.07);
    rightFoot.position.set(.32,.60,.07);
    root.add(leftFoot,rightFoot);
    ell(leftFoot,white,0,-.27,.25,.27,.25,.40);
    ell(rightFoot,white,0,-.27,.25,.27,.25,.40);
    ell(leftFoot,pink,0,-.4,.53,.16,.06,.03);
    ell(rightFoot,pink,0,-.4,.53,.16,.06,.03);
    const tail=new T.Group();root.add(tail);
    tail.position.set(.45,.97,-.31);
    ell(tail,white,.06,0,0,.26,.23,.25);
    const wand=new T.Group();
    wand.position.set(.27,-.42,.12);
    rightArm.add(wand);
    const stick=new T.Mesh(new T.CylinderGeometry(.035,.035,.55,6),gold);
    stick.position.y=.3;stick.rotation.z=-.4;wand.add(stick);
    ell(wand,blue,-.1,.61,0,.10,.10,.1);
    const confetti=[];
    for(let i=0;i<7;i++){
      const m=mat([0xffd052,0xff8ab2,0x81e3ff,0x9af2be,0xb4a2fc][i%5]);
      const p=ell(wand,m,Math.sin(i*2.4)*.25,.65+(i%3)*.15,Math.cos(i)*.1,.045,.06,.04);
      confetti.push(p);
    }
    const mode=Math.floor(Math.random()*3);
    const beginning=performance.now();
    let raf=0,stopped=false,lastRender=0;
    function stop(){
      if(stopped)return;
      stopped=true;
      cancelAnimationFrame(raf);
      wrap.remove();
      renderer.dispose();
      sphere.dispose();
      const mats=[white,belly,pink,pinkDark,ink,shine,bow,gold,blue,mouthMat];
      confetti.forEach(p=>{if(!mats.includes(p.material))p.material.dispose();});
      mats.forEach(m=>m.dispose());
      if(session?.stop===stop)session=null;
    }
    function frame(now){
      if(stopped)return;
      const t=(now-beginning)/1000;
      if(t>=2.75){stop();return;}
      if(now-lastRender<32){raf=requestAnimationFrame(frame);return;}
      lastRender=now;
      if(t<.2)wrap.style.opacity=String(Math.min(1,t/.2));
      else if(t>2.45)wrap.style.opacity=String(Math.max(0,(2.75-t)/.3));
      else wrap.style.opacity="1";
      const wave=t*14;
      if(mode===0){
        root.position.y=Math.abs(Math.sin(wave))*.27;
        root.rotation.z=Math.sin(wave*.5)*.20;
        root.rotation.y=Math.sin(wave*.5)*.17;
      } else if(mode===1){
        root.position.y=Math.abs(Math.sin(wave*.8))*.16;
        root.rotation.y=Math.sin(wave*.65)*.58;
        root.rotation.z=Math.sin(wave*.55)*.16;
      }else{
        root.position.y=Math.abs(Math.sin(wave*1.1))*.21;
        root.rotation.y=Math.sin(wave*.37)*.30;
        root.rotation.z=Math.sin(wave*.75)*.22;
      }
      leftEar.rotation.z=-.10+Math.sin(wave*.72)*.27;
      rightEar.rotation.z=.10-Math.sin(wave*.82)*.24;
      leftArm.rotation.z=Math.sin(wave)*.75-.28;
      rightArm.rotation.z=-Math.sin(wave+.7)*.72+.33;
      leftFoot.rotation.x=Math.sin(wave)*.5;
      rightFoot.rotation.x=Math.sin(wave+Math.PI)*.5;
      tail.rotation.y=Math.sin(wave*1.2)*.3;
      confetti.forEach((p,i)=>p.position.y=.64+(i%3)*.13+Math.sin(wave+i)*.075);
      renderer.render(scene,camera);
      raf=requestAnimationFrame(frame);
    }
    return {start(){raf=requestAnimationFrame(frame)},stop};
  }
})();
