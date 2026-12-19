/* Reward 3D Rabbit v3.12.0 — dans eden tavşan ve paraşütlü uçak ödülü.
   Shared Chess3D loader starts only when a feature requests 3D.
   3D work runs only during success; SVG remains the fallback. */
(()=>{
  "use strict";
  let session=null, ticket=0, rewardBag=[];
  function nextReward(){
    if(!rewardBag.length){rewardBag=['rabbit','rabbit','plane'];for(let i=rewardBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rewardBag[i],rewardBag[j]]=[rewardBag[j],rewardBag[i]];}}
    return rewardBag.pop();
  }
  const preload=()=>window.Reward3D?.load()??Promise.resolve(null);
  function stop(){
    ticket++;
    if(session){session.stop();session=null;}
  }
  async function dance(fallback,reward){
    stop();
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
    const chosen=reward==='plane'||reward==='rabbit'?reward:nextReward();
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
    if(performance.now()-startedAt>(chosen==="plane"?5000:1500)){return;}
    try{
      session=chosen==='plane'?createFlight(THREE):create(THREE);
      if(typeof fallbackHandle==="function")fallbackHandle();
      session.start();
    }catch(e){
      console.warn("Igor 3D rabbit unavailable",e);
      session?.stop();session=null;
      showFallback();
    }
  }
  let startedAt=0;
  const api={dance(fallback,reward){startedAt=performance.now();return dance(fallback,reward)},stop,preload};
  window.Reward3DRabbit=api;
  // Tam ekran, bağımsız uçak ödülü. Ekrandaki diğer düğmeler tıklanabilir kalır.
  function createFlight(T){
    const wrap=document.createElement("div");
    wrap.className="igor-3d-rabbit odul-ucak";
    wrap.setAttribute("aria-hidden","true");
    wrap.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:10036;overflow:hidden";
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.domElement.style.cssText="display:block;width:100%;height:100%";
    wrap.appendChild(renderer.domElement);
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
    camera.position.set(0,0,25);camera.lookAt(0,0,0);
    scene.add(new T.HemisphereLight(0xfffaf3,0x8292ae,2.1));
    const key=new T.DirectionalLight(0xfff4dd,2.7);key.position.set(-4,7,6);scene.add(key);
    const rim=new T.DirectionalLight(0xb9e8ff,1.4);rim.position.set(4,4,-3);scene.add(rim);
    const materials=[],geometries=[];
    const mat=(color,roughness=.65,extra={})=>{
      const m=new T.MeshStandardMaterial({color,roughness,...extra});materials.push(m);return m;
    };
    const geo=g=>(geometries.push(g),g);
    const sphere=geo(new T.SphereGeometry(1,16,12));
    const box=geo(new T.BoxGeometry(1,1,1));
    const cyl=geo(new T.CylinderGeometry(1,1,1,24));
    const mesh=(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{
      const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
    };
    const ell=(p,m,x,y,z,sx,sy,sz)=>mesh(p,sphere,m,x,y,z,sx,sy,sz);
    const cub=(p,m,x,y,z,sx,sy,sz)=>mesh(p,box,m,x,y,z,sx,sy,sz);
    const line=(parent,m,a,b,r)=>{
      const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
      const o=mesh(parent,cyl,m,v.x+d.x/2,v.y+d.y/2,v.z+d.z/2,r,d.length(),r);
      o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
    };
    const red=mat(0xe83c39,.3),redDark=mat(0x9b1927,.55),cream=mat(0xffe6ae,.48);
    const gold=mat(0xffbf36,.32,{metalness:.22}),metal=mat(0xbdcbd4,.3,{metalness:.55});
    const dark=mat(0x222837),wood=mat(0x773b20,.45),rubber=mat(0x22242a);
    const white=mat(0xfaf5ef),pink=mat(0xf4a7bc),ink=mat(0x26202b),scarf=mat(0x2a88d8,.47);
    const plane=new T.Group();scene.add(plane);
    // Kırmızı, açık kokpitli çift kanatlı uçak; ön taraf +x.
    ell(plane,red,-.04,0,0,1.62,.37,.38);
    ell(plane,cream,-.07,-.19,0,1.34,.19,.35);
    const cowling=mesh(plane,cyl,red,1.18,.02,0,.385,.43,.385);cowling.rotation.z=-Math.PI/2;
    mesh(plane,cyl,metal,1.42,.02,0,.30,.15,.30).rotation.z=-Math.PI/2;
    ell(plane,dark,-.48,.29,0,.51,.10,.29);
    for(const z of [-.27,.27])ell(plane,wood,-.48,.31,z,.47,.095,.065);
    // İnce, aerodinamik kanatlar ve gerçek bağlantı çubukları.
    for(const y of [-.23,.72]){
      ell(plane,red,.42,y,0,.55,.09,1.58);
      ell(plane,cream,.49,y+.045,0,.18,.045,1.46);
    }
    for(const z of [-1.03,1.03]){
      line(plane,metal,[.12,-.17,z],[.12,.66,z],.029);
      line(plane,metal,[.72,-.17,z],[.72,.66,z],.029);
      line(plane,cream,[.12,-.18,z],[.72,.66,z],.014);
    }
    ell(plane,red,-1.34,.02,0,.45,.055,.73);
    const fin=ell(plane,red,-1.39,.28,0,.34,.43,.055);fin.rotation.z=.25;
    ell(plane,cream,-1.42,.41,0,.19,.19,.058);
    for(const z of [-.45,.45]){
      line(plane,metal,[.63,-.18,0],[.62,-.52,z],.035);
      const tire=mesh(plane,cyl,rubber,.62,-.55,z,.19,.12,.19);tire.rotation.x=Math.PI/2;
      mesh(plane,cyl,metal,.62,-.55,z,.105,.135,.105).rotation.x=Math.PI/2;
    }
    const prop=new T.Group();prop.position.set(1.57,.02,0);plane.add(prop);
    for(let i=0;i<2;i++){
      const blade=new T.Group();blade.rotation.x=i*Math.PI;prop.add(blade);
      ell(blade,wood,0,.38,0,.056,.43,.105);
      ell(blade,gold,0,.69,0,.059,.12,.09);
    }
    const blurMaterial=mat(0xf7cb86,.55,{transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
    const blur=mesh(plane,geo(new T.CircleGeometry(.79,48)),blurMaterial,1.58,.02,0);
    blur.rotation.y=Math.PI/2;
    ell(plane,metal,1.64,.02,0,.15,.115,.115);
    // Kokpitte oturan, gözleri ve kulakları görünen tavşan pilot.
    const pilot=new T.Group();pilot.position.set(-.53,.28,0);pilot.rotation.y=.18;plane.add(pilot);
    ell(pilot,white,0,.18,0,.28,.34,.22);
    ell(pilot,white,0,.62,0,.34,.32,.28);
    for(const s of [-1,1]){
      const ear=new T.Group();ear.position.set(s*.16,.85,0);ear.rotation.z=-s*.12;pilot.add(ear);
      ell(ear,white,0,.25,0,.105,.31,.072);
      ell(ear,pink,0,.26,.061,.061,.235,.025);
      ell(pilot,ink,s*.125,.68,.25,.041,.06,.025);
      ell(pilot,white,s*.125-.014,.698,.271,.013,.017,.007);
      ell(pilot,white,s*.10,.54,.24,.12,.092,.057);
      ell(pilot,pink,s*.21,.55,.22,.07,.04,.026);
      ell(pilot,white,s*.23,.24,.14,.12,.19,.12).rotation.z=-s*.4;
    }
    ell(pilot,pink,0,.575,.296,.065,.045,.035);
    ell(pilot,ink,0,.50,.291,.038,.019,.016);
    ell(pilot,scarf,0,.35,0,.27,.075,.235);
    const scarfTail=new T.Group();scarfTail.position.set(-.18,.35,.19);pilot.add(scarfTail);
    cub(scarfTail,scarf,-.22,0,0,.44,.12,.025);
    // Kutunun altı boş gövdedir: kapak açılınca çiçekler içinden çıkar.
    const parcel=new T.Group();scene.add(parcel);
    const paper=mat(0xc52048,.44),inside=mat(0x80142d,.7),ribbon=mat(0xffcf54,.35);
    cub(parcel,paper,0,.055,0,.72,.11,.62);
    for(const z of [-.285,.285]){
      cub(parcel,paper,0,.29,z,.72,.46,.05);
      cub(parcel,ribbon,0,.29,z*1.10,.115,.46,.025);
    }
    for(const x of [-.335,.335]){
      cub(parcel,paper,x,.29,0,.05,.46,.57);
      cub(parcel,ribbon,x*1.10,.29,0,.025,.46,.115);
    }
    cub(parcel,inside,0,.115,0,.62,.03,.52);
    const lid=new T.Group();lid.position.set(0,.52,-.31);parcel.add(lid);
    cub(lid,paper,0,.045,.31,.78,.09,.68);
    cub(lid,ribbon,0,.098,.31,.13,.025,.69);
    cub(lid,ribbon,0,.098,.31,.79,.025,.13);
    for(const s of [-1,1])ell(lid,ribbon,s*.115,.15,.31,.16,.065,.065).rotation.z=s*.38;
    ell(lid,ribbon,0,.14,.31,.075,.065,.067);
    // Sekiz dilimli, açılır paraşüt. İpler kutunun köşelerine iner.
    const chute=new T.Group();parcel.add(chute);chute.position.y=.54;
    const silk=[mat(0xffe7b0,.85,{side:T.DoubleSide}),mat(0xef4654,.8,{side:T.DoubleSide})];
    const cord=mat(0xf8e8ce,.9);
    for(let i=0;i<8;i++){
      const canopy=geo(new T.SphereGeometry(1,8,12,i*Math.PI/4,Math.PI/4,0,Math.PI/2));
      mesh(chute,canopy,silk[i%2],0,.87,0,.78,.43,.78);
      const a=i*Math.PI/4;
      line(chute,cord,[Math.cos(a)*.78,.87,Math.sin(a)*.78],
        [Math.cos(a)*.30,.025,Math.sin(a)*.265],.0085);
    }
    // Yumuşak bir gölge, gerçek zemini olmayan eğitim sayfasında iniş düzlemini gösterir.
    const shadowMat=new T.MeshBasicMaterial({color:0x20202a,transparent:true,opacity:0,depthWrite:false});
    materials.push(shadowMat);
    const shadow=mesh(scene,geo(new T.CircleGeometry(1,48)),shadowMat,0,0,-.8,.61,.12,1);
    // Gül başları katmanlı taç yapraklardan, yeşil sap ve iki yapraktan oluşur.
    const leaf=mat(0x238343),stem=mat(0x277240),petals=[0xc31438,0xe64260,0xf085a2].map(c=>mat(c,.63));
    const cores=[0x8c0929,0xc22346,0xca4f73].map(c=>mat(c,.68));
    const roses=[];
    for(let i=0;i<26;i++){
      const rose=new T.Group();scene.add(rose);rose.visible=false;
      const color=petals[i%3],core=cores[i%3];
      mesh(rose,cyl,stem,0,-.20,0,.017,.40,.017);
      ell(rose,leaf,-.066,-.15,0,.079,.031,.023).rotation.z=.62;
      ell(rose,leaf,.065,-.25,0,.082,.031,.023).rotation.z=-.52;
      ell(rose,leaf,0,.008,0,.085,.045,.085);
      // Kadeh biçiminde, dışa kıvrılmış iki sıra taç yaprak.
      for(let j=0;j<5;j++){
        const a=j*Math.PI*2/5;
        const p=ell(rose,color,Math.cos(a)*.091,.102,Math.sin(a)*.091,.082,.105,.052);
        p.rotation.y=-a+Math.PI/2;p.rotation.z=.36;
      }
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2+.63;
        const p=ell(rose,color,Math.cos(a)*.047,.139,Math.sin(a)*.047,.054,.084,.041);
        p.rotation.y=-a;p.rotation.z=.24;
      }
      ell(rose,core,0,.15,0,.048,.077,.049);
      const sign=i%2===0?-1:1;
      roses.push({rose,delay:(i%7)*.07,vx:sign*(.7+Math.random()*1.75),vy:2.55+Math.random()*2.2,
        z:(Math.random()-.5)*1.8,spin:(Math.random()-.5)*4,scale:.82+Math.random()*.58});
    }
    let halfW=5,halfH=3,W=0,H=0;
    function resize(){
      const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
      if(w===W&&h===H)return;
      W=w;H=h;
      const unit=Math.max(1,Math.min(W/9,H/7,120));
      halfW=W/(2*unit);halfH=H/(2*unit);
      camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;
      camera.updateProjectionMatrix();renderer.setSize(W,H,false);
    }
    const clamp=v=>Math.max(0,Math.min(1,v));
    const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
    const release=2.30,land=5.30,open=5.55,burst=5.92,end=9.6;
    let raf=0,stopped=false,started=0,last=0;
    function stop(){
      if(stopped)return;
      stopped=true;cancelAnimationFrame(raf);wrap.remove();
      renderer.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      if(session?.stop===stop)session=null;
    }
    function frame(now){
      if(stopped)return;
      const t=(now-started)/1000;
      if(t>=end){stop();return;}
      if(now-last<25){raf=requestAnimationFrame(frame);return;}last=now;
      resize();
      const altitude=halfH*.42,ground=-halfH*.46;
      // Önce soldan merkeze, sonra aynı hızla ekranın sağına.
      plane.position.set((halfW+2.6)*(t/release-1),altitude+.085*Math.sin(t*5),0);
      plane.rotation.set(.28+.035*Math.sin(t*3),-.39,.045*Math.sin(t*4));
      prop.rotation.x=t*43;scarfTail.rotation.z=.13*Math.sin(t*14);
      plane.visible=t<release*2+.18;
      const drop=clamp((t-release)/(land-release));
      const flightY=altitude-1.04+.085*Math.sin(release*5);
      if(t<release){
        parcel.position.set(plane.position.x,plane.position.y-1.04,0);
        parcel.rotation.z=plane.rotation.z*.4;
      }else{
        // Önce kısa bir düşüş; paraşüt açılınca yavaş, yumuşak süzülme.
        const progress=drop+.14*Math.sin(Math.PI*drop);
        parcel.position.set(.39*Math.sin(drop*Math.PI*3)*Math.sin(drop*Math.PI),
          flightY+(ground-flightY)*progress,0);
        parcel.rotation.z=.15*Math.sin(drop*Math.PI*4)*Math.sin(drop*Math.PI);
      }
      const inflate=smooth((t-release-.12)/.5),collapse=smooth((t-land)/.48);
      chute.visible=t>=release+.12&&t<land+.48;
      chute.scale.setScalar(Math.max(.001,inflate*(1-collapse)));
      chute.rotation.z=.1*Math.sin(t*4)-collapse*1.2;
      chute.position.x=collapse*.5;
      if(t>=land){
        const dt=t-land;
        parcel.position.set(0,ground+.10*Math.max(0,Math.sin(dt*13))*Math.max(0,1-dt/.40),0);
        parcel.rotation.z=0;
      }
      shadow.position.y=ground-.03;
      shadowMat.opacity=.20*smooth((t-release)/(land-release));
      shadow.scale.x=.64+.29*(1-drop);
      lid.rotation.x=-1.85*smooth((t-open)/.36);
      for(const r of roses){
        const age=t-burst-r.delay;
        r.rose.visible=age>=0;
        if(age<0)continue;
        const gravity=2.6;
        const y=.53+r.vy*age-gravity*age*age/2;
        r.rose.position.set(r.vx*age,ground+Math.max(.16,y),r.z*Math.min(1,age));
        r.rose.rotation.set(.25+age*r.spin*.48,age*.7,r.spin*age*.62);
        r.rose.scale.setScalar(r.scale*smooth(age/.15)*(1-smooth((age-2.1)/.8)));
        if(age>2.9)r.rose.visible=false;
      }
      wrap.style.opacity=String(1-smooth((t-(end-.45))/.45));
      renderer.render(scene,camera);raf=requestAnimationFrame(frame);
    }
    return {start(){document.body.appendChild(wrap);resize();started=performance.now();raf=requestAnimationFrame(frame)},stop};
  }

  function create(T){
    const cfg={
      blue:Math.random()<.25,
      hat:Math.random()<.36,
      scarf:Math.random()<.36,
      glasses:Math.random()<.32,
      item:["lettuce","carrot","balloon","flag","confetti","none"][Math.floor(Math.random()*6)],
      dance:Math.floor(Math.random()*3)
    };
    const W=102,H=136;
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
    camera.position.set(0,1.65,7.8);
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
      handProp.rotation.z=Math.sin(wave*.6)*.13;
      if(flagCloth)flagCloth.rotation.y=Math.sin(wave*.55)*.26;
      renderer.render(scene,camera);
      raf=requestAnimationFrame(frame);
    }
    return {start(){raf=requestAnimationFrame(frame)},stop};
  }
})();
