/* Igor Rigged Rabbit v3.12.1
 * Original lightweight skinned GLB with baked Hop/Twist/Disco animation.
 * Load only after Igor opens; reuse Three.js via Chess3D.
 * Legacy rabbit3d.js is available as a failure fallback.
 */
(()=>{
  "use strict";
  const MODEL="models/igor-rabbit-rigged.glb?v=3.12.1";
  const LOADER="https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js";
  let assetPromise=null,active=null,serial=0;
  const load=()=>{
    if(!assetPromise){
      assetPromise=(async()=>{
        const THREE=await window.Chess3D?.load();
        if(!THREE)throw Error("Three.js unavailable");
        const {GLTFLoader}=await import(LOADER);
        const asset=await new GLTFLoader().loadAsync(MODEL);
        if(!asset.scene||!asset.animations?.length)throw Error("Incomplete rabbit GLB");
        return {THREE,asset};
      })().catch(err=>{
        console.warn("Rigged rabbit: falling back to original",err);
        assetPromise=null;
        return null;
      });
    }
    return assetPromise;
  };
  function stop(){
    serial++;
    if(active){active.stop();active=null;}
  }
  function randomPosition(w,h){
    const vw=innerWidth,vh=innerHeight;
    const obstacles=[
      document.getElementById("board")?.getBoundingClientRect(),
      document.getElementById("igorPanel")?.getBoundingClientRect()
    ].filter(Boolean);
    const xmax=Math.max(5,vw-w-8),ymax=Math.max(5,vh-h-8);
    let choice={x:xmax,y:ymax};
    for(let i=0;i<35;i++){
      const x=8+Math.random()*Math.max(0,xmax-8),y=8+Math.random()*Math.max(0,ymax-8);
      if(obstacles.every(r=>
        x+w<r.left-8||x>r.right+8||y+h<r.top-8||y>r.bottom+8
      ))return{x,y};
      if(i===0)choice={x,y};
    }
    return choice;
  }
  function spawn(THREE,asset){
    const W=Math.min(122,Math.max(90,innerWidth*.14));
    const H=Math.round(W*1.36);
    const pos=randomPosition(W,H);
    const host=document.createElement("div");
    host.setAttribute("aria-hidden","true");
    host.className="igor-rigged-rabbit";
    Object.assign(host.style,{
      position:"fixed",left:Math.round(pos.x)+"px",top:Math.round(pos.y)+"px",
      width:W+"px",height:H+"px",zIndex:"10036",pointerEvents:"none",
      opacity:"0",transition:"opacity .12s ease"
    });
    document.body.appendChild(host);
    let renderer;
    try{
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.15));
      renderer.setSize(W,H,false);
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000,0);
      renderer.domElement.style.cssText="width:100%;height:100%;display:block";
      host.appendChild(renderer.domElement);
      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(34,W/H,.1,30);
      camera.position.set(0,1.65,7.65);
      camera.lookAt(0,1.50,0);
      // Camera faces +Z. Illuminate the face directly, not mostly from the back.
      scene.add(new THREE.HemisphereLight(0xffffff,0xcdd5e7,3.0));
      scene.add(new THREE.AmbientLight(0xffffff,.75));
      const faceLight=new THREE.DirectionalLight(0xffffff,3.8);
      faceLight.position.set(0,2.5,6);scene.add(faceLight);
      const softFill=new THREE.DirectionalLight(0xd7eaff,1.4);
      softFill.position.set(-3,1.5,4);scene.add(softFill);
      const rim=new THREE.DirectionalLight(0xffffff,.35);
      rim.position.set(2,3,-2);scene.add(rim);

      // A cached, single scene instance is safe because only one celebration
      // can be active at a time. No expensive skeletal cloning is required.
      const character=asset.scene;
      scene.add(character);
      const options={
        hat:Math.random()<.35,
        scarf:Math.random()<.35,
        glasses:Math.random()<.30,
        blue:Math.random()<.26,
        item:["Carrot_","Lettuce_","Balloon_","Confetti_","None"][Math.floor(Math.random()*5)]
      };
      const recolored=new Map();
      character.traverse(obj=>{
        if(!obj.isMesh)return;
        const n=obj.name;
        if(n.startsWith("Hat_"))obj.visible=options.hat;
        else if(n.startsWith("Scarf_"))obj.visible=options.scarf;
        else if(n.startsWith("Glasses_"))obj.visible=options.glasses;
        else if(n.startsWith("Bow_"))obj.visible=!options.scarf;
        else if(/^(Carrot_|Lettuce_|Balloon_|Confetti_)/.test(n)){
          obj.visible=options.item!=="None"&&n.startsWith(options.item);
        }else obj.visible=true;
        if(options.blue&&obj.material?.color&&/^(Fur_|Ear_Outer_|Arm_|Paw_|Foot_|Tail_Base)/.test(n)){
          if(!recolored.has(obj.material))recolored.set(obj.material,obj.material.color.clone());
          // Recolor each shared fur material once, and restore its original color on exit.
          obj.material.color.setHex(0xb1ddff);
        }
      });
      const clip=asset.animations[Math.floor(Math.random()*asset.animations.length)];
      const mixer=new THREE.AnimationMixer(character);
      const headJoint=character.getObjectByName("Head");
      const leftArmJoint=character.getObjectByName("ArmL");
      const rightArmJoint=character.getObjectByName("ArmR");
      const action=mixer.clipAction(clip);
      action.setLoop(THREE.LoopOnce,1);
      action.clampWhenFinished=true;
      action.play();
      let disposed=false,raf=0,prev=performance.now(),start=prev,last=0;
      function cleanup(){
        if(disposed)return;
        disposed=true;
        cancelAnimationFrame(raf);
        mixer.stopAllAction();
        character.position.set(0,0,0);
        character.rotation.set(0,0,0);
        character.parent?.remove(character);
        for(const [m,color] of recolored.entries())m.color.copy(color);
        host.remove();
        renderer.dispose();
        if(active?.stop===cleanup)active=null;
      }
      function frame(now){
        if(disposed)return;
        const t=(now-start)/1000;
        if(t>=2.75){cleanup();return;}
        if(now-last>=33){
          const dt=Math.min((now-prev)/1000,.06);
          mixer.update(dt);
          // Deliberate world-space dancing, in addition to the embedded GLB
          // skeleton clips. The entire rabbit visibly jumps and rocks even
          // when a browser fails to animate an individual joint.
          const w=t*13;
          character.position.y=.02+Math.abs(Math.sin(w))*.30;
          character.rotation.z=Math.sin(w*.53)*.16;
          character.rotation.y=Math.sin(w*.36)*.17;
          if(headJoint)headJoint.rotation.z+=Math.sin(w*.68)*.08;
          if(leftArmJoint)leftArmJoint.rotation.z+=Math.sin(w+.2)*.16;
          if(rightArmJoint)rightArmJoint.rotation.z-=Math.sin(w+.8)*.16;
          renderer.render(scene,camera);
          last=now;prev=now;
          host.style.opacity=String(Math.min(1,t/.20,(2.75-t)/.28));
        }
        raf=requestAnimationFrame(frame);
      }
      return {start(){raf=requestAnimationFrame(frame)},stop:cleanup};
    }catch(err){
      renderer?.dispose();
      host.remove();
      throw err;
    }
  }
  async function dance(fallback){
    stop();
    const request=serial,started=performance.now();
    let fallbackHandle=null,shown=false;
    const showFallback=()=>{
      if(shown||request!==serial)return;
      shown=true;
      fallbackHandle=fallback?.();
    };
    const alarm=setTimeout(showFallback,520);
    const loaded=await load();
    clearTimeout(alarm);
    if(request!==serial)return;
    if(!loaded||performance.now()-started>1500){
      showFallback();return;
    }
    try{
      const next=spawn(loaded.THREE,loaded.asset);
      if(typeof fallbackHandle==="function")fallbackHandle();
      active=next;
      next.start();
    }catch(err){
      console.warn("Rigged rabbit scene failed",err);
      showFallback();
    }
  }
  window.IgorRiggedRabbit=Object.freeze({load,dance,stop});
})();