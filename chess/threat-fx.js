/* Satranç Tehdit Oku v3.12.3
   Tehdit eden taştan hedef taşa kırmızı ok çizer.
   Ok karelerin üstündedir; taşların altında kalır.
   Silah, görsel dosyası, tetik animasyonu veya ses içermez. */
(()=>{
"use strict";

const STORAGE_KEY="chess_threat_arrow_on";
const OLD_KEY="chess_threat_gun_on";
let enabled=(localStorage.getItem(STORAGE_KEY)??localStorage.getItem(OLD_KEY))==="on";
let pending=0, removal=0, active=null, lastPosition="", lastGame=null;
const side=p=>!p?null:p===p.toUpperCase()?"w":"b";
const notation=(f,r)=>"abcdefgh"[f]+(r+1);
const inside=(f,r)=>f>=0&&f<8&&r>=0&&r<8;

function stop(){
  clearTimeout(pending);clearTimeout(removal);
  pending=0;removal=0;
  active?.remove();active=null;
}

/* Açmazdaki taşlar da tehdit ettikleri kareleri kontrol eder. */
function attacks(board,f,r,tf,tr){
  const piece=board[r]?.[f];if(!piece)return false;
  const df=tf-f,dr=tr-r,x=Math.abs(df),y=Math.abs(dr),type=piece.toLowerCase();
  if(type==="p")return x===1&&dr===(side(piece)==="w"?1:-1);
  if(type==="n")return (x===1&&y===2)||(x===2&&y===1);
  if(type==="k")return Math.max(x,y)===1;
  const straight=df===0||dr===0,diagonal=x===y;
  if((type==="b"&&!diagonal)||(type==="r"&&!straight)||(type==="q"&&!straight&&!diagonal))return false;
  if((!straight&&!diagonal)||(!df&&!dr))return false;
  if(!["b","r","q"].includes(type))return false;
  const sf=Math.sign(df),sr=Math.sign(dr);
  for(let px=f+sf,py=r+sr;px!==tf||py!==tr;px+=sf,py+=sr){
    if(!inside(px,py)||board[py][px])return false;
  }
  return true;
}

function threat(game){
  const last=game.history?.[game.history.length-1];
  const move=last?.m;
  if(!move)return null;
  const board=game.board;
  const attacker=game.turn==="w"?"b":"w"; // Son hamle yapan taraf
  let chosen=null;
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){
    const p=board[r][f];
    if(!p||side(p)!==attacker)continue;
    for(let tr=0;tr<8;tr++)for(let tf=0;tf<8;tf++){
      const target=board[tr][tf];
      if(!target||side(target)===attacker||!attacks(board,f,r,tf,tr))continue;
      const from=notation(f,r),to=notation(tf,tr),type=target.toLowerCase();
      let priority=(from===move.to?500:0);
      priority+=type==="k"?300:type==="q"?90:type==="r"?60:(type==="b"||type==="n")?40:10;
      if(!chosen||priority>chosen.priority)chosen={from,to,priority};
    }
  }
  return chosen;
}

function svgNode(tag,attrs={}){
  const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
  return node;
}

function show(pair){
  if(!enabled)return;
  const board=document.getElementById("board");
  const source=board?.querySelector('.sq[data-sq="'+pair.from+'"]');
  const target=board?.querySelector('.sq[data-sq="'+pair.to+'"]');
  if(!source||!target)return;
  stop();
  const br=board.getBoundingClientRect();
  const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
  const x1=a.left+a.width/2-br.left,y1=a.top+a.height/2-br.top;
  const x2=b.left+b.width/2-br.left,y2=b.top+b.height/2-br.top;
  const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy);
  if(length<2)return;
  const ux=dx/length,uy=dy/length;
  const cell=Math.min(a.width,a.height);
  const sx=x1+ux*cell*.15,sy=y1+uy*cell*.15;
  const ex=x2-ux*cell*.24,ey=y2-uy*cell*.24;
  const headLength=Math.max(11,cell*.24),headHalf=Math.max(7,cell*.15);
  const bx=ex-ux*headLength,by=ey-uy*headLength;
  const lx=bx-uy*headHalf,ly=by+ux*headHalf;
  const rx=bx+uy*headHalf,ry=by-ux*headHalf;
  const shaftWidth=Math.max(5,cell*.105);

  const layer=document.createElement("div");
  layer.className="chess-threat-arrow-layer";
  layer.setAttribute("aria-hidden","true");
  const svg=svgNode("svg",{viewBox:"0 0 "+br.width+" "+br.height,width:"100%",height:"100%",preserveAspectRatio:"none"});
  const outline=svgNode("line",{x1:sx,y1:sy,x2:bx,y2:by,stroke:"rgba(255,255,255,.55)","stroke-width":shaftWidth+3,"stroke-linecap":"round"});
  const shaft=svgNode("line",{x1:sx,y1:sy,x2:bx,y2:by,stroke:"#e02027","stroke-width":shaftWidth,"stroke-linecap":"round"});
  const head=svgNode("polygon",{points:ex+","+ey+" "+lx+","+ly+" "+rx+","+ry,fill:"#e02027"});
  const start=svgNode("circle",{cx:sx,cy:sy,r:Math.max(3,cell*.065),fill:"#e02027"});
  svg.append(outline,shaft,head,start);
  layer.append(svg);
  board.append(layer);
  active=layer;
  removal=setTimeout(()=>{
    if(active===layer){layer.remove();active=null;}
  },2000);
}

function onRender(data){
  if(!data?.game)return;
  lastGame=data.game;
  const game=data.game;
  const signature=game.getFEN()+"#"+game.history.length;
  if(lastPosition===signature)return;
  lastPosition=signature;
  stop();
  if(!enabled||!game.history?.length)return;
  const pair=threat(game);
  if(pair)pending=setTimeout(()=>show(pair),680);
}

function init(){
  const checkbox=document.getElementById("threatGunToggle");
  if(!checkbox)return;
  checkbox.checked=enabled;
  checkbox.addEventListener("change",()=>{
    enabled=checkbox.checked;
    localStorage.setItem(STORAGE_KEY,enabled?"on":"off");
    stop();
    if(enabled&&lastGame?.history?.length){
      const pair=threat(lastGame);
      if(pair)show(pair);
    }
  });
}

window.ChessThreatFX={onRender,stop};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
else init();
})();