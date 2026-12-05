/* Miray 2 · v1.44.5 · Arbeitsblatt 4 "Boxplots"
 * Quelle: Nutzerbilder, Seiten 8–9, Klasse 7 · Daten.
 * 10 Aufgabenkarten; zweisprachiger Text, Boxplots neu als SVG gezeichnet.
 * Lösungen für alle Karten vorhanden; Grafiken bleiben als Aufgabenbilder erhalten.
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
/* v1.44.5 — Alle 10 Aufgaben besitzen ausführliche, auf der Abbildung basierende Lösungen. */
const SOLUTIONS={
  "1": "1. Veriler zaten sıralı: 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 8.\n2. Minimum = 1 saat; maksimum = 8 saat.\n3. 12 sayı olduğu için medyan 6. ve 7. değerlerin ortalamasıdır: (3 + 4) / 2 = 3,5 saat.\n4. Alt yarı: 1, 2, 2, 3, 3, 3. Q₁ = (2 + 3) / 2 = 2,5 saat.\n5. Üst yarı: 4, 4, 5, 5, 6, 8. Q₃ = (5 + 5) / 2 = 5 saat.\n6. Quartilsabstand (çeyrekler açıklığı) = Q₃ − Q₁ = 5 − 2,5 = 2,5 saat.\n7. Kutuyu 2,5 ile 5 arasında çiz; içindeki medyan çizgisi 3,5’tedir. Bıyıklar 1’e ve 8’e uzanır.\nSonuç: Beş sayı özeti (1; 2,5; 3,5; 5; 8), çeyrekler açıklığı 2,5 saat.",
  "4": "1. Verileri küçükten büyüğe sırala: 280, 310, 340, 350, 360, 380, 390, 420, 460.\n2. Minimum = 280 cm; maksimum = 460 cm.\n3. 9 sayı var. Ortadaki 5. sayı medyandır: 360 cm.\n4. Medyanı iki yarıdan çıkar: alt yarı 280, 310, 340, 350. Q₁ = (310 + 340) / 2 = 325 cm.\n5. Üst yarı 380, 390, 420, 460. Q₃ = (390 + 420) / 2 = 405 cm.\n6. Çeyrekler açıklığı = Q₃ − Q₁ = 405 − 325 = 80 cm. Açıklık = 460 − 280 = 180 cm.\n7. Kutu 325–405 cm arasındadır; ortadaki çizgi 360 cm’ye, bıyık uçları 280 ve 460 cm’ye çizilir.\nSonuç: Beş sayı özeti (280; 325; 360; 405; 460), çeyrekler açıklığı 80 cm.",
  "2 a": "1. Spannweite (açıklık) = maksimum − minimum.\n2. Klasse 7a: Minimum 8, maksimum 36 puan. Açıklık = 36 − 8 = 28 puan.\n3. Klasse 7a: Q₁ = 14, Q₃ = 26. Quartilsabstand = 26 − 14 = 12 puan.\n4. Klasse 7b: Minimum 12, maksimum 30 puan. Açıklık = 30 − 12 = 18 puan.\n5. Klasse 7b: Q₁ = 18, Q₃ = 25. Quartilsabstand = 25 − 18 = 7 puan.\nSonuç: 7a → açıklık 28, çeyrekler açıklığı 12; 7b → açıklık 18, çeyrekler açıklığı 7.",
  "2 b": "1. Medyan, kutunun içindeki dikey kırmızı çizgiyle gösterilir.\n2. 7a sınıfının medyanı 20 puan.\n3. 7b sınıfının medyanı 22 puan.\n4. 22 > 20 olduğu için 7b’nin medyanı daha yüksektir.\n5. Medyan 22 olması, 7b’de öğrencilerin yaklaşık yarısının 22 veya altında, diğer yarısının 22 veya üstünde puan aldığı anlamına gelir.\nSonuç: Daha yüksek medyan 7b sınıfındadır (22 puan).",
  "2 c": "1. Boxplot’taki kutu alt çeyrek Q₁ ile üst çeyrek Q₃ arasındadır.\n2. Q₁ verilerin yaklaşık %25’lik alt sınırını; Q₃ yaklaşık %75’lik sınırını gösterir.\n3. Bu iki sınır arasındaki orta bölüm toplam %75 − %25 = %50’dir.\nSonuç: Her iki sınıfta da öğrencilerin yaklaşık %50’sinin puanı kutu aralığındadır.",
  "2 d": "1. 7b’nin medyanı 22, 7a’nın medyanı 20 puandır; 7b’nin ortanca performansı daha yüksektir.\n2. 7a’nın açıklığı 28, 7b’nin 18; çeyrekler açıklığı da 7a’da 12, 7b’de 7 puandır.\n3. Bu yüzden 7a sonuçları daha fazla dağılmıştır; 7b sonuçları birbirine daha yakındır.\nSonuç — iki cümle: 7b sınıfının medyanı daha yüksektir. 7a sınıfının puanları daha geniş bir aralığa yayılmıştır.",
  "3 a": "1. Kırmızı çizgi medyanı gösterir; grafikte medyan 152 cm’dir.\n2. Medyan, verileri sıralandığında çocukların en az yarısının 152 cm veya daha kısa olmasını sağlar.\nSonuç: WAHR (doğru).",
  "3 b": "1. Kutunun sağ kenarı üst çeyreği gösterir: Q₃ = 158 cm.\n2. Q₃’ün sağındaki bölüm, çocukların yaklaşık dörtte birini (%25) temsil eder.\n3. Dolayısıyla yaklaşık %25’inin boyu 158 cm’den uzundur. Tam sınırda 158 cm boyunda çocuklar varsa “daha uzun” oranı kesin olarak belirlenemez; soru yaklaşık değer soruyor.\nSonuç: WAHR (yaklaşık olarak doğru).",
  "3 c": "1. Minimum, sol bıyığın ucudur: 140 cm.\n2. Maksimum, sağ bıyığın ucudur: 170 cm.\n3. Spannweite = 170 − 140 = 30 cm.\nSonuç: WAHR (doğru).",
  "3 d": "1. Kırmızı çizgi 152 cm’de; bu değer medyandır (Median).\n2. Mittelwert ise aritmetik ortalamadır: bütün boylar toplanıp çocuk sayısına bölünür.\n3. Bir boxplot bize tek tek bütün boyları vermez. Sadece beş sayı özetinden aritmetik ortalama hesaplanamaz.\n4. Bu nedenle “ortalama kesin olarak 152 cm’dir” ifadesi grafikten doğrulanamaz.\nSonuç: FALSCH / grafikten belirlenemez. 152 cm medyandır; aritmetik ortalama olduğu söylenemez."
};
for(const q of Q){
 const solution=SOLUTIONS[q.number];
 if(!solution)throw Error('Miray 2: Lösung fehlt für '+q.number);
 q.solution=solution;
 q.answerMode='worked-solution';
}

if(Q.length!==10||new Set(Q.map(q=>q.id)).size!==Q.length||Q.some(q=>!q.german||!q.turkish||!q.figureImage))throw Error('Miray 2 validation failed');
window.CHECKLIST_PACK={
 id:'miray-2-boxplots-2026',
 title:'Miray 2 · Boxplots · Arbeitsblatt 4 · Seiten 8–9',
 onlySolvedAnswers:true,
 questions:Q,
 info:{source:'Kullanıcının yüklediği iki sayfa fotoğrafı (Arbeitsblatt 4, Seiten 8–9)',
 note:'Kutu grafikleri özgün değerlerle SVG olarak yeniden çizilmiştir. Grafik çizilmesi istenen 1 ve 4. sorularda çözümler önceden çizilmemiştir.'}
};
})();