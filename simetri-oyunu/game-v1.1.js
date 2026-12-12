(()=>{
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('board'),ctx=canvas.getContext('2d');
const sourceShape=$('sourceShape');
const svgNS='http://www.w3.org/2000/svg';
function svgElement(tag,attrs){
 const e=document.createElementNS(svgNS,tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
 return e;
}
const TWO=Math.PI*2,CHARS='ABCDEF',HALF=6,IN=.35;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(x,y)=>({x,y});
const add=(a,b)=>V(a.x+b.x,a.y+b.y),sub=(a,b)=>V(a.x-b.x,a.y-b.y),mul=(a,k)=>V(a.x*k,a.y*k);
const dot=(a,b)=>a.x*b.x+a.y*b.y,mag=a=>Math.hypot(a.x,a.y),dist=(a,b)=>mag(sub(a,b)),unit=a=>mul(a,1/Math.max(1e-8,mag(a)));
const cross=(a,b)=>a.x*b.y-a.y*b.x,from=a=>V(Math.cos(a),Math.sin(a));
const rotate=(p,a)=>V(p.x*Math.cos(a)-p.y*Math.sin(a),p.x*Math.sin(a)+p.y*Math.cos(a));
const angleDist=(a,b)=>Math.acos(clamp(Math.abs(Math.cos(a-b)),0,1));
const LANG={
 tr:{title:'Simetri Oyunu · Gönyeyle Yansıtma',axes:'Eksenler',g:'Yatay g',h:'Düşey h',l:'Eğik l',task:'Soru',optg:"Şekli g'de yansıt",opth:"Şekli h'de yansıt",optgh:"Önce g'de, sonra h'de yansıt",optl:"Şekli l'de yansıt",askg:"Şekli g'de yansıt.",askh:"Şekli h'de yansıt.",askgh:"Şekli önce g'de, sonra h'de yansıt.",askl:"Şekli l'de yansıt.",extras:'⚙ Görünüm ve düzenleme',stepMeasure:'3/3 · Gönyeyi oynatmadan, sıfırdan iki yana eşit uzaklığı ölç. {p}′ noktasına tıkla.',stepAxis:'1/3 · Gönyenin kırmızı kesikli sıfır çizgisini {a} eksenine yapıştır. Önce yalnızca ekseni hizala.',stepPoint:'2/3 · Eksen yakalandı! Gönyeyi eksen boyunca kaydır; sıfır çizgisi {p} noktasının hizasına gelsin.',stepMark:'3/3 · {p} noktasından sıfır çizgisi boyunca karşı tarafa aynı uzaklığı ölç ve {p}′ noktasını koy.',new:'Yeni şekil',grid:'Kareli zemin',normal:'Normal',aligned:'Eksene hizalı',off:'Kapalı',editOn:'Nokta / Eksen taşı: Açık',editOff:'Nokta / Eksen taşı: Kapalı',fit:'Sığdır',rotate:'Gönyeyi döndür',stepAlign:'{p} kırmızı yanıp sönüyor. Gönyenin SIFIR kenarını {a} eksenine taşı ve çakıştır.',stepMark:"Eksenden eşit uzaklığı ölç. Karşı tarafta {p}' noktasını tıkla.",stepLine:"{a}' ile {b}' noktalarına gönyenin düz kenarını hizala; taşı ve döndür.",stepDraw:"Ok yönünde {a}' noktasından {b}' noktasına gönyenin kenarı boyunca sürükle.",done:'Bravo! Şekli doğru yansıttın.',next:'İlk yansıtma tamam! Şimdi h eksenine göre yansıt.',good:'Tamam! Yapıştı.',bad:'Biraz daha yaklaştır ve gönye ile ölç.',lineBad:'Düz kenarı izle ve hedef noktaya kadar sürükle.',editHint:'Düzenleme etkin. Noktaları ve eksenleri sürükleyebilirsin.',constraint:'Şekil eksenin tek yanında ve yeterince uzağında kalmalı.',helpTitle:'Nasıl oynanır?',help:'1. Yanıp sönen noktayı izle. 2. Gönyeyi sürükle ve sıfır kenarını eksenle çakıştır. Gönye yaklaşınca otomatik yapışır. 3. Karşı tarafta eşit uzaklıktaki noktayı tıkla. 4. İki nokta olunca gönyenin düz kenarını aralarına hizala ve oku izleyerek çiz. Fare tekeriyle yakınlaştır. İki gridden yalnızca biri açık olabilir. Düzenleme düğmesiyle noktaları ve eksenleri hareket ettirebilirsin.',pass:'Yansıtma',open:'Açık',closed:'Kapalı'},
 de:{title:'Spiegelungsspiel · Geodreieck',axes:'Achsen',g:'Waagrecht g',h:'Senkrecht h',l:'Schräg l',task:'Aufgabe',optg:'Spiegle an g',opth:'Spiegle an h',optgh:'Zuerst g, dann h',optl:'Spiegle an l',askg:'Spiegle die Figur an g.',askh:'Spiegle die Figur an h.',askgh:'Spiegle zuerst an g, dann an h.',askl:'Spiegle die Figur an l.',extras:'⚙ Ansicht und Bearbeiten',stepMeasure:'3/3 · Miss auf beiden Seiten der Null den gleichen Abstand. Klicke {p}′.',stepAxis:'1/3 · Lege zuerst die rote gestrichelte Nullachse auf {a}.',stepPoint:'2/3 · Achse eingerastet! Schiebe entlang der Achse bis Punkt {p}.',stepMark:'3/3 · Miss den gleichen Abstand auf der anderen Seite und setze {p}′.',new:'Neue Figur',grid:'Raster',normal:'Normal',aligned:'An Achse',off:'Aus',editOn:'Punkte / Achsen: An',editOff:'Punkte / Achsen: Aus',fit:'Einpassen',rotate:'Geodreieck drehen',stepAlign:'Punkt {p} blinkt. Lege die NULLKANTE des Geodreiecks auf Achse {a}.',stepMark:"Miss den gleichen Abstand. Klicke Punkt {p}' auf der anderen Seite.",stepLine:"Lege die gerade Kante durch {a}' und {b}'. Bewege und drehe das Geodreieck.",stepDraw:"Ziehe entlang der Kante von {a}' nach {b}'.",done:'Super! Richtig gespiegelt.',next:'Die erste Spiegelung ist fertig. Jetzt an h.',good:'Gut! Eingerastet.',bad:'Noch etwas näher. Miss mit dem Geodreieck.',lineBad:'Folge der Kante bis zum Zielpunkt.',editHint:'Bearbeiten ist an. Bewege Punkte und Achsen.',constraint:'Die Figur muss auf einer Seite und weit genug von der Achse bleiben.',helpTitle:'Wie geht das?',help:'1. Den blinkenden Punkt finden. 2. Die Nullkante des Geodreiecks auf die Spiegelachse legen. Sie rastet ein. 3. Gegenüber den gleichen Abstand markieren. 4. Zwei gespiegelte Punkte mit der geraden Kante verbinden. Mausrad: Zoom. Entweder normales oder ausgerichtetes Raster. Im Bearbeitungsmodus Punkte und Achsen bewegen.',pass:'Spiegelung',open:'Offen',closed:'Geschlossen'},
 en:{title:'Reflection Game · Set Square',axes:'Axes',g:'Horizontal g',h:'Vertical h',l:'Slanted l',task:'Question',optg:'Reflect in g',opth:'Reflect in h',optgh:'First g, then h',optl:'Reflect in l',askg:'Reflect the shape in g.',askh:'Reflect the shape in h.',askgh:'Reflect first in g, then h.',askl:'Reflect the shape in l.',extras:'⚙ View and editing',stepMeasure:'3/3 · Measure the same distance on both sides of zero. Click {p}′.',stepAxis:'1/3 · First snap the red dashed zero axis onto mirror axis {a}.',stepPoint:'2/3 · Axis snapped! Slide along it to line up with {p}.',stepMark:'3/3 · Measure the same distance across and mark {p}′.',new:'New shape',grid:'Grid',normal:'Normal',aligned:'Axis aligned',off:'Off',editOn:'Move points / axes: On',editOff:'Move points / axes: Off',fit:'Fit',rotate:'Rotate set square',stepAlign:'Point {p} blinks. Match the set square ZERO EDGE with axis {a}.',stepMark:"Measure the same distance. Click to mark {p}' opposite the axis.",stepLine:"Place the straight edge along {a}' and {b}'. Drag and rotate the set square.",stepDraw:"Drag from {a}' to {b}' along the straight edge.",done:'Great! Reflection complete.',next:'First reflection done! Now reflect in h.',good:'Good! Snapped.',bad:'Move a little closer. Measure with the set square.',lineBad:'Follow the edge all the way to the end.',editHint:'Editing on. Drag points and axes.',constraint:'Keep all vertices on one side and away from the axis.',helpTitle:'How to play',help:'1. Find the blinking point. 2. Move the set square and align its zero edge to the mirror axis; it snaps. 3. Mark the equally distant point on the other side. 4. After two points, align the straight edge and drag from start to finish. Wheel to zoom. Two exclusive grid types, or none. Toggle editing to drag vertices and axes.',pass:'Reflection',open:'Open',closed:'Closed'}
};
let language='tr',kind='g',active={g:true,h:true,l:false},grid='normal',editing=false;
let axes={},original=[],input=[],output=[],ghost=null,closed=true;
let pass=0,index=0,stage='alignAxis',closing=false,completed=[],segments=[],targetAxis='g';
let W=800,H=600,DPR=1,scale=32,origin=V(400,370),ruler={p:V(0,0),a:0};
let gesture=null,preview=null,toastUntil=0,mouse=V(0,0),snapAt=0,topLimit=190,bottomLimit=120;
let pointerId=null,editHasMoved=false;
const t=()=>LANG[language];
const txt=(key,obj={})=>t()[key].replace(/\{(\w+)\}/g,(a,k)=>obj[k]===undefined?a:obj[k]);
const axdir=a=>from(a.a),axnormal=a=>V(-Math.sin(a.a),Math.cos(a.a));
const signDist=(p,a)=>dot(sub(p,a.p),axnormal(a));
const foot=(p,a)=>add(a.p,mul(axdir(a),dot(sub(p,a.p),axdir(a))));
const reflect=(p,a)=>sub(p,mul(axnormal(a),2*signDist(p,a)));
const S=p=>V(origin.x+p.x*scale,origin.y+p.y*scale);
const U=p=>V((p.x-origin.x)/scale,(p.y-origin.y)/scale);
const pixdist=(p,q)=>dist(S(p),S(q));
const axisSequence=()=>kind==='gh'?['g','h']:[kind];
const stageshape=()=>{let p=original;const all=[...p];for(const k of axisSequence()){p=p.map(x=>reflect(x,axes[k]));all.push(...p);}return all;};
function fit(){
 // İlk görünümde tam şekli en az 140-180 px boyunda göster;
 // ikinci yansıtmanın uzak noktaları yakınlaştırmayı bozmasın.
 if(!original.length)return;
 const xs=original.map(p=>p.x),ys=original.map(p=>p.y);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const spanX=Math.max(1,maxX-minX),spanY=Math.max(1,maxY-minY);
 const controls=$('controls').getBoundingClientRect();
 const opt=$('displayOptions').getBoundingClientRect();
 const guideRect=$('guide').getBoundingClientRect();
 const safeTop=Math.max(controls.bottom,opt.bottom,guideRect.bottom)+22;
 const safeBottom=H-(W<720?145:105);
 const usableH=Math.max(135,safeBottom-safeTop);
 const desiredWidth=W<720?W*.57:W*.42;
 scale=clamp(Math.min(desiredWidth/spanX,usableH/spanY),20,48);
 const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
 const visibleCenterX=W<720?W*.55:W*.61;
 const visibleCenterY=clamp((safeTop+safeBottom)/2,H*.42,H*.77);
 origin=V(visibleCenterX-centerX*scale,visibleCenterY-centerY*scale);
}
function resize(){
 const oldW=W,oldH=H;W=canvas.clientWidth;H=canvas.clientHeight;
 DPR=Math.min(devicePixelRatio||1,2.5);canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);
 const controls=$('displayOptions').getBoundingClientRect();
 const guide=$('guide').getBoundingClientRect();
 topLimit=Math.max(controls.bottom,guide.bottom)+8;
 bottomLimit=W<720?166:130;
 if(!oldW||oldW===800){fit();}else{fit();}
}
function selectTask(){
 const allowed=active.l?['l']:active.g&&active.h?['g','h','gh']:active.g?['g']:['h'];
 const prev=kind,sel=$('task');sel.replaceChildren();
 for(const k of allowed){const opt=document.createElement('option');opt.value=k;opt.textContent=t()['opt'+k];sel.appendChild(opt);}
 kind=allowed.includes(prev)?prev:(allowed.includes('gh')?'gh':allowed[0]);sel.value=kind;
}
function buttons(){
 for(const k of ['g','h','l'])$('axis'+k.toUpperCase()).classList.toggle('active',active[k]);
 for(const k of ['normal','axis','off'])$('grid'+(k==='normal'?'Normal':k==='axis'?'Axis':'Off')).classList.toggle('active',grid===k);
 $('editToggle').classList.toggle('active',editing);$('editToggle').setAttribute('aria-pressed',String(editing));
 $('editToggle').textContent=editing?t().editOn:t().editOff;
}
function setAxes(k){
 if(k==='l')active={g:false,h:false,l:true};
 else{active.l=false;active[k]=!active[k];if(!active.g&&!active.h)active[k]=true;}
 selectTask();buttons();generate();
}
// Tanınabilir şekiller: her biri en fazla 6 köşe; açık/kapalı bilgisi sabittir.
// Yatay/dikey 1 birim = bir kare. Şablonlar x,y dizisi halinde yazılır.
const shapes=[
 {name:'Ev',closed:true,pts:[[0,2],[0,0],[1.5,-1.5],[3,0],[3,2]]},
 {name:'Ok',closed:true,pts:[[0,0],[2,0],[2,-1],[4,1],[2,3],[2,2]]},
 {name:'Elmas',closed:true,pts:[[1.5,-1],[3,1],[1.5,3],[0,1]]},
 {name:'Taç',closed:false,pts:[[0,2],[0,0],[1,1],[2,-1],[3,1],[4,0]]},
 {name:'M',closed:false,pts:[[0,3],[0,0],[1.5,2],[3,0],[3,3]]},
 {name:'4',closed:false,pts:[[3,3],[3,0],[0,2],[4,2]]},
 {name:'Şimşek',closed:false,pts:[[2,0],[0,2],[2,2],[1,4],[4,1],[2,1]]}
];
function generate(){
 axes={
  g:{p:V(0,Math.round((Math.random()-.5)*2)),a:0},
  h:{p:V(Math.round((Math.random()-.5)*2),0),a:Math.PI/2},
  l:{p:V(0,0),a:(Math.random()<.5?-1:1)*(.48+Math.random()*.55)}
 };
 const shape=shapes[Math.floor(Math.random()*shapes.length)];
 closed=shape.closed;
 const raw=shape.pts.map(([x,y])=>V(x,y));
 const minX=Math.min(...raw.map(p=>p.x)),maxX=Math.max(...raw.map(p=>p.x));
 const minY=Math.min(...raw.map(p=>p.y)),maxY=Math.max(...raw.map(p=>p.y));
 const extentX=maxX-minX,extentY=maxY-minY;
 // Uniform ölçek: tanınabilir figürün en-boy oranı korunur.
 // Eksene en yakın nokta >=1.65, en uzak nokta <=5.45 kare.
 const factor=Math.min(1,3.75/Math.max(extentX,extentY));
 const midX=(minX+maxX)/2,midY=(minY+maxY)/2;
 if(kind==='l'){
  const axis=axes.l,u=axdir(axis),n=axnormal(axis);
  original=raw.map(p=>add(axis.p,add(mul(u,(p.x-midX)*factor),mul(n,1.65+(p.y-minY)*factor))));
 }else if(kind==='g'){
  original=raw.map(p=>V((p.x-midX)*factor,axes.g.p.y-1.65-(maxY-p.y)*factor));
 }else if(kind==='h'){
  original=raw.map(p=>V(axes.h.p.x-1.65-(maxX-p.x)*factor,(p.y-midY)*factor));
 }else{
  original=raw.map(p=>V(
   axes.h.p.x-1.65-(maxX-p.x)*factor,
   axes.g.p.y-1.65-(maxY-p.y)*factor
  ));
 }
 beginExercise(true);
}
function beginExercise(refit){
 pass=0;index=0;closing=false;completed=[];segments=[];ghost=null;
 input=original.map(p=>({...p}));targetAxis=kind==='gh'?'g':kind;
 output=input.map(p=>reflect(p,axes[targetAxis]));stage='alignAxis';preview=null;
 if(refit)fit();placeRuler();guide();
}
function placeRuler(){
 const axis=axes[targetAxis],f=foot(input[index],axis);
 // Gönyenin kesikli SIFIR EKSENİ, eksene paralel olmalı.
 ruler.p=add(f,add(mul(axdir(axis),1.2),mul(axnormal(axis),1)));
 ruler.a=axis.a-Math.PI/2+.24;
}
function lineEnds(){const a=closing?input.length-1:index-1,b=closing?0:index;return {a,b};}
function lineTarget(){const ends=lineEnds();return [output[ends.a],output[ends.b]];}
function axisAligned(){
 const axis=axes[targetAxis];
 return angleDist(ruler.a+Math.PI/2,axis.a)<.12 && Math.abs(signDist(ruler.p,axis))<.32;
}
function snapAxis(){
 const axis=axes[targetAxis];
 if(!axisAligned())return false;
 // İlk snap: sıfır çizgisi eksene çakışır, eksen boyunca konum serbest.
 ruler.p=foot(ruler.p,axis);
 ruler.a=axis.a-Math.PI/2;
 return true;
}
function snapPoint(){
 const axis=axes[targetAxis],f=foot(input[index],axis);
 if(!axisAligned())return false;
 // Sıfır ekseni zaten çakışık; şimdi eksen boyunca A'nın izdüşümüne kaydırılır.
 if(Math.abs(dot(sub(ruler.p,f),axdir(axis)))>.40)return false;
 ruler.p={...f};
 return true;
}
function snapEdge(){
 const [p,q]=lineTarget(),middle=mul(add(p,q),.5),angle=Math.atan2(q.y-p.y,q.x-p.x);
 if(angleDist(ruler.a,angle)>.12)return false;
 const n=V(-Math.sin(ruler.a),Math.cos(ruler.a));
 if(Math.abs(dot(sub(p,ruler.p),n))>.40||Math.abs(dot(sub(q,ruler.p),n))>.40)return false;
 if(dist(ruler.p,middle)>3.2)return false;
 ruler.p={...middle};ruler.a=angle;return true;
}
function trySnap(){
 // Sıraya kesinlikle uy: eksen -> nokta -> karşı nokta -> kenar -> çizgi.
 if(stage==='alignAxis'&&snapAxis()){
  stage='alignPoint';snapAt=performance.now();guide();toast(t().good);
  return;
 }
 if(stage==='alignPoint'){
  // Eksene zaten yapışmış gönye yalnızca eksen boyunca sürüklenebilir.
  const a=axes[targetAxis];
  ruler.p=foot(ruler.p,a);ruler.a=a.a-Math.PI/2;
  if(snapPoint()){stage='mark';snapAt=performance.now();guide();toast(t().good);}
  return;
 }
 if(stage==='line'&&snapEdge()){stage='draw';snapAt=performance.now();guide();toast(t().good);}
}
function acceptPoint(){
 completed.push(output[index]);toast(t().good);
 if(index>0){stage='line';}
 else{index++;stage='alignAxis';placeRuler();}
 guide();
}
function afterLine(){
 const e=lineEnds();segments.push(e);
 if(closing){finishPass();return;}
 if(index===input.length-1){if(closed){closing=true;stage='line';guide();}else finishPass();}
 else{index++;stage='alignAxis';placeRuler();guide();}
}
function finishPass(){
 if(kind==='gh'&&pass===0){
  ghost=output.map(p=>({...p}));input=ghost.map(p=>({...p}));
  pass=1;index=0;closing=false;targetAxis='h';completed=[];segments=[];
  output=input.map(p=>reflect(p,axes.h));stage='alignAxis';fit();placeRuler();guide();toast(t().next,false,3000);
 }else{stage='done';guide();toast(t().done,false,5000);}
}
function suffix(){return pass===0?'':'′';}
function outSuffix(){return pass===0?'′':'″';}
function guide(){
 $('ask').textContent=t()['ask'+kind];
 let message='';
 const name=CHARS[index]+suffix();
 if(stage==='alignAxis')message=txt('stepAxis',{p:name,a:targetAxis});
 if(stage==='alignPoint')message=txt('stepPoint',{p:name,a:targetAxis});
 if(stage==='mark')message=txt('stepMeasure',{p:name});
 if(stage==='line'||stage==='draw'){const e=lineEnds();message=txt(stage==='line'?'stepLine':'stepDraw',{a:CHARS[e.a]+suffix(),b:CHARS[e.b]+suffix()});}
 if(stage==='done')message=t().done;
 if(editing)message+='  '+t().editHint;
 $('hint').textContent=message;
 $('progress').textContent=t().pass+' '+(pass+1)+'/'+(kind==='gh'?2:1)+'  ·  '+(stage==='done'?input.length:Math.min(index+1,input.length))+'/'+input.length+'  ·  '+(closed?t().closed:t().open);
}
function translate(){
 document.documentElement.lang=language;const d=t();
 $('appTitle').textContent=d.title;$('axisLabel').textContent=d.axes;$('taskLabel').textContent=d.task;
 for(const k of ['g','h','l'])$('axis'+k.toUpperCase()).textContent=d[k];
 $('gridLabel').textContent=d.grid;$('gridNormal').textContent=d.normal;$('gridAxis').textContent=d.aligned;$('gridOff').textContent=d.off;
 $('fitBtn').textContent=d.fit;$('new').textContent=d.new;$('rulerTitle').textContent=d.rotate;
 $('helpTitle').textContent=d.helpTitle;$('helpText').textContent=d.help;$('extrasLabel').textContent=d.extras;
 selectTask();buttons();guide();
}
function toast(message,bad=false,ms=1600){
 if(!message){$('toast').className='';return;}
 $('toast').textContent=message;$('toast').className='show'+(bad?' bad':'');toastUntil=performance.now()+ms;
}
function drawGrid(){
 ctx.fillStyle='#f8fbff';ctx.fillRect(0,0,W,H);
 if(grid==='off')return;
 const a=grid==='normal'?{p:V(0,0),a:0}:axes[targetAxis],u=axdir(a),n=axnormal(a);
 const corners=[V(0,0),V(W,0),V(0,H),V(W,H)].map(U);
 const projected=corners.map(p=>{const v=sub(p,a.p);return V(dot(v,u),dot(v,n));});
 let minX=Math.floor(Math.min(...projected.map(p=>p.x)))-1,maxX=Math.ceil(Math.max(...projected.map(p=>p.x)))+1;
 let minY=Math.floor(Math.min(...projected.map(p=>p.y)))-1,maxY=Math.ceil(Math.max(...projected.map(p=>p.y)))+1;
 ctx.save();ctx.strokeStyle=grid==='normal'?'#dce7f1':'#d3e6ee';ctx.lineWidth=1;
 const major=(k)=>k%5===0;
 for(let k=minX;k<=maxX;k++){const p=add(a.p,mul(u,k)),start=S(add(p,mul(n,minY))),end=S(add(p,mul(n,maxY)));ctx.beginPath();ctx.strokeStyle=major(k)?'#c2d3e3':'#e0e9f2';ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();}
 for(let k=minY;k<=maxY;k++){const p=add(a.p,mul(n,k)),start=S(add(p,mul(u,minX))),end=S(add(p,mul(u,maxX)));ctx.beginPath();ctx.strokeStyle=major(k)?'#c2d3e3':'#e0e9f2';ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();}
 ctx.restore();
}
function drawAxis(k,color){
 const a=axes[k],p=S(a.p),u=axdir(a),far=3000;
 ctx.save();ctx.lineWidth=3;ctx.strokeStyle=color;ctx.setLineDash([12,6]);
 ctx.beginPath();ctx.moveTo(p.x-u.x*far,p.y-u.y*far);ctx.lineTo(p.x+u.x*far,p.y+u.y*far);ctx.stroke();ctx.setLineDash([]);
 const label=add(p,mul(u,Math.min(W,H)*.24));
 ctx.fillStyle=color;ctx.font='800 20px system-ui';ctx.fillText(k,clamp(label.x,25,W-30),clamp(label.y,topLimit+22,H-bottomLimit));
 if(editing){
  ctx.fillStyle='#fff';ctx.lineWidth=3;ctx.strokeStyle=color;
  ctx.beginPath();ctx.arc(p.x,p.y,11,0,TWO);ctx.fill();ctx.stroke();
  if(k==='l'){
   const q=add(p,mul(u,Math.min(110,scale*4)));
   ctx.beginPath();ctx.arc(q.x,q.y,11,0,TWO);ctx.fill();ctx.stroke();
   ctx.font='700 10px system-ui';ctx.fillStyle=color;ctx.fillText('↻',q.x-7,q.y+4);
  }
 }
 ctx.restore();
}
function polyline(pts,color,dashed=false,sfx='',width=3){
 if(!pts.length)return;
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashed?[7,6]:[]);
 ctx.beginPath();pts.forEach((v,i)=>{const p=S(v);if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);});
 if(closed&&pts.length>2)ctx.closePath();ctx.stroke();ctx.setLineDash([]);
 pts.forEach((v,i)=>{
  const p=S(v);ctx.fillStyle='#fff';ctx.strokeStyle=color;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(p.x,p.y,editing?7:5,0,TWO);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.font='800 14px system-ui';ctx.fillText(CHARS[i]+sfx,p.x+8,p.y-10);
 });ctx.restore();
}
function drawCompleted(){
 ctx.save();ctx.strokeStyle=pass?'#0c9678':'#e58419';ctx.lineWidth=3.5;
 for(const e of segments){const p=S(output[e.a]),q=S(output[e.b]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
 for(let i=0;i<completed.length;i++){const p=S(completed[i]);ctx.fillStyle='#fff';ctx.strokeStyle=pass?'#0c9678':'#e58419';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p.x,p.y,6,0,TWO);ctx.fill();ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.font='800 14px system-ui';ctx.fillText(CHARS[i]+outSuffix(),p.x+8,p.y-10);}
 ctx.restore();
}
function drawRuler(){
 if(stage==='done')return;
 const pos=S(ruler.p),side=HALF*scale,height=HALF*scale;
 ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(ruler.a);
 ctx.shadowColor='#182b4b55';ctx.shadowBlur=14;ctx.shadowOffsetY=6;
 ctx.fillStyle='rgba(244,213,101,.33)';ctx.strokeStyle='#6b869e';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-side,0);ctx.lineTo(side,0);ctx.lineTo(0,-height);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 // 45-45-90: hypotenuse = 12 units; two legs equal, right angle at apex.
 ctx.fillStyle='rgba(255,249,221,.12)';ctx.strokeStyle='#47719a';ctx.lineWidth=1.5;
 const cut=1.4*scale;ctx.beginPath();ctx.moveTo(-cut,0);ctx.lineTo(cut,0);ctx.lineTo(0,-cut);ctx.closePath();ctx.fill();ctx.stroke();
 // Correct parallel lines: each horizontal line is parallel to the measuring edge.
 for(let v=1;v<HALF-.5;v+=.5){
  const y=-v*scale,w=(HALF-v)*scale;
  ctx.strokeStyle=(v%1===0)?'#82a7b3bb':'#abc6cf77';ctx.lineWidth=v%1===0?1.2:.75;
  ctx.beginPath();ctx.moveTo(-w,y);ctx.lineTo(w,y);ctx.stroke();
 }
 // Axis through the zero mark, normal to the hypotenuse.
 ctx.strokeStyle='#d53557';ctx.lineWidth=2.6;ctx.setLineDash([7,5]);
 ctx.beginPath();ctx.moveTo(0,-height);ctx.lineTo(0,2.5*scale);ctx.stroke();ctx.setLineDash([]);
 // Measured ticks along straight 12-cm hypotenuse, 0 at center.
 ctx.strokeStyle='#355a79';ctx.fillStyle='#355a79';
 for(let i=-12;i<=12;i++){
  const x=i*.5*scale,l=i%2===0?15:9;
  ctx.lineWidth=i===0?2.4:1;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,-l);ctx.stroke();
  if(i%2===0&&i!==0){ctx.font='700 10px system-ui';ctx.fillText(String(Math.abs(i/2)),x-3,-18);}
 }
 ctx.font='800 12px system-ui';ctx.fillText('0',5,-20);
 ctx.fillStyle='#3d6c92';ctx.font='700 11px system-ui';
 ctx.fillText('45°',-side+18,-8);ctx.fillText('45°',side-42,-8);ctx.fillText('90°',-12,-height+24);
 // 90-degree symbol at apex.
 ctx.strokeStyle='#47719a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-16,-height+16);ctx.lineTo(0,-height+32);ctx.lineTo(16,-height+16);ctx.stroke();
 // rotation handle
 ctx.fillStyle='#fff';ctx.strokeStyle='#2368d2';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-height-22,16,0,TWO);ctx.fill();ctx.stroke();
 ctx.fillStyle='#2368d2';ctx.font='800 21px system-ui';ctx.fillText('↻',-11,-height-14);
 ctx.restore();
}
function guides(){
 const now=performance.now();
 if(stage==='alignAxis'||stage==='alignPoint'||stage==='mark'){
  const p=S(input[index]),footp=S(foot(input[index],axes[targetAxis]));
  ctx.save();ctx.strokeStyle='#d65e6a';ctx.setLineDash([6,5]);ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(footp.x,footp.y);ctx.stroke();ctx.setLineDash([]);
  const blink=.45+.55*Math.abs(Math.sin(now*.006));ctx.fillStyle='rgba(239,54,78,'+blink+')';
  ctx.beginPath();ctx.arc(p.x,p.y,9,0,TWO);ctx.fill();
  ctx.strokeStyle='rgba(239,54,78,'+blink+')';ctx.beginPath();ctx.arc(p.x,p.y,15,0,TWO);ctx.stroke();
  if(stage==='mark'&&dist(mouse,S(output[index]))<26){
   const q=S(output[index]);ctx.fillStyle='#25a476';ctx.beginPath();ctx.arc(q.x,q.y,7,0,TWO);ctx.fill();
  }
  ctx.restore();
 }
 if(stage==='line'||stage==='draw'){
  const [a,b]=lineTarget(),p=S(a),q=S(b);
  ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#e99a36';ctx.setLineDash([5,6]);
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.setLineDash([]);
  const alpha=.45+.55*Math.abs(Math.sin(now*.006));
  ctx.fillStyle='rgba(236,58,77,'+alpha+')';ctx.beginPath();ctx.arc(p.x,p.y,9,0,TWO);ctx.fill();
  if(stage==='draw'){
   const v=unit(sub(q,p)),center=mul(add(p,q),.5),end=add(center,mul(v,27));
   ctx.strokeStyle='#db402a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(center.x-v.x*30,center.y-v.y*30);ctx.lineTo(end.x,end.y);
   ctx.moveTo(end.x,end.y);ctx.lineTo(end.x-v.x*12-v.y*6,end.y-v.y*12+v.x*6);
   ctx.moveTo(end.x,end.y);ctx.lineTo(end.x-v.x*12+v.y*6,end.y-v.y*12-v.x*6);ctx.stroke();
  }ctx.restore();
 }
 if(preview){ctx.save();ctx.strokeStyle='#f08d18';ctx.lineWidth=4;ctx.beginPath();const p=S(preview.from),q=S(preview.to);ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.restore();}
}
function updateSourceSVG(){
 if(!sourceShape||!original.length)return;
 sourceShape.setAttribute('viewBox','0 0 '+W+' '+H);
 const pts=original.map(S);
 if(!pts.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)))return;
 const d=pts.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ')+(closed?' Z':'');
 let line=sourceShape.firstElementChild;
 if(!line){line=svgElement('path',{class:'figureLine'});sourceShape.appendChild(line);}
 line.setAttribute('d',d);
 while(sourceShape.children.length>1)sourceShape.lastElementChild.remove();
 pts.forEach((p,i)=>{
  sourceShape.appendChild(svgElement('circle',{class:'figureNode',cx:p.x,cy:p.y,r:6}));
  const label=svgElement('text',{class:'figureLabel',x:p.x+10,y:p.y-11});
  label.textContent=CHARS[i];sourceShape.appendChild(label);
 });
}
function frame(now){
 if(toastUntil&&now>toastUntil){toastUntil=0;$('toast').className='';}
 drawGrid();
 for(const k of ['g','h','l'])if(active[k])drawAxis(k,k==='h'?'#af529f':'#257cbd');
 drawRuler();
 updateSourceSVG();
 if(ghost)polyline(ghost,'#9b69b6',true,'′',2);
 drawCompleted();guides();
 requestAnimationFrame(frame);
}
function pointer(e){const rect=canvas.getBoundingClientRect();return V(e.clientX-rect.left,e.clientY-rect.top);}
function rulerHandle(){
 const p=S(ruler.p);return add(p,rotate(V(0,-HALF*scale-22),ruler.a));
}
function rulerHit(p){
 const local=rotate(sub(p,S(ruler.p)),-ruler.a),side=HALF*scale;
 return local.y>=-side-7&&local.y<=18&&Math.abs(local.x)<=side+10&&
  (local.y>=0||Math.abs(local.x)<=side+local.y+12);
}
function activeAxesKeys(){return active.l?['l']:['g','h'].filter(k=>active[k]);}
function shapeValid(){
 for(let i=0;i<original.length;i++){
  for(let j=0;j<i;j++)if(dist(original[i],original[j])<1.6)return false;
 }
 for(const k of axisSequence()){
  const ds=original.map(p=>signDist(p,axes[k]));
  if(ds.some(d=>Math.abs(d)<2.05)||ds.some(d=>d*ds[0]<=0))return false;
 }
 return true;
}
function axisHit(p){
 let match=null,best=13;
 for(const k of activeAxesKeys()){
  const a=axes[k],s=S(a.p),v=axdir(a),normal=axnormal(a);
  const rotateMarker=add(s,mul(v,Math.min(110,scale*4)));
  if(k==='l'&&dist(p,rotateMarker)<17)return {type:'axisRotate',key:k};
  if(dist(p,s)<15)return {type:'axisMove',key:k};
  const d=Math.abs(dot(sub(p,s),normal));
  if(d<best){best=d;match={type:'axisMove',key:k};}
 }
 return match;
}
function startGesture(e,g){gesture=g;pointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);}
function pointerDown(e){
 const p=pointer(e),w=U(p);mouse=p;
 if(editing){
  for(let i=0;i<original.length;i++)if(dist(p,S(original[i]))<17){startGesture(e,{type:'vertex',i});return;}
  const hit=axisHit(p);
  if(hit){startGesture(e,{...hit,originalAxis:{p:{...axes[hit.key].p},a:axes[hit.key].a},at:w});return;}
 }
 if(stage==='done'){
  if(e.button===1||e.button===2)startGesture(e,{type:'pan',at:p,origin:{...origin}});
  return;
 }
 if(stage==='mark'){
  if(dist(p,S(output[index]))<Math.max(16,scale*.53)){
   acceptPoint();return;
  }
 }
 if(stage==='draw'){
  const [a,b]=lineTarget();
  if(dist(p,S(a))<Math.max(17,scale*.48)){
   startGesture(e,{type:'draw',from:a,to:b});preview={from:a,to:U(p)};return;
  }
 }
 if(dist(p,rulerHandle())<24){
  startGesture(e,{type:'rulerRotate',a:ruler.a,start:Math.atan2(p.y-S(ruler.p).y,p.x-S(ruler.p).x)});return;
 }
 if(rulerHit(p)){
  startGesture(e,{type:'rulerMove',at:w,start:{...ruler.p}});return;
 }
 if(e.button===1||e.button===2||e.shiftKey){startGesture(e,{type:'pan',at:p,origin:{...origin}});return;}
 if(stage==='mark')toast(t().bad,true);
 if(stage==='draw')toast(t().lineBad,true);
}
function pointerMove(e){
 const p=pointer(e),w=U(p);mouse=p;
 if(!gesture)return;
 const g=gesture;
 if(g.type==='pan'){origin=add(g.origin,sub(p,g.at));return;}
 if(g.type==='vertex'){
  const old=original[g.i],candidate={x:Math.round(w.x),y:Math.round(w.y)};
  original[g.i]=grid==='axis'?snapToAxisGrid(w):candidate;
  if(!shapeValid()){original[g.i]=old;return;}
  editHasMoved=true;beginExercise(false);return;
 }
 if(g.type==='axisMove'||g.type==='axisRotate'){
  const a=axes[g.key],old={p:{...a.p},a:a.a};
  if(g.type==='axisMove'){a.p=add(g.originalAxis.p,sub(w,g.at));}
  else a.a=Math.atan2(w.y-a.p.y,w.x-a.p.x);
  if(!shapeValid()){axes[g.key]=old;return;}
  editHasMoved=true;beginExercise(false);return;
 }
 if(g.type==='rulerMove'){
  ruler.p=add(g.start,sub(w,g.at));trySnap();return;
 }
 if(g.type==='rulerRotate'){
  if(stage==='alignPoint')return;
  ruler.a=g.a+Math.atan2(p.y-S(ruler.p).y,p.x-S(ruler.p).x)-g.start;
  trySnap();return;
 }
 if(g.type==='draw'&&preview){
  preview.to=dist(p,S(g.to))<Math.max(15,scale*.48)?g.to:w;
 }
}
function snapToAxisGrid(p){
 const a=axes[targetAxis],u=axdir(a),n=axnormal(a),v=sub(p,a.p);
 return add(a.p,add(mul(u,Math.round(dot(v,u))),mul(n,Math.round(dot(v,n)))));
}
function pointerUp(e){
 if(!gesture)return;
 const g=gesture,p=pointer(e);
 if(g.type==='draw'){
  preview=null;
  if(dist(p,S(g.to))<Math.max(18,scale*.55)){
   // Beginning and end are magnetic snap targets.
   segments.push(lineEnds());
   if(closing){finishPass();}
   else if(index===input.length-1){
    if(closed){closing=true;stage='line';guide();}
    else finishPass();
   }else{index++;stage='alignAxis';placeRuler();guide();}
   toast(t().good);
  }else toast(t().lineBad,true);
 }
 if(g.type==='vertex'||g.type==='axisMove'||g.type==='axisRotate'){
  if(editHasMoved){editHasMoved=false;beginExercise(false);guide();}
 }
 gesture=null;pointerId=null;
}
function wheel(e){
 e.preventDefault();const p=pointer(e),under=U(p);
 const next=clamp(scale*Math.exp(-e.deltaY*.0011),9,135);
 scale=next;origin=sub(p,mul(under,scale));
}
canvas.addEventListener('pointerdown',pointerDown);
canvas.addEventListener('pointermove',pointerMove);
canvas.addEventListener('pointerup',pointerUp);
canvas.addEventListener('pointercancel',pointerUp);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',wheel,{passive:false});
$('rotLeft').onclick=()=>{ruler.a-=Math.PI/36;trySnap();};
$('rotRight').onclick=()=>{ruler.a+=Math.PI/36;trySnap();};
$('axisG').onclick=()=>setAxes('g');$('axisH').onclick=()=>setAxes('h');$('axisL').onclick=()=>setAxes('l');
$('task').onchange=()=>{kind=$('task').value;generate();};
$('new').onclick=generate;
$('gridNormal').onclick=()=>{grid='normal';buttons();};
$('gridAxis').onclick=()=>{grid='axis';buttons();};
$('gridOff').onclick=()=>{grid='off';buttons();};
$('editToggle').onclick=()=>{editing=!editing;buttons();guide();};
$('fitBtn').onclick=fit;
$('language').onchange=()=>{language=$('language').value;translate();};
$('home').onclick=()=>{window.top.location.href=new URL('../index.html',location.href).href;};
$('help').onclick=()=>$('overlay').classList.add('show');
$('helpClose').onclick=()=>$('overlay').classList.remove('show');
$('overlay').addEventListener('pointerdown',e=>{if(e.target===$('overlay'))$('overlay').classList.remove('show');});
window.addEventListener('keydown',e=>{if(e.key==='Escape')$('overlay').classList.remove('show');if(e.key==='ArrowLeft'){ruler.a-=Math.PI/180;trySnap();}if(e.key==='ArrowRight'){ruler.a+=Math.PI/180;trySnap();}});
const observer=new ResizeObserver(resize);observer.observe(canvas);
try{const p=new URLSearchParams(location.search).get('lang');if(p&&LANG[p]){language=p;$('language').value=p;}}catch(e){}
selectTask();generate();translate();requestAnimationFrame(frame);
})();