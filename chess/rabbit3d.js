/* Igor 3D Rabbit v3.11.6 — randomized location, wardrobe and hand props.
   Shared Chess3D loader starts only when a feature requests 3D.
   3D work runs only during success; SVG remains the fallback. */
(()=>{
  "use strict";
  let session=null, ticket=0, lastCar=-1;
  const preload=()=>window.Chess3D?.load()??Promise.resolve(null);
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
    if(!THREE){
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
  function create(T){
    const cfg={
      blue:Math.random()<.25,
      hat:Math.random()<.36,
      scarf:Math.random()<.36,
      glasses:Math.random()<.32,
      item:["lettuce","carrot","balloon","flag","confetti","none"][Math.floor(Math.random()*6)],
      dance:Math.floor(Math.random()*3)
    };
    const driving=Math.random()<.15;
    const W=driving?Math.min(480,innerWidth-16):102,H=driving?Math.min(300,innerHeight-16):136;
    const viewportW=window.innerWidth,viewportH=window.innerHeight;
    const board=document.getElementById("board")?.getBoundingClientRect();
    const rand=(lo,hi)=>lo+Math.random()*Math.max(0,hi-lo);
    const overlaps=(x,y)=>board &&
      x<W+board.right+12&&x+W>board.left-12 &&
      y<H+board.bottom+12&&y+H>board.top-12;
    let px=Math.max(8,viewportW-W-14),py=Math.max(8,viewportH-H-20);
    const leftMax=Math.max(8,viewportW-W-8),topMax=Math.max(8,viewportH-H-8);
    for(let attempt=0;attempt<30;attempt++){
      const x=rand(8,leftMax),y=rand(8,topMax);
      if(!overlaps(x,y)){px=x;py=y;break;}
    }
    const wrap=document.createElement("div");
    wrap.className="igor-3d-rabbit";
    wrap.setAttribute("aria-hidden","true");
    Object.assign(wrap.style,{
      position:"fixed",left:Math.round(px)+"px",top:Math.round(py)+"px",
      width:W+"px",height:H+"px",pointerEvents:"none",zIndex:"10036",
      opacity:"0",transition:"opacity .16s ease"
    });
    document.body.appendChild(wrap);
    const renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
    renderer.setSize(W,H,false);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.setClearColor(0x000000,0);
    renderer.domElement.style.cssText="width:100%;height:100%;display:block";
    wrap.appendChild(renderer.domElement);
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(32,W/H,.1,40);
    camera.position.set(0,driving?3.5:1.65,driving?10:7.8);
    camera.lookAt(0,1.34,0);
    scene.add(new T.HemisphereLight(0xffffff,0xa89a9a,2.2));
    const key=new T.DirectionalLight(0xffffff,2.5);
    key.position.set(-2,5,5);scene.add(key);
    const fill=new T.DirectionalLight(0xa9d6ff,.8);
    fill.position.set(3,2,2);scene.add(fill);
    const materials=[];
    const mat=(color,roughness=.75)=>{
      const material=new T.MeshStandardMaterial({color,roughness,metalness:0});
      materials.push(material);return material;
    };
    const white=mat(cfg.blue?0xbadfff:0xf5f1ed),
      belly=mat(cfg.blue?0xf0f9ff:0xfffbf6),
      pink=mat(0xf3a2b7),pinkDark=mat(0xda668b),
      ink=mat(0x25202a,.35),shine=mat(0xffffff,.25);
    const bow=mat(0xf04c80),gold=mat(0xffd34e,.4),blue=mat(0x5ac7f5);
    const green=mat(0x79c95a),greenDark=mat(0x379b48),orange=mat(0xfa8e39),
      red=mat(0xff6c99),purple=mat(0x9d89ec),glass=mat(0x575963);
    const scarfMat=mat(cfg.blue?0xf4b262:0x70bff4),
      hatMat=mat(cfg.blue?0x555caf:0x615967);
    const geometries=[];
    const sphere=new T.SphereGeometry(1,12,9);geometries.push(sphere);
    function geom(shape){geometries.push(shape);return shape;}
    function mesh(parent,geometry,material,x,y,z,sx,sy,sz){
      const obj=new T.Mesh(geometry,material);
      obj.position.set(x,y,z);
      obj.scale.set(sx,sy,sz);
      parent.add(obj);return obj;
    }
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
    if(cfg.scarf){
      ell(root,scarfMat,0,1.60,.33,.45,.115,.22);
      const strip=ell(root,scarfMat,.15,1.40,.40,.11,.27,.07);
      strip.rotation.z=-.14;
    }else{
      const leftBow=ell(root,bow,-.17,1.60,.41,.21,.12,.075);
      leftBow.rotation.z=-.25;
      const rightBow=ell(root,bow,.17,1.60,.41,.21,.12,.075);
      rightBow.rotation.z=.25;
      ell(root,gold,0,1.60,.485,.075,.075,.045);
    }
    if(cfg.hat){
      const hat=new T.Group();hat.position.set(0,2.64,0);root.add(hat);
      mesh(hat,geom(new T.CylinderGeometry(.49,.49,.065,12)),hatMat,0,0,0,1,1,1);
      mesh(hat,geom(new T.CylinderGeometry(.28,.30,.36,12)),hatMat,0,.20,0,1,1,1);
      mesh(hat,geom(new T.CylinderGeometry(.305,.305,.055,12)),gold,0,.095,0,1,1,1);
    }
    if(cfg.glasses){
      const circle=geom(new T.TorusGeometry(.16,.035,6,16));
      for(const x of [-.23,.23]){
        mesh(root,circle,glass,x,2.14,.49,1,1,1);
      }
      mesh(root,geom(new T.CylinderGeometry(.027,.027,.18,6)),glass,0,2.14,.50,1,1,1).rotation.z=Math.PI/2;
    }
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
    // Small low-poly accessories are made only for the current celebration.
    const handProp=new T.Group();
    handProp.position.set(.27,-.42,.12);rightArm.add(handProp);
    const confetti=[];
    let flagCloth=null;
    if(cfg.item==="carrot"){
      const carrot=mesh(handProp,geom(new T.ConeGeometry(.11,.57,9)),orange,0,.34,0,1,1,1);
      carrot.rotation.z=Math.PI-.32;
      for(let i=0;i<3;i++){
        const leaf=ell(handProp,i%2?greenDark:green,(i-1)*.075,.65,0,.055,.22,.04);
        leaf.rotation.z=(i-1)*.36;
      }
    }else if(cfg.item==="lettuce"){
      for(let i=0;i<7;i++){
        const angle=2*Math.PI*i/7;
        const leaf=ell(handProp,i%2?green:greenDark,Math.cos(angle)*.12,.28+Math.sin(angle)*.11,Math.sin(angle)*.08,.15,.19,.09);
        leaf.rotation.z=Math.cos(angle)*.7;
      }
      ell(handProp,green,0,.28,0,.16,.16,.14);
    }else if(cfg.item==="balloon"){
      mesh(handProp,geom(new T.CylinderGeometry(.012,.012,1.05,6)),glass,.10,.59,0,1,1,1).rotation.z=-.10;
      ell(handProp,[blue,red,purple][Math.floor(Math.random()*3)],.16,1.16,0,.28,.38,.26);
      ell(handProp,gold,.16,.77,0,.06,.06,.05);
    }else if(cfg.item==="flag"){
      // A lightweight double-sided, red-and-gold chess celebration flag.
      // The flag rotates gently on its pole while the rabbit dances.
      mesh(handProp,geom(new T.CylinderGeometry(.018,.018,1.02,6)),glass,0,.50,0,1,1,1);
      ell(handProp,gold,0,1.02,0,.045,.045,.045);
      flagCloth=new T.Group();
      flagCloth.position.set(0,.94,.035);
      handProp.add(flagCloth);
      const patchGeometry=geom(new T.PlaneGeometry(.165,.16));
      for(let row=0;row<2;row++)for(let col=0;col<3;col++){
        const patch=new T.Mesh(patchGeometry,(row+col)%2===0?red:gold);
        patch.position.set(.09+col*.16,-.095-row*.16,0);
        patch.material.side=T.DoubleSide;
        flagCloth.add(patch);
      }
    }else if(cfg.item==="confetti"){
      const stick=mesh(handProp,geom(new T.CylinderGeometry(.035,.035,.55,6)),gold,0,.3,0,1,1,1);
      stick.rotation.z=-.4;
      ell(handProp,blue,-.10,.61,0,.10,.10,.10);
      for(let i=0;i<7;i++){
        const p=ell(handProp,mat([0xffd052,0xff8ab2,0x81e3ff,0x9af2be,0xb4a2fc][i%5]),
          Math.sin(i*2.4)*.25,.65+(i%3)*.15,Math.cos(i)*.1,.045,.06,.04);
        confetti.push(p);
      }
    }
    const car=new T.Group();
    const wheels=[];
    if(driving){
      const colors=[0xffd000,0xe52329,0xff7900,0x68d52b,0x1767dd,0x853cc8,0x151515,0xffffff];
      lastCar=(lastCar+1+Math.floor(Math.random()*(colors.length-1)))%colors.length;
      const paint=mat(colors[lastCar],.23), rubber=mat(0x171717), metal=mat(0x999999,.3), windowMat=mat(0x243b4c,.18);
      const box=geom(new T.BoxGeometry(1,1,1));
      function wedge(points,width,material){
        const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
        const g=geom(new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false}));g.translate(0,0,-width/2);
        return mesh(car,g,material,0,0,0,1,1,1);
      }
      wedge([[-1.95,.36],[-1.8,.78],[-.65,.91],[.65,.83],[1.98,.49],[1.9,.30]],1.45,paint);
      wedge([[-.95,.85],[-.48,1.38],[.38,1.38],[1.03,.82]],1.08,windowMat);
      wedge([[-.52,1.38],[.38,1.38],[.48,1.43],[-.48,1.43]],1.12,paint);
      for(const x of [-1.25,1.25])for(const z of [-.76,.76]){
        const w=new T.Group();w.position.set(x,.39,z);car.add(w);wheels.push(w);
        mesh(w,geom(new T.CylinderGeometry(.39,.39,.24,20)),rubber,0,0,0,1,1,1).rotation.x=Math.PI/2;
        mesh(w,geom(new T.CylinderGeometry(.24,.24,.25,12)),metal,0,0,0,1,1,1).rotation.x=Math.PI/2;
        for(let i=0;i<5;i++){const spoke=mesh(w,box,rubber,0,0,z>0?.135:-.135,.045,.42,.025);spoke.rotation.z=i*Math.PI/5;}
      }
      for(const z of [-.52,.52]){
        mesh(car,box,shine,1.83,.56,z,.24,.075,.28);
        mesh(car,box,red,-1.83,.65,z,.10,.10,.32);
      }
      mesh(car,box,ink,-1.55,.99,0,.60,.09,1.48);
      mesh(car,box,ink,-1.55,.85,0,.12,.25,.80);
      car.scale.setScalar(1.35);car.rotation.y=-.28;scene.add(car);
    }
    const mode=cfg.dance;
    const beginning=performance.now();
    let raf=0,stopped=false,lastRender=0;
    function stop(){
      if(stopped)return;
      stopped=true;
      cancelAnimationFrame(raf);
      wrap.remove();
      renderer.dispose();
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      if(session?.stop===stop)session=null;
    }
    function frame(now){
      if(stopped)return;
      const t=(now-beginning)/1000;
      if(t>=(driving?6:2.75)){stop();return;}
      if(now-lastRender<32){raf=requestAnimationFrame(frame);return;}
      lastRender=now;
      if(t<.2)wrap.style.opacity=String(Math.min(1,t/.2));
      else if(t>(driving?5.7:2.45))wrap.style.opacity=String(Math.max(0,((driving?6:2.75)-t)/.3));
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
      handProp.rotation.z=Math.sin(wave*.6)*.13;
      if(flagCloth)flagCloth.rotation.y=Math.sin(wave*.55)*.26;
      if(driving){
        const clamp=v=>Math.max(0,Math.min(1,v));
        const ease=v=>1-Math.pow(1-clamp(v),3);
        car.position.x=-6+5*ease(t/1.2)+7*Math.pow(clamp((t-4.8)/1.2),2);
        wheels.forEach(w=>w.rotation.z=-car.position.x/.39);
        const exit=clamp((t-1.2)/.6),enter=clamp((t-4.2)/.6);
        root.visible=t>=1.2&&t<4.8;
        root.scale.setScalar(.68);
        root.position.x=car.position.x+2.55*exit*(1-enter);
        root.position.z=1.55*exit*(1-enter);
        root.position.y+=.45*Math.sin(Math.PI*exit)+.45*Math.sin(Math.PI*enter);
      }
      renderer.render(scene,camera);
      raf=requestAnimationFrame(frame);
    }
    return {start(){raf=requestAnimationFrame(frame)},stop};
  }
})();
