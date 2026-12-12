/* Igor 3D Rabbit v3.13.5 — randomized location, wardrobe and hand props.
   Shared Chess3D loader starts only when a feature requests 3D.
   3D work runs only during success; SVG remains the fallback. */
(()=>{
  "use strict";
  let session=null, ticket=0, lastCar=-1, rewardBag=[], lastReward='';
  function nextReward(){if(!rewardBag.length){rewardBag=['snow','snow','car','car','rabbit'];for(let i=rewardBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rewardBag[i],rewardBag[j]]=[rewardBag[j],rewardBag[i]];}}let i=rewardBag.findIndex(x=>x!==lastReward);if(i<0)i=0;lastReward=rewardBag.splice(i,1)[0];return lastReward;}
  const preload=()=>window.Chess3D?.load()??Promise.resolve(null);
  function stop(){
    ticket++;
    if(session){session.stop();session=null;}
  }
  async function dance(fallback, soundAllowed){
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
      session=create(THREE,soundAllowed);
      if(typeof fallbackHandle==="function")fallbackHandle();
      session.start();
    }catch(e){
      console.warn("Igor 3D rabbit unavailable",e);
      session?.stop();session=null;
      showFallback();
    }
  }
  let startedAt=0;
  const api={dance(fallback,soundAllowed){startedAt=performance.now();return dance(fallback,soundAllowed)},stop,preload};
  window.Igor3DRabbit=api;
  function create(T,soundAllowed){
    const cfg={
      blue:Math.random()<.25,
      hat:Math.random()<.36,
      scarf:Math.random()<.36,
      glasses:Math.random()<.32,
      item:["lettuce","carrot","balloon","flag","confetti","none"][Math.floor(Math.random()*6)],
      dance:Math.floor(Math.random()*3)
    };
    const reward=nextReward(), snowy=reward==='snow', driving=reward==='car';
    const W=snowy?Math.min(340,innerWidth-16):driving?Math.min(480,innerWidth-16):102,H=snowy?Math.min(250,innerHeight-16):driving?Math.min(300,innerHeight-16):136;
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
    camera.position.set(0,(driving||snowy)?3.5:1.65,(driving||snowy)?10:7.8);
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
      const strip=mesh(root,geom(new T.BoxGeometry(.22,.54,.035)),scarfMat,.15,1.34,.43,1,1,1);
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
    
    const flakes=[];
    let snowman=null,snowArm=null,snowScarf=null;
    const snowStyle=Math.floor(Math.random()*4);
    if(snowy){
      root.visible=false;
      snowman=new T.Group();scene.add(snowman);
      const snow=mat(0xf5fbff,.85), coal=mat(0x171b22), wood=mat(0x79502c), straw=mat(0xd5a45a);
      const scarf=mat([0xd32235,0x2368bd,0x218354,0x8e38a4][Math.floor(Math.random()*4)]);
      ell(snowman,snow,0,.60,0,.66,.60,.63);
      ell(snowman,snow,0,1.52,0,.49,.48,.47);
      ell(snowman,snow,0,2.25,0,.38,.38,.37);
      for(const x of [-.14,.14])ell(snowman,coal,x,2.32,.34,.055,.06,.035);
      mesh(snowman,geom(new T.ConeGeometry(.085,.35,12)),orange,0,2.21,.48,1,1,1).rotation.x=Math.PI/2;
      for(let i=0;i<5;i++){const x=(i-2)*.065;ell(snowman,coal,x,2.10+.035*Math.abs(i-2),.34,.024,.024,.025);}
      for(const y of [1.32,1.53,1.72])ell(snowman,coal,0,y,.45,.055,.055,.035);
      const snowHat=new T.Group();snowHat.position.set(0,2.58,0);snowHat.rotation.z=(Math.random()-.5)*.45;snowman.add(snowHat);
      mesh(snowHat,geom(new T.CylinderGeometry(.48,.48,.07,24)),coal,0,0,0,1,1,1);
      mesh(snowHat,geom(new T.CylinderGeometry(.28,.32,.48,24)),coal,0,.25,0,1,1,1);
      mesh(snowHat,geom(new T.CylinderGeometry(.325,.325,.075,24)),scarf,0,.07,0,1,1,1);
      ell(snowman,scarf,0,1.94,0,.43,.115,.40);
      snowScarf=new T.Group();snowScarf.position.set(.22,1.94,.43);snowman.add(snowScarf);
      mesh(snowScarf,geom(new T.BoxGeometry(.21,.58,.035)),scarf,0,-.29,0,1,1,1);
      snowArm=new T.Group();snowArm.position.set(.42,1.60,0);snowman.add(snowArm);
      for(const sign of [-1,1]){
        const parent=sign===1?snowArm:snowman;
        const branch=mesh(parent,geom(new T.CylinderGeometry(.027,.045,.66,8)),wood,sign===1?.27:-.69,sign===1?.13:1.73,0,1,1,1);
        branch.rotation.z=-sign*1.1;
      }
      const broom=new T.Group();broom.position.set(.57,.25,0);snowArm.add(broom);broom.rotation.z=-.20;
      if(snowStyle===0||snowStyle===3){
      mesh(broom,geom(new T.CylinderGeometry(.035,.035,1.65,10)),wood,0,0,0,1,1,1);
      mesh(broom,geom(new T.CylinderGeometry(.09,.23,.43,14)),straw,0,-.87,0,1,1,1);
      mesh(broom,geom(new T.CylinderGeometry(.115,.115,.065,14)),wood,0,-.71,0,1,1,1);
      }else if(snowStyle===1){const gift=mesh(broom,geom(new T.BoxGeometry(.48,.48,.48)),red,0,0,0,1,1,1);mesh(broom,geom(new T.BoxGeometry(.09,.49,.49)),gold,0,0,0,1,1,1);mesh(broom,geom(new T.BoxGeometry(.49,.49,.09)),gold,0,0,0,1,1,1);}else{mesh(broom,geom(new T.CylinderGeometry(.035,.035,1.15,10)),wood,0,.2,0,1,1,1);ell(broom,gold,0,.78,0,.17,.17,.17);}
      const pine=mat(0x205d45),pineDark=mat(0x164737);
      const layouts=[[[-1.6,-.65,1],[1.65,-.85,.85]],[[-1.8,-.8,1.15],[-2.5,-1.5,.65],[1.65,-.9,.75]],[[1.65,-.7,1.1],[2.35,-1.3,.7]],[[-1.7,-.9,.8],[1.65,-.85,1.05],[-2.4,-1.4,.65],[2.4,-1.5,.6]]];
      for(const [x,z,k] of layouts[snowStyle]){
        const tree=new T.Group();tree.position.set(x,0,z);tree.scale.setScalar(k);scene.add(tree);
        mesh(tree,geom(new T.CylinderGeometry(.09,.13,.55,10)),wood,0,.28,0,1,1,1);
        for(let i=0;i<3;i++){
          const r=.69-i*.16,y=.84+i*.48;
          mesh(tree,geom(new T.ConeGeometry(r,.94,16)),i%2?pineDark:pine,0,y,0,1,1,1);
          mesh(tree,geom(new T.ConeGeometry(r*.84,.78,16)),snow,0,y+.14,0,1,1,1);
        }
      }
      ell(scene,snow,0,-.07,0,2.65,.10,1.25);
      for(let i=0;i<200;i++){
        const p=ell(scene,snow,(Math.random()-.5)*5,Math.random()*3.8,(Math.random()-.5)*2.5,.035,.035,.035);
        flakes.push({p,y:p.position.y,x:p.position.x});
      }
    }
    const car=new T.Group(), door=new T.Group();
    const wheels=[], exhaust=[];
    let motor=null;
    if(driving){
      const colors=[0xffd000,0xe52329,0xff7900,0x68d52b,0x1767dd,0x853cc8,0x151515,0xffffff,0xd4af37];
      lastCar=(lastCar+1+Math.floor(Math.random()*(colors.length-1)))%colors.length;
      const paint=mat(colors[lastCar],.16), rubber=mat(0x151515), metal=mat(0xb9bec8,.22), windowMat=mat(0x243b4c,.18), carbon=mat(0x202126,.4);
      const golden=lastCar===colors.length-1;
      paint.metalness=golden?.55:.28;metal.metalness=.65;
      if(golden){
        paint.color.setHex(0xffc653);paint.roughness=.19;
        // Lightweight direct studio highlights, no PMREM or extra GPU render target.
        for(const [x,y,z,power] of [[-4,5,3,3],[4,3,4,2],[0,5,-4,2.5]]){
          const lamp=new T.DirectionalLight(0xfff4da,power);
          lamp.position.set(x,y,z);scene.add(lamp);
        }
        metal.color.setHex(0x28282b);metal.roughness=.28;
      }
      const box=geom(new T.BoxGeometry(1,1,1));
      function panel(parent,points,depth,material,z=0){
        const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
        const g=geom(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,steps:1}));g.translate(0,0,-depth/2);
        return mesh(parent,g,material,0,0,z,1,1,1);
      }
      panel(car,[[-2.08,.32],[-2.04,.52],[1.99,.48],[2.12,.32],[1.8,.22],[-1.85,.22]],1.65,carbon);
      panel(car,[[-2.05,.48],[-1.96,.83],[-1.35,.95],[-.65,.85],[-.48,.55]],1.66,paint);
      panel(car,[[.54,.48],[.60,.84],[1.3,.77],[2.12,.48],[1.94,.37]],1.66,paint);
      panel(car,[[-.70,.30],[.65,.30],[.65,.51],[-.70,.51]],1.55,paint);
      panel(car,[[-.65,.50],[.65,.50],[.65,.84],[.28,1.30],[-.43,1.30],[-.95,.85]],.88,carbon);
      panel(car,[[-.92,.86],[-.45,1.35],[.30,1.35],[.78,.85]],.94,windowMat);
      panel(car,[[-.49,1.35],[.30,1.35],[.39,1.40],[-.40,1.40]],1.05,paint);
      // Fixed far-side door and a real hinged near-side scissor door.
      const doorShape=[[-1.27,-.32],[-1.25,.04],[-.87,.48],[-.32,.48],[0,0],[0,-.32]];
      door.position.set(.66,.84,.83);car.add(door);
      panel(door,doorShape,.09,paint);
      panel(door,[[-1.22,.04],[-.84,.45],[-.34,.45],[-.04,.04]],.035,windowMat,.055);
      mesh(door,box,carbon,-1.03,-.07,.08,.23,.035,.035);
      panel(car,[[-.61,.52],[.66,.52],[.66,.84],[.34,1.32],[-.21,1.32],[-.59,.88]],.09,paint,-.83);
      for(const z of [-.85,.85]){
        panel(car,[[-1.14,.55],[-.74,.81],[-.68,.54]],.025,carbon,z);
        mesh(car,box,carbon,0,.32,z,1.28,.10,.10);
        mesh(car,box,paint,.61,.92,z*1.14,.24,.13,.20);
      }
      for(const x of [-1.34,1.34])for(const z of [-.84,.84]){
        const w=new T.Group();w.position.set(x,.40,z);car.add(w);wheels.push(w);
        mesh(w,geom(new T.CylinderGeometry(.41,.41,.30,32)),rubber,0,0,0,1,1,1).rotation.x=Math.PI/2;
        mesh(w,geom(new T.CylinderGeometry(.30,.30,.31,24)),metal,0,0,0,1,1,1).rotation.x=Math.PI/2;
        mesh(w,geom(new T.CylinderGeometry(.255,.255,.32,24)),carbon,0,0,0,1,1,1).rotation.x=Math.PI/2;
        for(let i=0;i<10;i++){const spoke=mesh(w,box,metal,0,0,z>0?.17:-.17,.045,.53,.025);spoke.rotation.z=i*Math.PI/10;}
        ell(w,metal,0,0,z>0?.19:-.19,.075,.075,.035);
      }
      for(const z of [-.57,.57]){
        const light=mesh(car,box,shine,1.82,.64,z,.40,.055,.23);light.rotation.y=z>0?-.24:.24;
        mesh(car,box,red,-2.00,.72,z,.07,.07,.34);
        mesh(car,box,carbon,1.99,.39,z,.14,.12,.43);
        mesh(car,box,carbon,-1.97,.35,z,.12,.13,.39);
      }
      for(let i=0;i<6;i++)mesh(car,box,carbon,-1.45+i*.105,.94,0,.05,.035,.83);
      for(const z of [-.56,.56])mesh(car,box,carbon,-1.74,1.02,z,.08,.25,.08);
      mesh(car,box,paint,-1.74,1.16,0,.43,.075,1.65);
      mesh(car,box,metal,-2.07,.35,0,.12,.13,.32);
      for(const z of [-.22,.22]){
        const flame=ell(car,mat(0xff9825,.3),-2.25,.35,z,.30,.075,.075);
        flame.material.emissive?.setHex(0xff6600);flame.material.emissiveIntensity=2;flame.visible=false;
        exhaust.push(flame);
      }
      car.scale.setScalar(1.35);car.rotation.y=-.12;scene.add(car);
    }
    if(driving){
      try{
        if(typeof soundAllowed!=="function"||!soundAllowed())throw new Error("Audio disabled");
        const AC=window.AudioContext||window.webkitAudioContext;
        if(AC){
          const ctx=new AC(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
          filter.type="lowpass";filter.frequency.value=350;gain.gain.value=0;
          filter.connect(gain);gain.connect(ctx.destination);
          const oscillators=[1,1.51,2.01].map((ratio,i)=>{
            const o=ctx.createOscillator(),g=ctx.createGain();o.type=i===0?"sawtooth":"triangle";g.gain.value=i===0?.55:.22;o.connect(g);g.connect(filter);o.start();return {o,ratio};
          });
          ctx.resume().catch(()=>{});
          motor={ctx,gain,filter,oscillators};
        }
      }catch(e){console.warn("Motor audio unavailable",e);}
    }
    const mode=cfg.dance;
    const beginning=performance.now();
    let raf=0,stopped=false,lastRender=0;
    function stop(){
      if(stopped)return;
      stopped=true;
      cancelAnimationFrame(raf);
      if(motor){motor.ctx.close().catch(()=>{});motor=null;}
      wrap.remove();
      
      renderer.dispose();
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      if(session?.stop===stop)session=null;
    }
    function frame(now){
      if(stopped)return;
      const t=(now-beginning)/1000;
      if(t>=(driving?8:snowy?4.5:2.75)){stop();return;}
      if(now-lastRender<(driving?16:32)){raf=requestAnimationFrame(frame);return;}
      lastRender=now;
      if(t<.2)wrap.style.opacity=String(Math.min(1,t/.2));
      else if(t>(driving?7.7:snowy?4.2:2.45))wrap.style.opacity=String(Math.max(0,((driving?8:snowy?4.5:2.75)-t)/.3));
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
        const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
        const arrival=clamp(t/1.35),departure=clamp((t-6.6)/1.4);
        car.position.x=-8+7*(1-Math.pow(1-arrival,3))+10*departure*departure;
        car.rotation.z=.065*Math.sin(Math.PI*arrival)-.055*Math.sin(Math.PI*departure);
        const rev=arrival<1?1-arrival:departure>0?Math.min(1,.35+departure):.12;
        exhaust.forEach((p,i)=>{p.visible=(arrival<.35||departure>0)&&Math.sin(t*46+i*2)>.05;p.scale.x=.22+.20*rev+.10*Math.sin(t*31+i);});
        if(motor){try{
          const at=motor.ctx.currentTime;
          const audible=typeof soundAllowed==="function"&&soundAllowed()&& (arrival<1||departure>0);
          motor.gain.gain.setTargetAtTime(audible?.065:0,at,.035);
          motor.filter.frequency.setTargetAtTime(220+rev*1050,at,.04);
          motor.oscillators.forEach(({o,ratio})=>o.frequency.setTargetAtTime((38+rev*95)*ratio,at,.04));
        }catch(e){motor.ctx.close().catch(()=>{});motor=null;}}
        wheels.forEach(w=>w.rotation.z=-car.position.x/.54);
        const open=smooth((t-1.35)/.30)*(1-smooth((t-6.15)/.35));
        door.rotation.z=-1.38*open;
        const out=smooth((t-1.85)/.85),back=smooth((t-5.15)/.85),step=out*(1-back);
        root.visible=t>=1.85&&t<6;
        root.scale.setScalar(.42+.30*step);
        const pos=car.localToWorld(new T.Vector3(-.05+.72*step,.53*(1-step),.42+1.10*step));
        root.position.x=pos.x;root.position.z=pos.z;
        root.position.y=pos.y+(step>.99?root.position.y:.42*Math.sin(Math.PI*step));
        if(step<.99){root.rotation.z=-.30*(1-step);root.rotation.y=-.35*(1-step);}
      }
      if(snowy){
        snowman.position.y=(snowStyle===1?.26:.12)*Math.abs(Math.sin(t*(snowStyle===2?5:9)));
        snowman.position.x=snowStyle===3?.35*Math.sin(t*3):0;
        snowman.rotation.z=.13*Math.sin(t*6);
        snowman.rotation.y=snowStyle===2?t*2.4:.30*Math.sin(t*4);
        snowArm.rotation.z=.42*Math.sin(t*8);
        snowScarf.rotation.z=.20*Math.sin(t*9);
        flakes.forEach(({p,y,x},i)=>{p.position.y=((y-t*(.84+i%4*.18))%3.8+3.8)%3.8;p.position.x=x+.13*Math.sin(t*2+i);});
      }
      renderer.render(scene,camera);
      raf=requestAnimationFrame(frame);
    }
    return {start(){raf=requestAnimationFrame(frame)},stop};
  }
})();
