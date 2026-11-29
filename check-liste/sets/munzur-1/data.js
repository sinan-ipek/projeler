/* Munzur 1 · v1.40.3 · Trainingsblatt S. 33–34
   Kaynak: Kullanıcının paylaştığı iki kitap sayfası.
   İki dilli 19 soru kartı. Grafikler ve kibrit örüntüsü yeniden çizilmiştir.
   Cevap anahtarı verilmediğinden çözümler otomatik gösterilmez. */
(function(){
'use strict';
const Q=[];
const svg=(body,w=820,h=410)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
 '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="'+w+'" height="'+h+'" fill="white"/>'+body+'</svg>');
const line=(x1,y1,x2,y2,stroke='#63756a',width=1.3)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const text=(x,y,label,size=16)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="#304d3c">'+label+'</text>';
function graph(){
 let b=text(26,29,'Koordinatensystem für Aufgabe 1',20);
 const X=x=>100+x*85,Y=y=>353-y*57;
 for(let x=0;x<=7;x++)b+=line(X(x),55,X(x),353,'#d6dfd7',1);
 for(let y=0;y<=5;y++)b+=line(100,Y(y),735,Y(y),'#d6dfd7',1);
 b+=line(90,353,747,353,'#3c5744',2)+line(100,363,100,38,'#3c5744',2);
 for(let x=0;x<=7;x++)b+=text(X(x)-5,376,String(x),16);
 for(let y=1;y<=5;y++)b+=text(72,Y(y)+5,String(y),16);
 b+=text(752,358,'x',20)+text(104,39,'y',20);
 // No solutions: only coordinate paper, not finished graphs.
 return svg(b);
}
function matches(){
 let b=text(24,33,'Streichhölzer: ein Quadrat braucht 4, jedes weitere 3 zusätzliche Hölzer.',18);
 const x0=90,y0=104,size=70;
 for(let i=0;i<4;i++){
  let x=x0+i*size;
  b+=line(x,y0,x+size,y0,'#bd7840',5)+line(x,y0+size,x+size,y0+size,'#bd7840',5)
    +line(x,y0,x,y0+size,'#bd7840',5);
 }
 b+=line(x0+4*size,y0,x0+4*size,y0+size,'#bd7840',5);
 for(let i=0;i<4;i++)b+=text(x0+i*size+30,203,String(i+1),16);
 b+=text(90,246,'x Quadrate  →  y Streichhölzer',19);
 return svg(b,650,285);
}
function add(page,ex,part,de,tr,fig=null){
 const token=String(part||'').replace(/[^a-zA-Z0-9]/g,'');
 const q={id:'munzur1-s'+page+'-a'+ex+'-'+token,page,exercise:String(ex),
  number:String(ex)+(part?' '+part:''),german:de,turkish:tr,
  kind:'exercise',star:false,plus:false};
 if(fig)q.figureImage=fig;
 Q.push(q);
}
const figGraph=graph(),figMatches=matches();
const formulas='(1) y = 0,5 · x\n(2) y = 0,5 · x + 1\n(3) y = 4 − 0,5 · x';
add(33,1,'a','Ergänze die Wertetabelle für x = 0; 0,5; 1; 2; 3; 4; 5.\n'+formulas,
 'x = 0; 0,5; 1; 2; 3; 4; 5 için üç formülün değer tablosunu tamamla.\n'+formulas);
add(33,1,'b','Zeichne die Graphen der Zuordnungen aus 1a in das Koordinatensystem. Verbinde die Punkte jeweils durch eine geeignete Linie.',
 '1a’daki bağıntıların grafiklerini koordinat sistemine çiz. Noktaları uygun çizgilerle birleştir.',figGraph);
add(33,1,'c','Lies an den Graphen ab, welcher y-Wert jeweils x = 1,5 zugeordnet wird. Überprüfe die Werte mit den Formeln.',
 'Her grafik için x = 1,5 değerine karşılık gelen y değerini oku ve formüllerle kontrol et.',figGraph);
const choices='(A) y = 3 · x − 2\n(B) y = 2 · x + 3\n(C) y = x² − 3\n(D) y = x : 3 − 2\n(E) y = (2 + x) · 3';
const descriptions='(1) Quadriere x und subtrahiere anschließend 3.\n(2) Verdopple x und addiere anschließend 3.\n(3) Addiere 2 und x und verdreifache das Ergebnis.\n(4) Multipliziere x mit 3 und subtrahiere anschließend 2.\n(5) Dividiere x durch 3 und subtrahiere anschließend 2.\n(6) Multipliziere x mit 2 und vergrößere das Ergebnis um 3.';
const descriptionsTr='(1) x’in karesini al, sonra 3 çıkar.\n(2) x’i iki katına çıkar, sonra 3 ekle.\n(3) 2 ile x’i topla, sonucu 3 ile çarp.\n(4) x’i 3 ile çarp, sonra 2 çıkar.\n(5) x’i 3’e böl, sonra 2 çıkar.\n(6) x’i 2 ile çarp, sonucu 3 artır.';
add(33,2,'a','Ordne jeder Formel die passende Beschreibung zu.\n'+choices+'\n\n'+descriptions,
 'Her formülü uygun açıklamayla eşleştir.\n'+choices+'\n\n'+descriptionsTr);
const b=[
 ['Vergrößere x um 2 und quadriere das Ergebnis.','x’e 2 ekle, sonucun karesini al.'],
 ['Verringere x um 3 und verdopple das Ergebnis.','x’ten 3 çıkar, sonucu iki katına çıkar.'],
 ['Vergrößere x um 3 und dividiere das Ergebnis durch 2.','x’e 3 ekle, sonucu 2’ye böl.'],
 ['Subtrahiere 3 von x und multipliziere das Ergebnis mit 2.','x’ten 3 çıkar, sonucu 2 ile çarp.'],
 ['Multipliziere x mit 2 und addiere anschließend 3.','x’i 2 ile çarp, sonra 3 ekle.'],
 ['Dividiere 3 durch x und addiere anschließend 2.','3’ü x’e böl, sonra 2 ekle.']
];
b.forEach(([de,tr],i)=>add(33,2,'b'+(i+1),'Notiere eine Formel:\n'+de,'Uygun formülü yaz:\n'+tr));
const c=['y = (x − 2) · 3','y = (x − 2) : 3','y = x + 2 · 3'];
c.forEach((f,i)=>add(33,2,'c'+(i+1),'Formuliere eine Beschreibung zu dieser Formel:\n'+f,
 'Bu formülün ne yaptığını sözcüklerle açıkla:\n'+f));
const hill='Wilhelm nimmt an einem Berglauf teil. Er startet auf 408 m Höhe und legt pro Minute 10 Höhenmeter zurück.';
const hillTr='Wilhelm bir dağ koşusuna katılıyor. 408 m yükseklikten başlıyor ve dakikada 10 m yükseliyor.';
add(34,1,'a',hill+'\nWelche Formel beschreibt Zeit x (min) → Höhe y (m)?\n'+
 'y = (408 + 10) · x\n y = 10 · x\n y = 10 + 408 · x\n y = 408 · x\n y = 408 + 10 · x',
 hillTr+'\nZaman x (dakika) ile yükseklik y (metre) arasındaki bağıntıyı hangi formül açıklar?\n'+
 'y = (408 + 10) · x\n y = 10 · x\n y = 10 + 408 · x\n y = 408 · x\n y = 408 + 10 · x');
add(34,1,'b',hill+'\nWilhelm benötigt 33,5 min bis zum Ziel. Auf welcher Höhe liegt das Ziel?',
 hillTr+'\nWilhelm hedefe 33,5 dakikada varıyor. Hedefin yüksekliği kaç metre?');
add(34,1,'c',hill+'\nWas bedeuten x = 5 und y = 458 in dieser Situation?',
 hillTr+'\nBu durumda x = 5 ve y = 458 ne anlama gelir?');
add(34,1,'d',hill+'\nDer Start des Schülerlaufs liegt höher. Wilhelm passiert diesen nach 25 min. Wie viele Höhenmeter legen die Schülerinnen und Schüler bis zum Ziel zurück?',
 hillTr+'\nÖğrenci koşusunun başlangıç noktası daha yüksekte. Wilhelm buraya 25. dakikada ulaşıyor. Öğrenciler buradan hedefe kadar kaç metre yükselir?');
add(34,2,'','Ines legt ein Muster aus Streichhölzern mit aneinanderliegenden Quadraten. Welche Formel passt zur Zuordnung „Anzahl der Quadrate → Anzahl der Streichhölzer“? Begründe oder gib ein Gegenbeispiel.\n'+
 '(A) y = 1 + 3 · x\n(B) y = 4 · x\n(C) y = 4 + 3 · (x − 1)',
 'Ines, birbirine bitişik kareleri kibrit çöpleriyle oluşturuyor. “Kare sayısı → kibrit sayısı” ilişkisine hangi formüller uygundur? Açıkla veya karşı örnek ver.\n'+
 '(A) y = 1 + 3 · x\n(B) y = 4 · x\n(C) y = 4 + 3 · (x − 1)',figMatches);
add(34,3,'','Ein Musik-Streamingdienst veröffentlicht einen neuen Song, der im Schnitt 280-mal pro Tag angeklickt wird. Zwei Wochen später erscheint ein zweiter Song mit zunächst ca. 90 Klicks pro Tag. Nach einem Auftritt steigen die täglichen Klicks des zweiten Songs sechs Tage später auf 860. Wann haben beide Songs gleich viele Klicks?',
 'Bir müzik platformu ilk şarkıyı yayımlıyor; günde ortalama 280 dinlenme alıyor. İki hafta sonra ikinci şarkı çıkıyor ve önce günde yaklaşık 90 dinlenme alıyor. Bir konserin ardından ikinci şarkının günlük dinlenmesi altı gün sonra 860’a çıkıyor. İki şarkının toplam dinlenme sayısı ne zaman eşit olur?');
const counts={};Q.forEach(q=>{const id=q.page+':'+q.exercise;counts[id]=(counts[id]||0)+1});
if(Q.length!==19||new Set(Q.map(q=>q.id)).size!==Q.length||Q.some(q=>!q.german||!q.turkish))
 throw Error('Munzur 1 doğrulaması başarısız.');
window.CHECKLIST_PACK={
 id:'munzur-1-trainingsblatt-s33-34-2026',
 title:'Munzur 1 · Trainingsblatt · Zuordnungen mit Formeln · S. 33–34',
 hideSolutions:true,
 questions:Q,
 info:{source:'Kullanıcının gönderdiği S33 ve S34 sayfa fotoğrafları',
 note:'Grafikler, kitaptaki basılı şekiller esas alınarak temiz ve özgün olarak yeniden çizildi. Fotoğraftaki el yazısı cevaplar kullanılmadı.'}
};
})();