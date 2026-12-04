/* Chess threat effect v3.12.0: transparent revolver SVG, trigger and click.
   Does not affect legal moves or the chessboard's normal interaction. */
(()=>{
"use strict";
const KEY="chess_threat_gun_on";
let enabled=localStorage.getItem(KEY)==="on";
let pending=0,timer=0,clickTimer=0,active=null,lastKey="",lastSound=true,lastGame=null;
let audioContext=null;
const side=p=>!p?null:p===p.toUpperCase()?"w":"b";
const sq=(f,r)=>"abcdefgh"[f]+(r+1);
const inside=(f,r)=>f>=0&&f<8&&r>=0&&r<8;
function stop(){
  clearTimeout(pending);clearTimeout(timer);clearTimeout(clickTimer);
  active?.remove();active=null;
}
function armAudio(){
  if(!enabled)return;
  try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    const c=audioContext??(audioContext=new C());
    if(c.state==="suspended")c.resume().catch(()=>{});
  }catch(e){console.warn("Chess threat audio initialization",e);}
}
function click(){
  if(!lastSound)return;
  try{
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return;
    const c=audioContext??(audioContext=new C());
    if(c.state==="suspended")c.resume().catch(()=>{});
    const t=c.currentTime+.002,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
    o.type="square";o.frequency.setValueAtTime(930,t);o.frequency.exponentialRampToValueAtTime(265,t+.038);
    f.type="highpass";f.frequency.value=170;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.002);
    g.gain.exponentialRampToValueAtTime(.0001,t+.043);
    o.connect(f);f.connect(g);g.connect(c.destination);
    o.start(t);o.stop(t+.046);
    o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();};
  }catch(e){console.warn("Chess threat click unavailable",e);}
}
function attacks(board,f,r,tf,tr){
  const p=board[r][f];if(!p)return false;
  const df=tf-f,dr=tr-r,x=Math.abs(df),y=Math.abs(dr),k=p.toLowerCase();
  if(k==="p")return x===1&&dr===(side(p)==="w"?1:-1);
  if(k==="n")return x===1&&y===2||x===2&&y===1;
  if(k==="k")return Math.max(x,y)===1;
  const straight=df===0||dr===0,diag=x===y;
  if(k==="r"&&!straight||k==="b"&&!diag||k==="q"&&!straight&&!diag)return false;
  if(!straight&&!diag||!df&&!dr)return false;
  const sx=Math.sign(df),sy=Math.sign(dr);
  for(let px=f+sx,py=r+sy;px!==tf||py!==tr;px+=sx,py+=sy){
    if(!inside(px,py)||board[py][px])return false;
  }
  return true;
}
function findThreat(game){
  const last=game.history?.[game.history.length-1],m=last?.m;
  if(!m)return null;
  const board=game.board,own=game.turn==="w"?"b":"w",options=[];
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){
    const p=board[r][f];if(!p||side(p)!==own)continue;
    for(let tr=0;tr<8;tr++)for(let tf=0;tf<8;tf++){
      const target=board[tr][tf];if(!target||side(target)===own)continue;
      if(!attacks(board,f,r,tf,tr))continue;
      let priority=sq(f,r)===m.to?500:0;
      const t=target.toLowerCase();
      priority+=t==="k"?300:t==="q"?90:t==="r"?60:t==="n"||t==="b"?40:10;
      options.push({from:sq(f,r),to:sq(tf,tr),priority});
    }
  }
  options.sort((a,b)=>b.priority-a.priority);
  return options[0]||null;
}
const gunSVG=[
'<svg viewBox="0 0 310 176" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
'<defs><linearGradient id="tMetal" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#f8fafc"/><stop offset=".18" stop-color="#9ca4ac"/><stop offset=".4" stop-color="#f3f5f6"/><stop offset=".66" stop-color="#666e77"/><stop offset=".85" stop-color="#e6e8ea"/></linearGradient>',
'<linearGradient id="tCylinder" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#525961"/><stop offset=".25" stop-color="#dfe1e3"/><stop offset=".68" stop-color="#737b82"/><stop offset="1" stop-color="#f0f1f1"/></linearGradient>',
'<linearGradient id="tGrip" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#4f5258"/><stop offset="1" stop-color="#101216"/></linearGradient></defs>',
'<path d="M7 25 L150 25 L169 39 L169 72 L22 72 L7 61 Z" fill="url(#tMetal)" stroke="#4d5359" stroke-width="2"/>',
'<path d="M14 37 L166 37 M15 62 L166 62" fill="none" stroke="#fafafa" stroke-width="2" opacity=".8"/>',
'<path d="M13 21 H65 L82 26 H112 L119 20 H151" fill="none" stroke="#888e95" stroke-width="4"/>',
'<path d="M81 29 H104 M110 29 H133 M138 29 H151" stroke="#42474d" stroke-width="3"/>',
'<path d="M157 36 L224 35 L247 43 L247 66 L221 80 L162 76 Z" fill="url(#tMetal)" stroke="#5b6269" stroke-width="2"/>',
'<rect x="163" y="34" width="57" height="44" rx="8" fill="url(#tCylinder)" stroke="#454c54" stroke-width="2"/>',
'<path d="M170 40 H209 M170 71 H212 M173 55 H214" stroke="#fafafa" stroke-width="2" opacity=".65"/>',
'<ellipse cx="221" cy="56" rx="8" ry="21" fill="#6c7278" stroke="#eef0f1" stroke-width="2"/>',
'<path d="M218 39 L246 36 L259 29 L273 32 L274 53 L265 63 L248 63 L245 73 L243 99 L225 104 L211 87 L209 75 L221 72 Z" fill="url(#tMetal)" stroke="#50565d" stroke-width="2"/>',
'<path d="M260 34 Q271 18 287 27 Q278 29 271 40" fill="#8a8e95" stroke="#5b6065" stroke-width="2"/>',
'<path d="M247 76 Q256 80 255 92 Q255 112 239 117 Q224 119 219 106 Q216 91 227 88" fill="none" stroke="#7d8288" stroke-width="7"/>',
'<path class="threat-trigger" d="M240 82 Q233 93 237 105 Q239 111 244 108 Q238 95 245 84Z" fill="#363b42" stroke="#d7dadd" stroke-width="1.5"/>',
'<path d="M259 68 Q280 66 284 92 L302 142 Q307 160 290 167 L274 165 L253 135 L240 113 L244 87 Z" fill="url(#tGrip)" stroke="#12151a" stroke-width="3"/>',
'<path d="M253 93 L274 153 M260 90 L281 153 M267 89 L287 152" stroke="#81858b" stroke-width="1" opacity=".5"/>',
'<circle cx="286" cy="157" r="4" fill="#b9bbbf" stroke="#4a5056" stroke-width="1"/>',
'<circle cx="250" cy="52" r="6" fill="url(#tMetal)" stroke="#444c54" stroke-width="2"/>',
'</svg>'
].join("");
function show(pair){
  if(!enabled)return;
  const board=document.getElementById("board");
  const from=board?.querySelector('.sq[data-sq="'+pair.from+'"]');
  const to=board?.querySelector('.sq[data-sq="'+pair.to+'"]');
  if(!from||!to)return;
  stop();
  const br=board.getBoundingClientRect(),ar=from.getBoundingClientRect(),tr=to.getBoundingClientRect();
  const x=ar.left+ar.width/2-br.left,y=ar.top+ar.height/2-br.top;
  const dx=tr.left+tr.width/2-ar.left-ar.width/2;
  const dy=tr.top+tr.height/2-ar.top-ar.height/2;
  const right=dx>=0,angle=Math.atan2(dy,dx)-(right?0:Math.PI);
  const el=document.createElement("div");
  el.className="chess-threat-gun";
  el.innerHTML=gunSVG;
  el.style.cssText="position:absolute;z-index:110;pointer-events:none;left:"+x+"px;top:"+y+"px;width:"+Math.max(58,Math.min(112,ar.width*1.45))+"px;aspect-ratio:310/176;transform-origin:72% 33%;transform:translate(-72%,-33%) rotate("+angle+"rad) "+(right?"scaleX(-1)":"")+";filter:drop-shadow(0 1px 2px #0007)";
  board.appendChild(el);
  active=el;
  clickTimer=setTimeout(()=>{if(active===el)click();},455);
  timer=setTimeout(()=>{if(active===el){el.remove();active=null;}},2000);
}
function onRender(data){
  if(!data?.game)return;
  lastGame=data.game;lastSound=data.soundEnabled!==false;
  const game=data.game,key=game.getFEN()+"#"+game.history.length;
  if(lastKey===key)return;
  lastKey=key;
  clearTimeout(pending);
  if(!enabled||!game.history.length){stop();return;}
  const pair=findThreat(game);
  if(pair)pending=setTimeout(()=>show(pair),680);
  else stop();
}
function init(){
  const cb=document.getElementById("threatGunToggle");
  if(!cb)return;
  cb.checked=enabled;
  document.getElementById("board")?.addEventListener("pointerdown",armAudio,{passive:true});
  cb.addEventListener("change",()=>{
    enabled=cb.checked;
    localStorage.setItem(KEY,enabled?"on":"off");
    if(enabled)armAudio();
    stop();
    if(enabled&&lastGame?.history.length){
      const pair=findThreat(lastGame);
      if(pair)show(pair);
    }
  });
}
window.ChessThreatFX={onRender,stop};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();