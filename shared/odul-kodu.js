/* Ortak Ödül Kodu v1.8 — Satranç Igor kutlamasından ayrıştırıldı.
   Kullanım: OdulKodu.kutla();   OdulKodu.temizle();
   Havai fişek, konfeti, 3B tavşan, araba, kardan adam, paraşütlü uçak ve anime karakteri ödülleri.
   Üç boyutlu tavşan yüklenemezse satrançtaki SVG tavşan kullanılır.
*/
(()=>{"use strict";
const css="\n.igor-dance-rabbit{position:fixed;right:clamp(7px,4vw,72px);bottom:clamp(10px,4vh,55px);z-index:10036;width:92px;height:125px;pointer-events:none;transform-origin:50% 100%;animation:rbIn .32s ease-out both}\n.igor-dance-rabbit svg{width:100%;height:100%;overflow:visible}\n.igor-dance-rabbit .dancer{transform-origin:80px 180px}\n.igor-dance-rabbit.dance-hop .dancer{animation:rbHop .43s ease-in-out .3s 6}\n.igor-dance-rabbit.dance-twist .dancer{animation:rbTwist .31s ease-in-out .3s 8 alternate}\n.igor-dance-rabbit.dance-disco .dancer{animation:rbDisco .54s ease-in-out .3s 5}\n.igor-dance-rabbit .head{transform-origin:80px 95px;animation:rbHead .3s ease-in-out infinite alternate}\n.igor-dance-rabbit .earL{transform-origin:59px 74px;animation:rbEarL .24s ease-in-out infinite alternate}\n.igor-dance-rabbit .earR{transform-origin:101px 74px;animation:rbEarR .29s ease-in-out infinite alternate}\n.igor-dance-rabbit .armL{transform-origin:46px 125px;animation:rbArmL .26s ease-in-out infinite alternate}\n.igor-dance-rabbit .armR{transform-origin:114px 125px;animation:rbArmR .23s ease-in-out infinite alternate}\n.igor-dance-rabbit .legL{transform-origin:61px 174px;animation:rbLegL .34s ease-in-out infinite alternate}\n.igor-dance-rabbit .legR{transform-origin:99px 174px;animation:rbLegR .34s ease-in-out .17s infinite alternate}\n.igor-dance-rabbit .tail{transform-origin:117px 149px;animation:rbTail .24s ease-in-out infinite alternate}\n.igor-dance-rabbit .eyes{transform-origin:80px 94px;animation:rbBlink 2.1s linear infinite}\n.igor-dance-rabbit .party{transform-origin:136px 109px;animation:rbParty .28s ease-in-out infinite alternate}\n.igor-dance-rabbit .sparkle{position:absolute;color:#ffdb56;font-size:18px;text-shadow:0 0 3px #fff1a6;animation:rbSparkle .85s ease-in-out infinite alternate}\n.igor-dance-rabbit .s1{left:6%;top:17%}.igor-dance-rabbit .s2{right:3%;top:5%;animation-delay:.17s}.igor-dance-rabbit .s3{right:9%;top:46%;animation-delay:.41s}\n.igor-dance-rabbit.igor-rabbit-leave{animation:rbOut .27s ease-in both}\n.igor-dance-rabbit.igor-rabbit-leave .dancer{animation:none}\n@keyframes rbIn{from{opacity:0;transform:translateY(80px) scale(.65)}to{opacity:1;transform:translateY(0) scale(1)}}\n@keyframes rbHop{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-24px) rotate(9deg)}}\n@keyframes rbTwist{from{transform:translateY(0) rotate(-12deg) scaleX(.91)}to{transform:translateY(-10px) rotate(12deg) scaleX(1.06)}}\n@keyframes rbDisco{0%,100%{transform:translateY(0) rotate(-7deg)}25%{transform:translateY(-15px) rotate(14deg)}50%{transform:rotate(0)}75%{transform:translateY(-24px) rotate(-12deg)}}\n@keyframes rbOut{to{opacity:0;transform:translateY(80px) scale(.7)}}\n@keyframes rbHead{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}\n@keyframes rbEarL{from{transform:rotate(-22deg)}to{transform:rotate(15deg)}}\n@keyframes rbEarR{from{transform:rotate(21deg)}to{transform:rotate(-16deg)}}\n@keyframes rbArmL{from{transform:rotate(-34deg)}to{transform:rotate(31deg)}}\n@keyframes rbArmR{from{transform:rotate(32deg)}to{transform:rotate(-38deg)}}\n@keyframes rbLegL{from{transform:rotate(-19deg)}to{transform:rotate(21deg)}}\n@keyframes rbLegR{from{transform:rotate(20deg)}to{transform:rotate(-20deg)}}\n@keyframes rbTail{from{transform:rotate(-12deg) scale(.95)}to{transform:rotate(12deg) scale(1.1)}}\n@keyframes rbBlink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}\n@keyframes rbParty{from{transform:rotate(-15deg)}to{transform:rotate(17deg)}}\n@keyframes rbSparkle{from{opacity:.3;transform:translateY(3px) scale(.8)}to{opacity:1;transform:translateY(-7px) scale(1.2)}}\n@media(prefers-reduced-motion:reduce){.igor-dance-rabbit,.igor-dance-rabbit *{animation:none!important}}\n";
if(!document.getElementById("odul-kodu-stilleri")){
 const style=document.createElement("style");style.id="odul-kodu-stilleri";style.textContent=css;document.head.appendChild(style);
}
let igorFireworksCleanup=null, igorRabbitCleanup=null, lastCelebration=-Infinity;
function igorFireworks(){
    if(igorFireworksCleanup)igorFireworksCleanup();
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const canvas=document.createElement("canvas");
    canvas.setAttribute("aria-hidden","true");
    canvas.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:10035;pointer-events:none";
    const ctx=canvas.getContext("2d",{alpha:true});
    if(!ctx)return;
    const W=innerWidth,H=innerHeight;
    const res=Math.min(window.devicePixelRatio||1,1,1200/Math.max(W,H));
    canvas.width=Math.max(1,Math.round(W*res));
    canvas.height=Math.max(1,Math.round(H*res));
    ctx.setTransform(res,0,0,res,0,0);
    document.body.appendChild(canvas);
    // Darken the scene just before the first burst. A single CSS opacity
    // transition avoids the heavy per-frame DOM updates of older versions.
    const dim=document.createElement("div");
    dim.setAttribute("aria-hidden","true");
    dim.style.cssText="position:fixed;inset:0;z-index:10033;pointer-events:none;"+
      "background:#000;opacity:0;transition:opacity .16s ease";
    document.body.appendChild(dim);
    let dimEntry=requestAnimationFrame(()=>{
      if(dim.isConnected)dim.style.opacity="0.27";
    });
    const board=document.getElementById("board");
    const box=board?.getBoundingClientRect();
    const bx=box?box.left+box.width/2:W*.5;
    const by=box?box.top+box.height/2:H*.5;
    // One compositor-friendly board glow. Never change filter/shadow per frame.
    const glow=document.createElement("div");
    glow.setAttribute("aria-hidden","true");
    glow.style.cssText="position:fixed;inset:0;z-index:10034;pointer-events:none;opacity:0;"+
      "background:radial-gradient(ellipse "+Math.round(Math.max(box?.width||320,320)*1.2)+"px "+
      Math.round(Math.max(box?.height||320,320)*1.15)+"px at "+bx+"px "+by+
      "px,rgba(255,245,165,.37) 0%,rgba(255,178,68,.17) 37%,transparent 78%);"+
      "transition:opacity .14s ease";
    document.body.appendChild(glow);
    let frame=0,disposed=false;
    const started=performance.now();
    const colors=["#ffdf48","#ffffff","#ff743a","#56e1ff","#ac8aff","#6aff9b","#ff69c1"];
    // Random positions on each celebration, with a fifth burst close to the board.
    // Keep the same five bursts / 140 particles to avoid performance regression.
    const random=(min,max)=>min+Math.random()*(max-min);
    const bursts=[180,520,820,1160,1490].map((at,i)=>({
      x:i===2?Math.max(W*.15,Math.min(W*.85,bx+random(-W*.12,W*.12))):random(W*.15,W*.85),
      y:i===2?Math.max(H*.16,Math.min(H*.65,by+random(-H*.17,H*.03))):random(H*.17,H*.61),
      at
    }));
    const particles=[];
    for(const b of bursts){
      for(let i=0;i<28;i++){
        const a=i*Math.PI*2/28+(Math.random()-.5)*.15;
        const speed=110+Math.random()*125;
        particles.push({x:b.x,y:b.y,at:b.at,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          size:2.6+Math.random()*1.9,color:colors[Math.floor(Math.random()*colors.length)],
          life:940+Math.random()*420});
      }
    }
    function cleanup(){
      if(disposed)return;
      disposed=true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(dimEntry);
      canvas.remove();glow.remove();
      dim.style.opacity="0";
      // A detached scene should clean up immediately; the normal completion
      // gives a brief fade-out without obstructing mouse or touch events.
      if(!true)dim.remove();
      else setTimeout(()=>dim.remove(),180);
      if(igorFireworksCleanup===cleanup)igorFireworksCleanup=null;
    }
    igorFireworksCleanup=cleanup;
    function draw(now){
      if(disposed)return;
      const time=now-started;
      ctx.clearRect(0,0,W,H);
      // Strong, soft light pools. Only five gradients, none on individual particles.
      let glowStrength=0;
      for(const b of bursts){
        const age=time-b.at;
        if(age<0||age>460)continue;
        const strength=Math.pow(1-age/460,1.6);
        const radius=68+age*.32;
        const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,radius);
        g.addColorStop(0,"rgba(255,255,244,"+(strength*.94)+")");
        g.addColorStop(.18,"rgba(255,239,150,"+(strength*.60)+")");
        g.addColorStop(1,"rgba(255,119,48,0)");
        ctx.fillStyle=g;
        ctx.fillRect(b.x-radius,b.y-radius,2*radius,2*radius);
        glowStrength=Math.max(glowStrength,strength);
      }
      // Change one opacity at most once per burst period, not every animation frame.
      const lit=bursts.some(b=>time>=b.at&&time<b.at+420);
      const state=lit?"1":"0.2";
      if(glow.dataset.level!==state){glow.dataset.level=state;glow.style.opacity=state;}
      // Thick colored trails plus bright cores without GPU-heavy shadowBlur.
      for(const p of particles){
        const age=time-p.at;
        if(age<0||age>p.life)continue;
        const t=age/1000,alpha=Math.pow(1-age/p.life,1.1);
        const x=p.x+p.vx*t,y=p.y+p.vy*t+65*t*t;
        ctx.globalAlpha=alpha;
        ctx.strokeStyle=p.color;
        ctx.lineWidth=p.size;
        ctx.lineCap="round";
        ctx.beginPath();
        ctx.moveTo(x-p.vx*.048,y-p.vy*.048);
        ctx.lineTo(x,y);ctx.stroke();
        ctx.fillStyle="#fffef4";
        ctx.beginPath();ctx.arc(x,y,p.size*.65,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      if(time<2530&&true)frame=requestAnimationFrame(draw);
      else cleanup();
    }
    frame=requestAnimationFrame(draw);
  }
  
function igorDanceRabbitSvg(){
    if(igorRabbitCleanup)igorRabbitCleanup();
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const rabbit=document.createElement("div");
    const dances=["dance-hop","dance-twist","dance-disco"];
    rabbit.className="igor-dance-rabbit "+dances[Math.floor(Math.random()*dances.length)];
    rabbit.setAttribute("aria-hidden","true");
    rabbit.innerHTML="<span class=\"sparkle s1\">✦</span><span class=\"sparkle s2\">✧</span><span class=\"sparkle s3\">✦</span><svg viewBox=\"0 0 160 210\" xmlns=\"http://www.w3.org/2000/svg\">\n<ellipse cx=\"80\" cy=\"198\" rx=\"43\" ry=\"7\" opacity=\".14\" fill=\"#222\"/>\n<g class=\"dancer\">\n<g class=\"tail\"><circle cx=\"117\" cy=\"151\" r=\"12\" fill=\"#fffefa\" stroke=\"#988c8e\" stroke-width=\"2\"/></g>\n<g class=\"earL\"><ellipse cx=\"60\" cy=\"42\" rx=\"13\" ry=\"37\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2.4\"/><ellipse cx=\"60\" cy=\"41\" rx=\"7\" ry=\"28\" fill=\"#f6aebf\"/></g>\n<g class=\"earR\"><ellipse cx=\"100\" cy=\"42\" rx=\"13\" ry=\"37\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2.4\"/><ellipse cx=\"100\" cy=\"41\" rx=\"7\" ry=\"28\" fill=\"#f6aebf\"/></g>\n<g class=\"armL\"><ellipse cx=\"43\" cy=\"133\" rx=\"13\" ry=\"29\" transform=\"rotate(-40 43 133)\" fill=\"#f0ece8\" stroke=\"#948b8c\" stroke-width=\"2\"/><circle cx=\"23\" cy=\"113\" r=\"9\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2\"/></g>\n<g class=\"armR\"><ellipse cx=\"117\" cy=\"133\" rx=\"13\" ry=\"29\" transform=\"rotate(40 117 133)\" fill=\"#f0ece8\" stroke=\"#948b8c\" stroke-width=\"2\"/><circle cx=\"137\" cy=\"113\" r=\"9\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2\"/></g>\n<ellipse cx=\"80\" cy=\"145\" rx=\"35\" ry=\"44\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2.5\"/>\n<ellipse cx=\"80\" cy=\"152\" rx=\"22\" ry=\"28\" fill=\"#fffdfa\"/>\n<g class=\"legL\"><ellipse cx=\"59\" cy=\"182\" rx=\"22\" ry=\"12\" fill=\"#f5f0eb\" stroke=\"#948b8c\" stroke-width=\"2\"/><ellipse cx=\"52\" cy=\"182\" rx=\"6\" ry=\"3\" fill=\"#f6adbf\"/></g>\n<g class=\"legR\"><ellipse cx=\"101\" cy=\"182\" rx=\"22\" ry=\"12\" fill=\"#f5f0eb\" stroke=\"#948b8c\" stroke-width=\"2\"/><ellipse cx=\"108\" cy=\"182\" rx=\"6\" ry=\"3\" fill=\"#f6adbf\"/></g>\n<g class=\"head\">\n<circle cx=\"80\" cy=\"94\" r=\"37\" fill=\"#f8f5f1\" stroke=\"#948b8c\" stroke-width=\"2.5\"/>\n<g class=\"eyes\"><ellipse cx=\"65\" cy=\"93\" rx=\"4.2\" ry=\"6\" fill=\"#29252e\"/><ellipse cx=\"95\" cy=\"93\" rx=\"4.2\" ry=\"6\" fill=\"#29252e\"/><circle cx=\"66\" cy=\"91\" r=\"1.4\" fill=\"white\"/><circle cx=\"96\" cy=\"91\" r=\"1.4\" fill=\"white\"/></g>\n<ellipse cx=\"55\" cy=\"104\" rx=\"6\" ry=\"5\" fill=\"#f7aebf\" opacity=\".65\"/><ellipse cx=\"105\" cy=\"104\" rx=\"6\" ry=\"5\" fill=\"#f7aebf\" opacity=\".65\"/>\n<ellipse cx=\"80\" cy=\"106\" rx=\"7.5\" ry=\"5.5\" fill=\"#e98ea4\"/>\n<path d=\"M80 111v4m0 0q-7 10-15 1m15-1q7 10 15 1\" fill=\"none\" stroke=\"#65595d\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>\n<path d=\"M56 104l-13-3m13 8l-13 2m61-7l13-3m-13 8l13 2\" stroke=\"#948b8c\" stroke-width=\"1.5\" fill=\"none\"/>\n</g>\n<g class=\"bow\"><path d=\"M79 128l-15-8v17zM81 128l15-8v17z\" fill=\"#ed5d8c\" stroke=\"#bc456d\" stroke-width=\"1.5\"/><circle cx=\"80\" cy=\"128\" r=\"4.5\" fill=\"#ffda64\" stroke=\"#c99b38\" stroke-width=\"1.2\"/></g>\n<g class=\"party\"><path d=\"M131 112l13-14 7 6-14 14z\" fill=\"#ffce5b\" stroke=\"#ac8738\" stroke-width=\"1.5\"/><path d=\"M144 98l-5-18m6 18l11-16m-13 15l-12-12\" stroke=\"#fa719c\" stroke-width=\"2.8\"/><path d=\"M145 98l0-23m0 23l15-6\" stroke=\"#67cbee\" stroke-width=\"2.4\"/><circle cx=\"146\" cy=\"76\" r=\"3\" fill=\"#ffcf56\"/><circle cx=\"158\" cy=\"86\" r=\"3\" fill=\"#986eeb\"/><rect x=\"132\" y=\"73\" width=\"5\" height=\"5\" transform=\"rotate(25 132 73)\" fill=\"#71db9f\"/><rect x=\"157\" y=\"71\" width=\"5\" height=\"5\" transform=\"rotate(-30 157 71)\" fill=\"#ff7a7a\"/></g>\n</g></svg>";
    document.body.appendChild(rabbit);
    let finished=false;
    const timers=[];
    const cleanup=()=>{
      if(finished)return;
      finished=true;
      timers.forEach(clearTimeout);
      rabbit.remove();
      if(igorRabbitCleanup===cleanup)igorRabbitCleanup=null;
    };
    igorRabbitCleanup=cleanup;
    timers.push(setTimeout(()=>rabbit.classList.add("igor-rabbit-leave"),2530));
    timers.push(setTimeout(cleanup,2830));
  }
  
// Bütün OdulKodu kullanan sayfalarda ortak tercih kutuları.
// Kutular ödül verildiğinde görünür, değerleri diğer sayfalarda da korunur.
// Ses ayrı, beş ana ödül ayrı ayrı seçilebilir. Tercihler bütün uygulamalarda ortaktır.
const preferenceKey="projeler.odul.tercihler.v2";
const rewardModes=["snow","rabbit","car","plane","anime"];
const preferenceKeys=["sound",...rewardModes];
const defaultPreferences=()=>({sound:true,snow:true,rabbit:true,car:true,plane:true,anime:true});
let rewardPreferences=defaultPreferences();
try{
 const saved=localStorage.getItem(preferenceKey);
 if(saved){
  const previous=JSON.parse(saved);
  for(const key of preferenceKeys)if(typeof previous?.[key]==="boolean")rewardPreferences[key]=previous[key];
  // Yeni ödül, tüm karakterleri daha önce kapatan kullanıcıları etkilemez.
  if(typeof previous?.anime!=="boolean"&&["snow","rabbit","car","plane"].every(k=>!rewardPreferences[k]))rewardPreferences.anime=false;
 }else{
  // v1'de "Tavşan" bütün karakter ödüllerini açıp kapatıyordu.
  const old=localStorage.getItem("projeler.odul.tercihler.v1");
  const previous=old?JSON.parse(old):null;
  const legacySound=localStorage.getItem("chess_igor_victory_sound");
  const legacyRabbit=localStorage.getItem("chess_igor_rabbit");
  const enabled=typeof previous?.rabbit==="boolean"?previous.rabbit:legacyRabbit!=="off";
  rewardPreferences.sound=typeof previous?.sound==="boolean"?previous.sound:legacySound!=="off";
  for(const key of rewardModes)rewardPreferences[key]=enabled;
  localStorage.setItem(preferenceKey,JSON.stringify(rewardPreferences));
 }
}catch(e){}
let rewardControls=null,hidePreferencesTimer=null,keepControls=false;
const rewardLabels={
 tr:{sound:"Ses",snow:"Kardan Adam",rabbit:"Tavşan",car:"Araba",plane:"Uçak",anime:"Anime karakteri",group:"Ödül tercihleri"},
 de:{sound:"Ton",snow:"Schneemann",rabbit:"Hase",car:"Auto",plane:"Flugzeug",anime:"Animefigur",group:"Belohnungen"},
 en:{sound:"Sound",snow:"Snowman",rabbit:"Rabbit",car:"Car",plane:"Airplane",anime:"Anime character",group:"Reward choices"}
};
function rewardLanguage(){
 const candidates=[document.getElementById("simpleLang")?.value,document.getElementById("lang")?.value,
  document.getElementById("language")?.value,document.documentElement?.lang];
 try{candidates.push(localStorage.getItem("learnLanguage"));}catch(e){}
 return candidates.find(x=>rewardLabels[x])||"tr";
}
function getPreferences(){return {...rewardPreferences};}
function enabledRewards(){return rewardModes.filter(mode=>rewardPreferences[mode]);}
function syncControlLabels(){
 if(!rewardControls)return;
 const labels=rewardLabels[rewardLanguage()];
 rewardControls.setAttribute("aria-label",labels.group);
 for(const input of rewardControls.querySelectorAll("[data-reward-option]")){
  const label=input.parentNode?.lastChild;
  if(label&&label.nodeType===3)label.textContent=labels[input.dataset.rewardOption];
 }
}
function applyPreferences(patch,persist=true){
 if(!patch||typeof patch!=="object")return getPreferences();
 for(const key of preferenceKeys)if(typeof patch[key]==="boolean")rewardPreferences[key]=patch[key];
 if(persist)try{localStorage.setItem(preferenceKey,JSON.stringify(rewardPreferences))}catch(e){}
 if(!rewardPreferences.sound)stopSound();
 else if(persist&&patch.sound===true)primeSound();
 if(!rewardPreferences.rabbit)igorRabbitCleanup?.();
 const active=window.Reward3DRabbit?.activeReward?.();
 if((active&&!rewardPreferences[active])||!enabledRewards().length)window.Reward3DRabbit?.stop();
 for(const input of rewardControls?.querySelectorAll("[data-reward-option]")||[])input.checked=rewardPreferences[input.dataset.rewardOption];
 document.dispatchEvent(new CustomEvent("odul-tercih-degisti",{detail:getPreferences()}));
 return getPreferences();
}
window.addEventListener("storage",e=>{
 if(e.key===preferenceKey)try{applyPreferences(e.newValue?JSON.parse(e.newValue):defaultPreferences(),false)}catch(err){}
});
document.addEventListener("change",e=>{if(["simpleLang","lang","language"].includes(e.target?.id))syncControlLabels();});
function inlineControls(box,toolbar){
 box.style.position="static";
 box.style.flex="0 1 auto";
 box.style.maxWidth="100%";
 box.style.background="transparent";
 box.style.border="0";
 box.style.boxShadow="none";
 box.style.left=box.style.top=box.style.right=box.style.bottom="auto";
 if(box.parentNode!==toolbar)toolbar.insertBefore(box,toolbar.firstChild);
}
function prepareRewardControls(host=null){
 if(rewardControls?.isConnected){
  if(host)inlineControls(rewardControls,host);
  syncControlLabels();
  return rewardControls;
 }
 const box=document.createElement("div");
 box.id="odul-tercih-kutulari";
 box.setAttribute("role","group");
 box.setAttribute("aria-label",rewardLabels[rewardLanguage()].group);
 box.style.cssText="display:none;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 12px;padding:4px 6px;font:600 14px system-ui,Arial,sans-serif;color:#29364a;box-sizing:border-box;max-width:min(96vw,600px)";
 for(const key of preferenceKeys){
  const label=document.createElement("label");
  label.style.cssText="display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap";
  const input=document.createElement("input");
  input.type="checkbox";
  input.checked=!!rewardPreferences[key];
  input.dataset.rewardOption=key;
  input.style.cssText="width:17px;height:17px;margin:0;accent-color:#2874c6;cursor:pointer";
  input.addEventListener("change",()=>applyPreferences({[key]:input.checked}));
  label.append(input,document.createTextNode(rewardLabels[rewardLanguage()][key]));
  box.appendChild(label);
 }
 const toolbar=host||document.querySelector(".bottom");
 if(toolbar)inlineControls(box,toolbar);
 else{
  // Ekranın boş bir bölümünde, panel ve düğmelerin üzerine gelmeden göster.
  box.style.position="fixed";
  box.style.zIndex="10039";
  box.style.background="white";
  box.style.border="0";
  box.style.borderRadius="8px";
  box.style.boxShadow="0 2px 8px #0002";
  document.body.appendChild(box);
 }
 rewardControls=box;
 return box;
}
function placeRewardControls(){
 const box=rewardControls;
 if(!box||box.style.position!=="fixed")return;
 // Prefer top-right; never cover an existing button, select, or visible toolbar.
 const margin=12,rect=box.getBoundingClientRect(),width=rect.width,height=rect.height;
 const maxX=Math.max(margin,innerWidth-width-margin);
 const maxY=Math.max(margin,innerHeight-height-margin);
 const xs=[maxX,margin,Math.max(margin,(innerWidth-width)/2)];
 const ys=[margin,Math.max(margin,innerHeight-height-margin),Math.max(margin,(innerHeight-height)/2)];
 const obstacles=[...document.querySelectorAll("button,select,.top,.bottom,#targetR,#cameraDebug")]
  .filter(el=>el!==box&&!box.contains(el))
  .map(el=>el.getBoundingClientRect())
  .filter(r=>r.width>0&&r.height>0);
 let best={x:xs[0],y:ys[0],score:Infinity};
 for(const y of ys)for(const x of xs){
  const overlap=obstacles.reduce((sum,r)=>{
   const w=Math.max(0,Math.min(x+width,r.right)-Math.max(x,r.left));
   const h=Math.max(0,Math.min(y+height,r.bottom)-Math.max(y,r.top));
   return sum+w*h;
  },0);
  const score=overlap+(x===maxX?0:1)+(y===margin?0:1);
  if(score<best.score)best={x,y,score};
 }
 box.style.left=best.x+"px";
 box.style.top=best.y+"px";
 box.style.right="auto";
 box.style.bottom="auto";
}
function showRewardControls(){
 const box=prepareRewardControls();
 box.style.display="flex";
 placeRewardControls();
 clearTimeout(hidePreferencesTimer);
 if(!keepControls)hidePreferencesTimer=setTimeout(()=>{if(box.isConnected)box.style.display="none"},10000);
}
window.addEventListener("resize",()=>{if(rewardControls?.style.display==="flex")placeRewardControls()});
const rewardScriptUrl=document.currentScript?.src||document.baseURI;
const victoryUrl=new URL("../chess/sounds/igor-8bit-victory.mp3?v=1.6",rewardScriptUrl).href;
let victorySound=null,sharedAudio=null,victoryBuffer=null,bufferPending=null,musicTimer=0,musicTicket=0,musicNodes=[];
function audioContext(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  if(!sharedAudio||sharedAudio.state==="closed"){sharedAudio=new AC();victoryBuffer=null;bufferPending=null;}
  if(sharedAudio.state!=="running")sharedAudio.resume().catch(()=>{});
  return sharedAudio;
 }catch(e){return null;}
}
function primeSound(){
 // Bir kere açılan Web Audio bağlamı hem müzik hem motorlar için kullanılır.
 const ctx=audioContext();
 if(ctx&&!victoryBuffer&&!bufferPending&&typeof fetch==="function"){
  bufferPending=fetch(victoryUrl).then(r=>{if(!r.ok)throw Error("Reward audio download");return r.arrayBuffer();})
   .then(data=>ctx.decodeAudioData(data)).then(buffer=>{if(sharedAudio===ctx)victoryBuffer=buffer;return buffer;})
   .catch(()=>null);
 }
 try{
  if(!victorySound){victorySound=new Audio(victoryUrl);victorySound.preload="auto";victorySound.volume=.58;}
  return victorySound;
 }catch(e){return null;}
}
function stopSound(){
 ++musicTicket;clearTimeout(musicTimer);musicTimer=0;
 for(const node of musicNodes){try{node.stop?.();}catch(e){}try{node.disconnect?.();}catch(e){}}
 musicNodes=[];
 try{victorySound?.pause();}catch(e){}
}
function playFallbackJingle(ctx){
 // Ses dosyası ulaşılamazsa ödül yine duyulur: özgün kısa 8-bit tarzı başarı dizisi.
 const start=ctx.currentTime+.015,notes=[523.25,659.25,783.99,1046.50,783.99,1046.50,1318.51];
 const bus=ctx.createGain();bus.gain.value=.18;bus.connect(ctx.destination);musicNodes.push(bus);
 notes.forEach((hz,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),at=start+i*.115,duration=i===notes.length-1?.34:.105;
  o.type="triangle";o.frequency.value=hz;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.42,at+.012);g.gain.exponentialRampToValueAtTime(.001,at+duration);
  o.connect(g);g.connect(bus);o.start(at);o.stop(at+duration+.01);musicNodes.push(o,g);
 });
}
function playSound(soundAllowed){
 stopSound();const mine=musicTicket,media=primeSound(),ctx=sharedAudio;
 let started=false;
 const valid=()=>!started&&mine===musicTicket&&soundAllowed();
 function fallback(){
  if(!valid())return;started=true;
  if(ctx&&ctx.state==="running")try{playFallbackJingle(ctx);}catch(e){}
 }
 function fromBuffer(buffer){
  if(!valid()||!ctx||ctx.state!=="running"||!buffer)return false;
  try{
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;gain.gain.value=.60;source.connect(gain);gain.connect(ctx.destination);
   source.start();musicNodes.push(source,gain);started=true;return true;
  }catch(e){return false;}
 }
 function fromMedia(){
  if(!valid())return;
  if(ctx?.state==="running"&&victoryBuffer&&fromBuffer(victoryBuffer))return;
  if(media){
   try{
    media.currentTime=0;started=true;
    Promise.resolve(media.play()).then(()=>{if(mine===musicTicket&&!soundAllowed())media.pause();}).catch(()=>{started=false;fallback();});
    return;
   }catch(e){started=false;}
  }
  fallback();
 }
 // Web Audio buffer, başarı daha sonra gösterilse bile önceden açılmış bağlamda çalar.
 if(victoryBuffer&&fromBuffer(victoryBuffer))return;
 if(ctx&&bufferPending){
  musicTimer=setTimeout(()=>{if(!fromBuffer(victoryBuffer))fromMedia();},320);
  bufferPending.then(buffer=>{if(!valid())return;clearTimeout(musicTimer);musicTimer=0;if(!fromBuffer(buffer))fromMedia();});
 }else fromMedia();
}
// Fare, dokunma ve klavye ile gerçek ilk etkileşimde tarayıcının ses kilidini aç.
for(const type of ["pointerdown","pointerup","keydown","click"])document.addEventListener(type,()=>{
 if(rewardPreferences.sound&&(!sharedAudio||sharedAudio.state!=="running"||!bufferPending))primeSound();
},{capture:true,passive:true});
function pinControls(){keepControls=true;showRewardControls();}
function mountControls(host){if(!host)return null;keepControls=true;clearTimeout(hidePreferencesTimer);const box=prepareRewardControls(host);box.style.display="flex";return box;}
function kutla(options={}){
 const now=performance.now();if(now-lastCelebration<650)return;
 lastCelebration=now;
 if(options.controls!==false)showRewardControls();
 const soundAllowed=()=>options.sound!==false&&rewardPreferences.sound&&
   (typeof options.soundAllowed!=="function"||options.soundAllowed());
 if(soundAllowed())playSound(soundAllowed);
 igorFireworks();
 const allowed=enabledRewards();
 igorRabbitCleanup?.();
 if(options.rabbit===false||!allowed.length||(rewardModes.includes(options.reward)&&!allowed.includes(options.reward))){
  window.Reward3DRabbit?.stop();return;
 }
 if(window.Reward3DRabbit){
  window.Reward3DRabbit.dance(chosen=>{
   // WebGL yoksa başka, işaretsiz bir ödülle değiştirme.
   if(chosen!=="rabbit"||!rewardPreferences.rabbit)return;
   igorDanceRabbitSvg();return igorRabbitCleanup;
  },options.reward,soundAllowed,allowed);
 }else if(allowed.includes("rabbit")&&(!options.reward||options.reward==="rabbit"))igorDanceRabbitSvg();
}
function temizle(){
 stopSound();
 igorFireworksCleanup?.();igorRabbitCleanup?.();window.Reward3DRabbit?.stop();
}
window.OdulKodu=Object.freeze({kutla,temizle,getPreferences,setPreferences:applyPreferences,primeSound,stopSound,audioContext,pinControls,mountControls,enabledRewards,version:"1.8"});
})();
