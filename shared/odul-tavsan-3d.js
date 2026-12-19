/* Reward 3D Rabbit v3.16.0 — beşinci ödül: anime karakteri.
   Shared Chess3D loader starts only when a feature requests 3D.
   3D work runs only during success; SVG remains the fallback. */
(()=>{
  "use strict";
  let session=null,ticket=0,rewardBag=[],bagSignature="",lastReward=null,lastCar=-1,activeMode=null;
  const rewardModes=["rabbit","car","snow","plane","anime"];
  const rewardAssetBase=document.currentScript?.src||window.Reward3DAssetBase||document.baseURI;
  function nextReward(allowed){
    const choices=rewardModes.filter(mode=>allowed.includes(mode));
    if(!choices.length)return null;
    const signature=choices.join("|");
    if(signature!==bagSignature){rewardBag=[];bagSignature=signature;}
    if(!rewardBag.length){
      rewardBag=choices.slice();
      for(let i=rewardBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rewardBag[i],rewardBag[j]]=[rewardBag[j],rewardBag[i]];}
      if(rewardBag.length>1&&rewardBag[rewardBag.length-1]===lastReward){[rewardBag[0],rewardBag[rewardBag.length-1]]=[rewardBag[rewardBag.length-1],rewardBag[0]];}
    }
    return lastReward=rewardBag.pop();
  }
  // Beş kutu ödülü eşit sıklıkta; aynı ödül iki kez arka arkaya çıkmaz.
  const prizes=["roses","candies","confetti","rabbit","ring"];
  let prizeBag=[],lastPrize=null,pendingMotor=null;
  function nextPrize(){
    if(!prizeBag.length){
      prizeBag=prizes.slice();
      for(let i=prizeBag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [prizeBag[i],prizeBag[j]]=[prizeBag[j],prizeBag[i]];
      }
      if(prizeBag[prizeBag.length-1]===lastPrize){
        [prizeBag[0],prizeBag[prizeBag.length-1]]=[prizeBag[prizeBag.length-1],prizeBag[0]];
      }
    }
    return lastPrize=prizeBag.pop();
  }
  // Motor sesi tamamen tarayıcıda üretilir: piston ritmi, pervane uğultusu ve hava sesi.
  // Ses ayarı kapatılınca anında sessizleşir; uçak gidince AudioContext kapatılır.
  function getMotorContext(){
    const shared=window.OdulKodu?.audioContext?.();
    if(shared)return {context:shared,owned:false};
    const AC=window.AudioContext||window.webkitAudioContext;
    return AC?{context:new AC(),owned:true}:null;
  }
  function createCarMotor(soundAllowed){
    if(typeof soundAllowed!=="function"||!soundAllowed())return null;
    let context=null,owned=false,closed=false;
    const nodes=[],oscillators=[];
    try{
      const handle=getMotorContext();if(!handle)return null;context=handle.context;owned=handle.owned;
      const gain=context.createGain(),filter=context.createBiquadFilter();nodes.push(gain,filter);
      gain.gain.value=0;filter.type="lowpass";filter.frequency.value=420;filter.Q.value=.75;
      filter.connect(gain);
      const pan=typeof context.createStereoPanner==="function"?context.createStereoPanner():null;
      if(pan){nodes.push(pan);gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
      // Çok harmonikli, düşük devirde tok, hızlanırken yükselen motor uğultusu.
      for(const [ratio,type,level] of [[1,"sawtooth",.48],[1.5,"triangle",.25],[2,"sawtooth",.13],[.5,"sine",.14]]){
        const o=context.createOscillator(),amp=context.createGain();nodes.push(o,amp);oscillators.push({o,ratio});
        o.type=type;o.frequency.value=48*ratio;amp.gain.value=level;o.connect(amp);amp.connect(filter);o.start();
      }
      context.resume().catch(()=>{});
      return {update(rev,moving,x){
        if(closed)return;
        const at=context.currentTime,volume=soundAllowed()?(moving?.20+.13*rev:.055):0;
        gain.gain.setTargetAtTime(volume,at,.045);
        filter.frequency.setTargetAtTime(260+rev*1450,at,.05);
        oscillators.forEach(({o,ratio})=>o.frequency.setTargetAtTime((46+rev*110)*ratio,at,.04));
        if(pan)pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,x)),at,.07);
      },close(){
        if(closed)return;closed=true;
        for(const n of nodes){try{n.stop?.();}catch(e){}try{n.disconnect?.();}catch(e){}}
        if(owned)try{context.close().catch(()=>{});}catch(e){}
      }};
    }catch(e){
      for(const n of nodes){try{n.stop?.();}catch(err){}try{n.disconnect?.();}catch(err){}}
      if(owned)try{context?.close().catch(()=>{});}catch(err){}
      return null;
    }
  }
  function createPlaneMotor(soundAllowed){
    if(typeof soundAllowed!=="function"||!soundAllowed())return null;
    let context=null,source=null,closed=false,owned=false;
    const nodes=[];
    try{
      const handle=getMotorContext();if(!handle)return null;context=handle.context;owned=handle.owned;
      const rate=context.sampleRate,duration=2,count=Math.round(rate*duration);
      const buffer=context.createBuffer(1,count,rate),data=buffer.getChannelData(0);
      let noise=0;
      for(let i=0;i<count;i++){
        const t=i/rate,p=2*Math.PI*42*t,b=2*Math.PI*14*t;
        noise=.93*noise+.07*(Math.random()*2-1);
        const piston=.34*Math.sin(p)+.21*Math.sin(2*p+.4)+.13*Math.sin(3*p+.75)+.10*Math.sin(4*p)+.064*Math.sin(5*p);
        const chop=.47+.53*Math.pow(.5+.5*Math.sin(b),2);
        data[i]=piston*(.64+.36*chop)+noise*(.45+.90*chop)+.085*Math.sin(b);
      }
      source=context.createBufferSource();nodes.push(source);source.buffer=buffer;source.loop=true;
      const filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=1050;filter.Q.value=.55;
      const gain=context.createGain();gain.gain.value=0;
      nodes.push(filter,gain);source.connect(filter);filter.connect(gain);
      const pan=typeof context.createStereoPanner==="function"?context.createStereoPanner():null;
      if(pan){nodes.push(pan);gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
      source.start();context.resume().catch(()=>{});
      return {
        update(t,x){
          if(closed)return;
          x=Math.max(-1.4,Math.min(1.4,x));
          const time=context.currentTime;
          // Yaklaşırken yükselen, uzaklaşırken düşen motor devri ve ses seviyesi.
          const envelope=Math.min(1,t/.35)*Math.max(0,Math.min(1,(4.78-t)/.55));
          const volume=soundAllowed()?(.030+.20*Math.exp(-2.2*x*x))*envelope:0;
          gain.gain.setTargetAtTime(volume,time,.035);
          source.playbackRate.setTargetAtTime(1-.12*Math.tanh(x*2)+.018*Math.sin(t*7),time,.045);
          filter.frequency.setTargetAtTime(650+570*Math.exp(-x*x),time,.06);
          if(pan)pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,x)),time,.05);
        },
        close(){
          if(closed)return;closed=true;
          try{source.stop();}catch(e){}
          try{context.close().catch(()=>{});}catch(e){}
        }
      };
    }catch(e){
      try{source?.stop();}catch(e){}
      for(const n of nodes)try{n.disconnect?.();}catch(e){}
      if(owned)try{context?.close().catch(()=>{});}catch(e){}
      return null;
    }
  }
  const preload=()=>window.Chess3D?.load()??window.Reward3D?.load()??Promise.resolve(null);
  function stop(){
    ticket++;activeMode=null;
    pendingMotor?.close();pendingMotor=null;
    if(session){session.stop();session=null;}
  }
  async function dance(fallback,reward,soundAllowed,allowed=rewardModes){
    stop();
    const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const choices=rewardModes.filter(mode=>Array.isArray(allowed)&&allowed.includes(mode));
    const chosen=rewardModes.includes(reward)?(choices.includes(reward)?reward:null):nextReward(choices);
    if(!chosen)return;
    // 2B portre için Three.js/WebGL yüklemek gerekmez.
    if(chosen==='anime'){
      activeMode=chosen;session=createAnimePortrait(reduced);session.start();return;
    }
    if(reduced)return;
    activeMode=chosen;
    const mine=ticket;
    const motor=chosen==="plane"?createPlaneMotor(soundAllowed):chosen==="car"?createCarMotor(soundAllowed):null;
    pendingMotor=motor;
    let fallbackHandle=null;
    let fallbackShown=false;
    const showFallback=()=>{
      if(!fallbackShown&&ticket===mine){fallbackShown=true;fallbackHandle=fallback?.(chosen);}
    };
    let fallbackTimer=setTimeout(showFallback,350);
    let THREE=null;try{THREE=await preload();}catch(e){}
    clearTimeout(fallbackTimer);
    if(mine!==ticket){motor?.close();return;}
    pendingMotor=null;
    if(!THREE){
      motor?.close();
      showFallback();activeMode=null;
      return;
    }
    // On slow networks SVG may already be playing. Never allocate a new GPU
    // context when the audio/celebration has almost finished.
    if(performance.now()-startedAt>(chosen==="rabbit"?1500:5000)){motor?.close();activeMode=null;return;}
    try{
      session=chosen==='plane'?createFlight(THREE,motor):create(THREE,soundAllowed,chosen,motor);
      if(typeof fallbackHandle==="function")fallbackHandle();
      session.start();
    }catch(e){
      console.warn("Igor 3D rabbit unavailable",e);
      motor?.close();session?.stop();session=null;
      showFallback();activeMode=null;
    }
  }
  let startedAt=0;
  const api={dance(fallback,reward,soundAllowed,allowed){startedAt=performance.now();return dance(fallback,reward,soundAllowed,allowed)},stop,preload,activeReward:()=>activeMode};
  window.Reward3DRabbit=api;
  // 2B anime portresi: gönderilen görsel aynen kullanılır.
  function createAnimePortrait(reduced){
    const wrap=document.createElement("div");
    wrap.className="odul-anime-karakter";wrap.dataset.reward="anime";
    wrap.setAttribute("aria-hidden","true");
    wrap.style.cssText="position:fixed;left:50%;top:46%;width:min(310px,64vw,54vh);aspect-ratio:1;z-index:10036;pointer-events:none;transform-origin:center;opacity:0";
    const img=document.createElement("img");
    img.alt="";img.draggable=false;
    img.style.cssText="display:block;width:100%;height:100%;object-fit:contain;border-radius:20px;box-shadow:0 12px 45px #4c227b66;user-select:none";
    let raf=0,stopped=false,started=0,loadTimeout=0;
    function stop(){
      if(stopped)return;stopped=true;
      cancelAnimationFrame(raf);clearTimeout(loadTimeout);
      wrap.remove();
      if(session?.stop===stop){session=null;activeMode=null;}
    }
    const clamp=n=>Math.max(0,Math.min(1,n));
    function frame(now){
      if(stopped)return;const t=(now-started)/1000;
      if(t>=4.2){stop();return;}
      if(reduced){wrap.style.opacity="1";wrap.style.transform="translate(-50%,-50%)";}
      else{
        const enter=clamp(t/.65),out=clamp((4.2-t)/.55);
        const ease=1-Math.pow(1-enter,3);
        const bob=6*Math.sin(t*3)*ease*out;
        wrap.style.opacity=String(Math.min(enter*2,out));
        wrap.style.transform=`translate(-50%,-50%) translateY(${(1-ease)*85+bob-(1-out)*30}px) scale(${(.72+.28*ease)*(.90+.10*out)}) rotate(${Math.sin(t*2)*2*ease*out}deg)`;
      }
      raf=requestAnimationFrame(frame);
    }
    function begin(){
      if(stopped||started)return;
      clearTimeout(loadTimeout);
      started=performance.now()||.001;raf=requestAnimationFrame(frame);
    }
    return {start(){
      wrap.appendChild(img);document.body.appendChild(wrap);
      img.onload=begin;img.onerror=stop;
      loadTimeout=setTimeout(stop,5000);
      img.src=new URL("odul-anime.webp",rewardAssetBase||document.baseURI).href;
      if(img.complete&&img.naturalWidth)begin();
    },stop};
  }
  // Tam ekran, bağımsız uçak ödülü. Ekrandaki diğer düğmeler tıklanabilir kalır.
  function createFlight(T,motor){
    const wrap=document.createElement("div");
    wrap.className="igor-3d-rabbit odul-ucak";wrap.dataset.reward="plane";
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
    // Sadece seçilen kutu içeriğini oluştur; 3B çizim maliyeti düşük kalsın.
    const prize=nextPrize();
    wrap.dataset.prize=prize;
    const particles=[];
    let surpriseRabbit=null,ring=null;
    const addParticle=(obj,i,style,scale=1)=>{
      scene.add(obj);obj.visible=false;
      const sign=i%2===0?-1:1;
      particles.push({obj,style,delay:(i%7)*.07,vx:sign*(.7+Math.random()*1.75),
        vy:2.55+Math.random()*2.2,z:(Math.random()-.5)*1.8,
        spin:(Math.random()-.5)*4,scale});
    };
    if(prize==="roses"){
      // Katmanlı taç yapraklar, yeşil sap ve iki yaprak.
      const leaf=mat(0x238343),stem=mat(0x277240),petals=[0xc31438,0xe64260,0xf085a2].map(c=>mat(c,.63));
      const cores=[0x8c0929,0xc22346,0xca4f73].map(c=>mat(c,.68));
      for(let i=0;i<26;i++){
        const rose=new T.Group();
        const color=petals[i%3],core=cores[i%3];
        mesh(rose,cyl,stem,0,-.20,0,.017,.40,.017);
        ell(rose,leaf,-.066,-.15,0,.079,.031,.023).rotation.z=.62;
        ell(rose,leaf,.065,-.25,0,.082,.031,.023).rotation.z=-.52;
        ell(rose,leaf,0,.008,0,.085,.045,.085);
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
        addParticle(rose,i,"rose",.82+Math.random()*.58);
      }
    }else if(prize==="candies"){
      const palette=[0xee3349,0xff8829,0x24b6a4,0x3b83ee,0xbb58d8,0xffd340].map(c=>mat(c,.27));
      const wrapper=mat(0xfff0d7,.38),twist=geo(new T.ConeGeometry(.12,.18,7));
      const swirl=geo(new T.TorusGeometry(.090,.017,8,24));
      for(let i=0;i<28;i++){
        const candy=new T.Group(),color=palette[i%palette.length];
        if(i%5===0){
          // Çubuklu, renkli yuvarlak şeker.
          mesh(candy,cyl,wrapper,0,-.13,0,.019,.34,.019);
          ell(candy,color,0,.095,0,.16,.16,.085);
          mesh(candy,swirl,wrapper,0,.095,.073);
          ell(candy,wrapper,0,.095,.086,.036,.036,.012);
        }else{
          // İki ucu bükülmüş, ambalajlı bonbon.
          ell(candy,color,0,0,0,.17,.10,.10);
          for(const s of [-1,1]){
            const endPiece=mesh(candy,twist,color,s*.21,0,0);
            endPiece.rotation.z=s*Math.PI/2;
            ell(candy,wrapper,s*.15,0,0,.021,.071,.071);
          }
          ell(candy,wrapper,-.035,.035,.092,.068,.018,.012);
        }
        addParticle(candy,i,"candy",.87+Math.random()*.58);
      }
    }else if(prize==="confetti"){
      const colors=[0xffd137,0xf04766,0x72d9f4,0x6adb86,0xb581ff,0xff8a30].map(c=>mat(c,.52));
      for(let i=0;i<72;i++){
        const paper=new T.Group();
        const isRibbon=i%8===0;
        cub(paper,colors[i%colors.length],0,0,0,isRibbon?.075:.10,isRibbon?.34:.145,.012);
        if(isRibbon){
          cub(paper,colors[(i+2)%colors.length],.035,-.185,0,.075,.12,.012).rotation.z=.38;
        }
        addParticle(paper,i,"confetti",.7+Math.random()*.75);
        const p=particles[particles.length-1];
        p.vx=(Math.random()-.5)*4.9;p.vy=2.2+Math.random()*2.3;p.delay=Math.random()*.52;
      }
    }else if(prize==="rabbit"){
      // Kutudan çıkan ikinci tavşan, pilot ile aynı görsel aileden.
      const bunny=new T.Group();scene.add(bunny);bunny.visible=false;
      const bellyMat=mat(0xfffbf4),mouthMat=mat(0x835b61),bowMat=mat(0xec496f);
      ell(bunny,white,0,.58,0,.38,.45,.28);
      ell(bunny,bellyMat,0,.57,.23,.27,.32,.11);
      ell(bunny,white,0,1.22,0,.40,.38,.33);
      const ears=[],arms=[];
      for(const s of [-1,1]){
        const ear=new T.Group();ear.position.set(s*.22,1.48,0);bunny.add(ear);ears.push(ear);
        ell(ear,white,0,.31,0,.13,.39,.085);
        ell(ear,pink,0,.32,.073,.075,.29,.032);
        ell(bunny,ink,s*.15,1.27,.303,.045,.065,.028);
        ell(bunny,bellyMat,s*.15-.012,1.29,.324,.015,.017,.012);
        ell(bunny,bellyMat,s*.115,1.10,.29,.14,.12,.066);
        ell(bunny,pink,s*.255,1.09,.24,.079,.045,.025);
        const arm=new T.Group();arm.position.set(s*.32,.78,0);bunny.add(arm);arms.push(arm);
        ell(arm,white,s*.095,-.17,.03,.13,.24,.13);
        ell(bunny,white,s*.22,.14,.14,.19,.15,.25);
        ell(bunny,pink,s*.22,.12,.36,.09,.04,.026);
        ell(bunny,bowMat,s*.10,.87,.29,.15,.085,.045).rotation.z=s*.28;
      }
      ell(bunny,pink,0,1.145,.355,.073,.050,.042);
      ell(bunny,mouthMat,0,1.06,.342,.045,.025,.013);
      ell(bunny,gold,0,.87,.34,.047,.045,.029);
      ell(bunny,white,.31,.48,-.22,.16,.16,.15);
      surpriseRabbit={bunny,ears,arms};
    }else if(prize==="ring"){
      const model=new T.Group();scene.add(model);model.visible=false;
      const goldRing=mat(0xffc336,.18,{metalness:.48});
      const goldEdge=mat(0xffe6a1,.16,{metalness:.35});
      mesh(model,geo(new T.TorusGeometry(.43,.090,20,64)),goldRing);
      for(const z of [-.048,.048])mesh(model,geo(new T.TorusGeometry(.43,.027,12,64)),goldEdge,0,0,z);
      // Sade altın yüzüğün üst kısmında tek, fasetli parlak taş.
      const gemMat=mat(0xc8f4ff,.19,{metalness:.18,flatShading:true});
      cub(model,goldRing,0,.48,0,.21,.10,.15);
      mesh(model,geo(new T.OctahedronGeometry(1,0)),gemMat,0,.62,0,.16,.17,.14);
      for(const x of [-.12,.12])for(const z of [-.08,.08])ell(model,goldRing,x,.585,z,.023,.10,.023);
      const stars=[];
      const starMat=new T.MeshBasicMaterial({color:0xfff7c7,transparent:true,opacity:.88,depthWrite:false});
      materials.push(starMat);
      for(let i=0;i<8;i++){
        const star=new T.Group();scene.add(star);star.visible=false;
        ell(star,starMat,0,0,0,.025,.13,.025);
        ell(star,starMat,0,0,0,.13,.025,.025);
        stars.push(star);
      }
      ring={model,stars};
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
      stopped=true;cancelAnimationFrame(raf);wrap.remove();motor?.close();motor=null;
      renderer.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      if(session?.stop===stop){session=null;activeMode=null;}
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
      if(motor){if(plane.visible)motor.update(t,plane.position.x/halfW);else{motor.close();motor=null;}}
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
      for(const r of particles){
        const age=t-burst-r.delay;
        r.obj.visible=age>=0&&age<3.12;
        if(!r.obj.visible)continue;
        if(r.style==="confetti"){
          // Kâğıtlar havada savrulur, döner ve daha yavaş düşer.
          const yy=.53+r.vy*age-1.42*age*age;
          r.obj.position.set(r.vx*age*.85+.17*Math.sin(age*7+r.spin),
            ground+Math.max(.09,yy),r.z*Math.min(1,age));
          r.obj.rotation.set(age*6+r.spin,age*8,age*4+r.spin);
        }else{
          const gravity=r.style==="candy"?2.9:2.6;
          const yy=.53+r.vy*age-gravity*age*age/2;
          r.obj.position.set(r.vx*age,ground+Math.max(.16,yy),r.z*Math.min(1,age));
          r.obj.rotation.set(.25+age*r.spin*.48,age*.7,r.spin*age*.62);
        }
        r.obj.scale.setScalar(r.scale*smooth(age/.15)*(1-smooth((age-2.1)/.92)));
      }
      if(surpriseRabbit){
        const {bunny,ears,arms}=surpriseRabbit;
        const age=t-burst;bunny.visible=age>=0;
        if(age>=0){
          const hop=smooth(age/.82),danceAge=Math.max(0,age-.82);
          bunny.position.set(1.02*hop,ground+.22*(1-hop)+.79*Math.sin(Math.PI*hop)+
            .15*Math.abs(Math.sin(danceAge*8))*hop,.55*hop);
          bunny.scale.setScalar((.19+.65*smooth(age/.4))*(1-smooth((t-(end-.40))/.40)));
          bunny.rotation.y=.27*Math.sin(danceAge*6);
          bunny.rotation.z=.11*Math.sin(danceAge*9);
          ears.forEach((ear,i)=>ear.rotation.z=(i===0?.12:-.12)+.19*Math.sin(age*9+i));
          arms.forEach((arm,i)=>arm.rotation.z=(i===0?-.75:.75)+.60*Math.sin(age*11+i*Math.PI));
        }
      }
      if(ring){
        const {model,stars}=ring;
        const age=t-burst;model.visible=age>=0;
        if(age>=0){
          const emerge=smooth(age/.65);
          model.position.set(0,ground+.30+1.29*emerge+.12*Math.sin(age*4),.6);
          model.rotation.set(.12*Math.sin(age*2.7),.68*Math.sin(age*2.5),-.13*Math.sin(age*3));
          model.scale.setScalar((.14+1.27*emerge)*(1-smooth((t-(end-.4))/.4)));
          stars.forEach((s,i)=>{
            const a=i*Math.PI*2/stars.length+age*.25;
            const pulse=.5+.5*Math.sin(age*8+i*2.1);
            s.visible=age>.45&&pulse>.15;
            s.position.set(Math.cos(a)*(.92+.20*Math.sin(age*2+i)),
              model.position.y+Math.sin(a)*(.92+.14*Math.cos(age*3+i)),.86);
            s.scale.setScalar(pulse*(1-smooth((t-(end-.4))/.4)));
            s.rotation.z=age*.8+i;
          });
        }
      }
      wrap.style.opacity=String(1-smooth((t-(end-.45))/.45));
      renderer.render(scene,camera);raf=requestAnimationFrame(frame);
    }
    return {start(){document.body.appendChild(wrap);resize();started=performance.now();raf=requestAnimationFrame(frame)},stop};
  }

  function create(T,soundAllowed,reward,motor){
    const cfg={
      blue:Math.random()<.25,
      hat:Math.random()<.36,
      scarf:Math.random()<.36,
      glasses:Math.random()<.32,
      item:["lettuce","carrot","balloon","flag","confetti","none"][Math.floor(Math.random()*6)],
      dance:Math.floor(Math.random()*3)
    };
    const snowy=reward==='snow', driving=reward==='car';
    const W=snowy?Math.min(340,innerWidth-16):driving?Math.min(480,innerWidth-16):102,H=snowy?Math.min(250,innerHeight-16):driving?Math.min(300,innerHeight-16):136;
    const viewportW=window.innerWidth,viewportH=window.innerHeight;
    const board=document.getElementById("board")?.getBoundingClientRect();
    const rand=(lo,hi)=>lo+Math.random()*Math.max(0,hi-lo);
    const overlaps=(x,y)=>board &&
      x<board.right+12&&x+W>board.left-12 &&
      y<board.bottom+12&&y+H>board.top-12;
    let px=Math.max(8,viewportW-W-14),py=Math.max(8,viewportH-H-20);
    const leftMax=Math.max(8,viewportW-W-8),topMax=Math.max(8,viewportH-H-8);
    for(let attempt=0;attempt<30;attempt++){
      const x=rand(8,leftMax),y=rand(8,topMax);
      if(!overlaps(x,y)){px=x;py=y;break;}
    }
    const wrap=document.createElement("div");
    wrap.className="igor-3d-rabbit";wrap.dataset.reward=reward;
    wrap.setAttribute("aria-hidden","true");
    Object.assign(wrap.style,{
      position:"fixed",left:Math.round(px)+"px",top:Math.round(py)+"px",
      width:W+"px",height:H+"px",pointerEvents:"none",zIndex:"10036",
      opacity:"0",transition:"opacity .16s ease"
    });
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
    
    // Sürücü ve yolcu farklı renklerde; geometriler ortak, ek çizim maliyeti düşük.
    root.name=driving?"reward-driver":"reward-rabbit";
    let passenger=null,passengerJoints=null;
    if(driving){
      passenger=root.clone(true);passenger.name="reward-passenger";passenger.visible=false;scene.add(passenger);
      root.visible=false;
      const passengerWhite=mat(cfg.blue?0xf5f1ed:0xbadfff),passengerBelly=mat(cfg.blue?0xfffbf6:0xf0f9ff);
      const passengerScarf=mat(cfg.blue?0x70bff4:0xf4b262),passengerBow=mat(0x9d89ec);
      passenger.traverse(o=>{
        if(!o.isMesh)return;
        if(o.material===white)o.material=passengerWhite;
        else if(o.material===belly)o.material=passengerBelly;
        else if(o.material===scarfMat)o.material=passengerScarf;
        else if(o.material===bow)o.material=passengerBow;
      });
      const cloneJoint=original=>passenger.children[root.children.indexOf(original)];
      passengerJoints={leftEar:cloneJoint(leftEar),rightEar:cloneJoint(rightEar),leftArm:cloneJoint(leftArm),
        rightArm:cloneJoint(rightArm),leftFoot:cloneJoint(leftFoot),rightFoot:cloneJoint(rightFoot),tail:cloneJoint(tail)};
      const passengerProp=passengerJoints.rightArm.children[rightArm.children.indexOf(handProp)];
      if(passengerProp)passengerProp.visible=false;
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
    const mode=cfg.dance;
    const beginning=performance.now();
    let raf=0,stopped=false,lastRender=0;
    function stop(){
      if(stopped)return;
      stopped=true;
      cancelAnimationFrame(raf);
      motor?.close();motor=null;
      wrap.remove();
      
      renderer.dispose();
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      if(session?.stop===stop){session=null;activeMode=null;}
    }
    function frame(now){
      if(stopped)return;
      const t=(now-beginning)/1000;
      if(t>=(driving?9.6:snowy?4.5:2.75)){stop();return;}
      if(now-lastRender<(driving?16:32)){raf=requestAnimationFrame(frame);return;}
      lastRender=now;
      if(t<.2)wrap.style.opacity=String(Math.min(1,t/.2));
      else if(t>(driving?9.3:snowy?4.2:2.45))wrap.style.opacity=String(Math.max(0,((driving?9.6:snowy?4.5:2.75)-t)/.3));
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
        const arrival=clamp(t/1.35),departure=clamp((t-8.15)/1.45);
        car.position.x=-8+7*(1-Math.pow(1-arrival,3))+10*departure*departure;
        car.rotation.z=.065*Math.sin(Math.PI*arrival)-.055*Math.sin(Math.PI*departure);
        const rev=arrival<1?1-arrival:departure>0?Math.min(1,.35+departure):.12;
        exhaust.forEach((p,i)=>{p.visible=(arrival<.35||departure>0)&&Math.sin(t*46+i*2)>.05;p.scale.x=.22+.20*rev+.10*Math.sin(t*31+i);});
        if(motor)motor.update(rev,arrival<1||departure>0,car.position.x/5);
        wheels.forEach(w=>w.rotation.z=-car.position.x/.54);
        const open=smooth((t-1.35)/.30)*(1-smooth((t-7.75)/.35));
        door.rotation.z=-1.38*open;
        const out=smooth((t-1.85)/.85),back=smooth((t-7.05)/.70),step=out*(1-back);
        root.visible=t>=1.85&&t<7.75;
        root.scale.setScalar(.42+.30*step);
        const pos=car.localToWorld(new T.Vector3(-.05+.77*step,.53*(1-step),.42+1.10*step));
        root.position.x=pos.x;root.position.z=pos.z;
        root.position.y=pos.y+(step>.99?root.position.y:.42*Math.sin(Math.PI*step));
        if(step<.99){root.rotation.z=-.30*(1-step);root.rotation.y=-.35*(1-step);}
        // İkinci tavşan aynı görünen kapıdan biraz sonra çıkar; solda dans eder
        // ve sürücüden önce araca döner. İki figür aynı anda görünür.
        const out2=smooth((t-2.48)/.88),back2=smooth((t-6.22)/.78),step2=out2*(1-back2);
        passenger.visible=t>=2.48&&t<7.0;
        passenger.scale.setScalar(.42+.30*step2);
        const swing=wave+2.2;
        const pos2=car.localToWorld(new T.Vector3(-.05-.83*step2,.53*(1-step2),.42+1.12*step2));
        passenger.position.set(pos2.x,pos2.y+(step2>.99?.21*Math.abs(Math.sin(swing)):.42*Math.sin(Math.PI*step2)),pos2.z);
        passenger.rotation.y=step2>.99?.32*Math.sin(swing*.49):.35*(1-step2);
        passenger.rotation.z=step2>.99?.17*Math.sin(swing*.6):.30*(1-step2);
        passengerJoints.leftEar.rotation.z=-.10+Math.sin(swing*.72)*.27;
        passengerJoints.rightEar.rotation.z=.10-Math.sin(swing*.82)*.24;
        passengerJoints.leftArm.rotation.z=Math.sin(swing)*.75-.28;
        passengerJoints.rightArm.rotation.z=-Math.sin(swing+.7)*.72+.33;
        passengerJoints.leftFoot.rotation.x=Math.sin(swing)*.5;
        passengerJoints.rightFoot.rotation.x=Math.sin(swing+Math.PI)*.5;
        passengerJoints.tail.rotation.y=Math.sin(swing*1.2)*.3;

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
    return {start(){document.body.appendChild(wrap);raf=requestAnimationFrame(frame)},stop};
  }
})();
