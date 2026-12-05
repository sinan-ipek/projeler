/* Miray 2 · v1.44.4 · Arbeitsblatt 4 "Boxplots"
 * Quelle: Nutzerbilder, Seiten 8–9, Klasse 7 · Daten.
 * 10 Aufgabenkarten; zweisprachiger Text, Boxplots neu als SVG gezeichnet.
 * Lösungen sind bewusst nicht eingetragen.
 */
(function(){
'use strict';
const Q=[];
function graphic(inner,width=900,height=440){
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><rect width="'+width+'" height="'+height+'" fill="#fff"/>'+inner+'</svg>');
}
const label=(x,y,text,size=18,weight='normal',anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" fill="#293d4b">'+text+'</text>';
const segment=(x1,y1,x2,y2,stroke='#344f60',w=2)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="none"/>';
function axis(min,max,step,x1,x2,y,title,minor=1){
 const X=v=>x1+(v-min)*(x2-x1)/(max-min);
 let out=segment(x1,y,x2,y,'#485a60',1.8);
 for(let v=min;v<=max+1e-8;v+=minor){
  let isMajor=Math.abs(v/step-Math.round(v/step))<1e-7;
  out+=segment(X(v),y,X(v),y+(isMajor?10:4),'#485a60',1);
  if(isMajor)out+=label(X(v),y+30,String(v),17);
 }
 out+=label(x2+10,y+30,title,16,'normal','start');
 return {X,svg:out};
}
function boxLine(scale,y,[lo,q1,median,q3,hi],caption){
 const X=scale.X,left=X(q1),right=X(q3),h=38;
 let out=label(12,y+7,caption,20,'bold','start');
 out+=segment(X(lo),y,X(hi),y,'#25475c',2);
 out+=segment(X(lo),y-13,X(lo),y+13,'#25475c',2);
 out+=segment(X(hi),y-13,X(hi),y+13,'#25475c',2);
 out+='<rect x="'+left+'" y="'+(y-h/2)+'" width="'+(right-left)+'" height="'+h+'" fill="#d9e8f4" stroke="#25475c" stroke-width="2.5"/>';
 out+=segment(X(median),y-h/2,X(median),y+h/2,'#b52e40',3.3);
 return out;
}
let fig12='';
{
 const scale=axis(0,40,5,165,820,265,'Punkte');
 fig12+=label(170,36,'Punkte in einer Klassenarbeit · Boxplot-Vergleich',23,'bold','start');
 fig12+=boxLine(scale,100,[8,14,20,26,36],'Klasse 7a');
 fig12+=boxLine(scale,190,[12,18,22,25,30],'Klasse 7b');
 fig12+=scale.svg;
}
const FIG_COMPARE=graphic(fig12,900,335);
let fig3='';
{
 const scale=axis(135,175,5,160,822,180,'cm');
 fig3+=label(165,36,'Körpergrößen (cm)',23,'bold','start');
 fig3+=boxLine(scale,106,[140,148,152,158,170],'Größe');
 fig3+=scale.svg;
}
const FIG_HEIGHT=graphic(fig3,900,255);
let fig1='';
{
 const scale=axis(0,9,1,160,810,190,'Stunden/Tag');
 fig1+=label(165,38,'Handyzeit (Stunden pro Tag)',21,'bold','start');
 fig1+=label(166,99,'1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 8',21,'normal','start');
 fig1+=scale.svg;
 fig1+=label(166,161,'Zeichne den Boxplot selbst.',17,'normal','start');
}
const FIG_PHONE=graphic(fig1,900,265);
let fig4='';
{
 const scale=axis(250,500,50,160,820,190,'cm',10);
 fig4+=label(165,38,'Weitsprung (cm) · 9 Sprünge',22,'bold','start');
 fig4+=label(166,100,'360, 280, 420, 310, 350, 390, 340, 460, 380',19,'normal','start');
 fig4+=scale.svg;
 fig4+=label(166,163,'Zeichne den Boxplot selbst.',17,'normal','start');
}
const FIG_JUMP=graphic(fig4,900,265);
function add(number,part,de,tr,img){
 const q={id:'miray2-s'+(number===1?8:9)+'-a'+number+(part?'-'+part:''),page:number===1?8:9,
  exercise:String(number),number:String(number)+(part?' '+part:''),
  german:de,turkish:tr,kind:'exercise',star:false,plus:false};
 if(img)q.figureImage=img;
 Q.push(q);
}
add(1,'',
 'Zeichne einen Boxplot für die Handyzeit (Stunden pro Tag) von 12 Jugendlichen.\nDaten (bereits geordnet): 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 8.\nBestimme Minimum, Q₁, Median, Q₃, Maximum und Quartilsabstand. Zeichne dann den Boxplot.',
 '12 gencin günlük telefon kullanımı (saat): 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 8.\nMinimumu, alt çeyreği (Q₁), medyanı, üst çeyreği (Q₃), maksimumu ve çeyrekler açıklığını bul. Sonra kutu grafiğini çiz.',FIG_PHONE);
const shared='Vergleiche die Boxplots: Punkte in einer Klassenarbeit, Klasse 7a und Klasse 7b.';
const sharedTr='Sınav puanlarının kutu grafiklerini karşılaştır: 7a ve 7b sınıfları.';
add(2,'a',shared+'\nGib für beide Klassen Spannweite und Quartilsabstand an.',
 sharedTr+'\nİki sınıfın açıklığını ve çeyrekler açıklığını bul.',FIG_COMPARE);
add(2,'b',shared+'\nWelche Klasse hat den höheren Median? Was bedeutet das?',
 sharedTr+'\nHangi sınıfın medyanı daha yüksek? Bu ne anlama gelir?',FIG_COMPARE);
add(2,'c',shared+'\nWie viel Prozent der Schüler liegen jeweils innerhalb der Box?',
 sharedTr+'\nHer sınıfta öğrencilerin yüzde kaçı kutunun içinde yer alır?',FIG_COMPARE);
add(2,'d',shared+'\nBeschreibe in zwei Sätzen, wie sich die beiden Klassen unterscheiden.',
 sharedTr+'\nİki sınıfın farkını iki cümleyle açıkla.',FIG_COMPARE);
const sh3='Lies den Boxplot der Körpergrößen (in cm) einer Jahrgangsstufe. Entscheide: wahr oder falsch.';
const sh3tr='Bir sınıf düzeyindeki öğrencilerin boylarının (cm) kutu grafiğini oku. İfade doğru mu, yanlış mı?';
add(3,'a',sh3+'\nMindestens die Hälfte der Kinder ist höchstens 152 cm groß.',
 sh3tr+'\nÇocukların en az yarısının boyu en fazla 152 cm’dir.',FIG_HEIGHT);
add(3,'b',sh3+'\nEtwa ein Viertel der Kinder ist größer als 158 cm.',
 sh3tr+'\nÇocukların yaklaşık dörtte birinin boyu 158 cm’den uzundur.',FIG_HEIGHT);
add(3,'c',sh3+'\nDie Spannweite beträgt 30 cm.',
 sh3tr+'\nEn büyük boy ile en küçük boy arasındaki fark 30 cm’dir.',FIG_HEIGHT);
add(3,'d',sh3+'\nDer Mittelwert der Größen beträgt 152 cm.',
 sh3tr+'\nBoyların aritmetik ortalaması 152 cm’dir.',FIG_HEIGHT);
add(4,'',
 'Weitsprung (in cm): 9 Sprünge.\n360, 280, 420, 310, 350, 390, 340, 460, 380.\nOrdne die Daten, bestimme die Fünf-Zahlen-Zusammenfassung und zeichne den Boxplot.',
 'Uzun atlama (cm): 9 atlayış.\n360, 280, 420, 310, 350, 390, 340, 460, 380.\nVerileri küçükten büyüğe sırala. Beş sayı özetini (minimum, Q₁, medyan, Q₃, maksimum) bul ve kutu grafiğini çiz.',FIG_JUMP);
if(Q.length!==10||new Set(Q.map(q=>q.id)).size!==Q.length||Q.some(q=>!q.german||!q.turkish||!q.figureImage))throw Error('Miray 2 validation failed');
window.CHECKLIST_PACK={
 id:'miray-2-boxplots-2026',
 title:'Miray 2 · Boxplots · Arbeitsblatt 4 · Seiten 8–9',
 hideSolutions:true,
 questions:Q,
 info:{source:'Kullanıcının yüklediği iki sayfa fotoğrafı (Arbeitsblatt 4, Seiten 8–9)',
 note:'Kutu grafikleri özgün değerlerle SVG olarak yeniden çizilmiştir. Grafik çizilmesi istenen 1 ve 4. sorularda çözümler önceden çizilmemiştir.'}
};
})();