/* Ceyda 1 · v1.40.4 · Proportionale Zuordnungen · Aufgaben 4–7
 * Kaynak: Kullanıcının gönderdiği iki sayfa fotoğrafı.
 * 10 kart (4a–c, 5a–b, 6a–b, 7a–c).
 * Tablolar kaynak fotoğrafa göre temiz SVG olarak yeniden çizilmiştir.
 * El yazısı cevaplar eklenmemiştir; çözümler kapalıdır.
 */
(function(){
'use strict';
const Q=[];
const svg=body=>'data:image/svg+xml;charset=utf-8,'+
 encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="840" height="425" viewBox="0 0 840 425"><rect width="840" height="425" fill="#fff"/>'+body+'</svg>');
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const txt=(x,y,s,size=24,weight='normal')=>'<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" font-size="'+size+'" fill="#2f4739" font-weight="'+weight+'" text-anchor="middle">'+esc(s)+'</text>';
function table(x,y,heads,rows,widths){
 const col=widths||heads.map(()=>125),rh=58;
 let out='',xs=[x];col.forEach(w=>xs.push(xs.at(-1)+w));
 for(let j=0;j<=rows.length+1;j++){
  const yy=y+j*rh;
  out+='<path d="M'+x+' '+yy+'H'+xs.at(-1)+'" fill="none" stroke="#77897e" stroke-width="'+(j===1?2:1.2)+'"/>';
 }
 xs.forEach((p,j)=>out+='<path d="M'+p+' '+y+'V'+(y+(rows.length+1)*rh)+'" stroke="#d2dcd4" stroke-width="1.4"/>');
 heads.forEach((h,j)=>out+=txt((xs[j]+xs[j+1])/2,y+38,h,22,'bold'));
 rows.forEach((row,i)=>row.forEach((v,j)=>{
  if(v!==null&&v!==undefined&&v!=='')out+=txt((xs[j]+xs[j+1])/2,y+(i+1)*rh+38,v,23);
  else out+='<rect x="'+((xs[j]+xs[j+1])/2-13)+'" y="'+(y+(i+1)*rh+17)+'" width="26" height="26" fill="#f6f8f6" stroke="#809185" stroke-width="1.5"/>';
 }));
 return out;
}
const IMAGES={};
IMAGES['4a']=svg(txt(420,39,'4a · Proportionale Zuordnung',25,'bold')+
 table(275,80,['h','km'],[['3','210'],['1',null],['8',null]],[145,145])+
 txt(420,363,'Trage die fehlenden Werte ein.',20));
IMAGES['4b']=svg(txt(420,39,'4b · Proportionale Zuordnung',25,'bold')+
 table(275,80,['g','Anzahl'],[['250','3,50'],[null,null],['600',null]],[145,145])+
 txt(420,363,'Eintrag „3,50“ wie auf dem Foto übernommen.',18));
IMAGES['4c']=svg(txt(420,39,'4c · Proportionale Zuordnung',25,'bold')+
 table(275,80,['min','m'],[['240','150'],['16',null],['48',null]],[145,145])+
 txt(420,363,'Trage die fehlenden Werte ein.',20));
IMAGES['7']=svg(txt(420,40,'7 · Proportionale Wertetabellen',26,'bold')+
 txt(220,90,'(1)',22,'bold')+
 table(50,115,['x','0','1','2','3','4'],[['y',null,'2,5',null,null,null]],[78,78,78,78,78,78])+
 txt(680,90,'(2)',22,'bold')+
 table(520,115,['x','1','3','7','15','22'],[['y',null,null,null,null,'33']],[49,49,49,49,49,49])+
 txt(420,340,'Fehlende Werte ergänzen · Graphen zeichnen',19));
function add(page,num,part,de,tr,fig){
 const id='ceyda1-p'+page+'-q'+num+'-'+part;
 const q={id,page,exercise:String(num),number:String(num)+' '+part,german:de,turkish:tr,kind:'exercise',star:false,plus:false};
 if(fig)q.figureImage=IMAGES[fig];
 Q.push(q);
}
const prompt4='In der Wertetabelle ist eine proportionale Zuordnung dargestellt. Übertrage die Tabelle, ergänze die fehlenden Werte und gib ein passendes Beispiel einer Zuordnung an.';
const prompt4tr='Tabloda orantılı bir bağıntı verilmiştir. Tabloyu defterine aktar, boşlukları doldur ve buna uygun gerçek yaşam örneği ver.';
add(1,4,'a',prompt4+'\na) h → km: 3 h = 210 km; 1 h = ?; 8 h = ?.',
 prompt4tr+'\na) Saat → kilometre: 3 saat = 210 km; 1 saat = ?; 8 saat = ?.', '4a');
add(1,4,'b',prompt4+'\nb) g → Anzahl: 250 g → 3,50; ? g → ?; 600 g → ?.',
 prompt4tr+'\nb) Gram → sayı: 250 g → 3,50; ? g → ?; 600 g → ?.', '4b');
add(1,4,'c',prompt4+'\nc) min → m: 240 min = 150 m; 16 min = ?; 48 min = ?.',
 prompt4tr+'\nc) Dakika → metre: 240 dakika = 150 m; 16 dakika = ?; 48 dakika = ?.', '4c');
const cherries='Beim Kochen von Kirschmarmelade verwendet man entsteinte Kirschen und Gelierzucker. Für 300 g Kirschen benötigt man 210 g Gelierzucker.';
const cherriesTr='Kiraz reçeli yaparken çekirdekleri çıkarılmış kiraz ve reçellik şeker kullanılır. 300 g kiraz için 210 g reçellik şeker gerekir.';
add(2,5,'a',cherries+'\na) Begründe, dass die Zuordnung „Kirschmenge (g) → benötigter Gelierzucker (g)“ proportional ist.',
 cherriesTr+'\na) “Kiraz miktarı (g) → gereken reçellik şeker miktarı (g)” ilişkisinin doğru orantılı olduğunu gerekçelendir.');
add(2,5,'b',cherries+'\nb) Wie viel Gelierzucker benötigt man für 750 g Kirschen?',
 cherriesTr+'\nb) 750 g kiraz için kaç gram reçellik şeker gerekir?');
const photos='Die Klasse 7 d bestellt Fotos von ihrer Klassenfahrt nach. Sibel bezahlt für 8 Fotos 1,92 €.';
const photosTr='7d sınıfı, sınıf gezisinden fotoğraflar sipariş ediyor. Sibel, 8 fotoğraf için 1,92 € ödüyor.';
add(2,6,'a',photos+'\na) Erstelle eine Wertetabelle „Fotoanzahl → Preis (€)“ für 1 bis 20 Fotos.',
 photosTr+'\na) 1–20 fotoğraf için “Fotoğraf sayısı → Fiyat (€)” değer tablosunu oluştur.');
add(2,6,'b',photos+'\nb) Gib den Proportionalitätsfaktor an und deute ihn im Sachzusammenhang.',
 photosTr+'\nb) Orantı katsayısını bul ve bu durumda ne anlama geldiğini açıkla.');
const values='Zu jeder der beiden Wertetabellen gehört eine proportionale Zuordnung.\n(1) x: 0 | 1 | 2 | 3 | 4; y: ? | 2,5 | ? | ? | ?\n(2) x: 1 | 3 | 7 | 15 | 22; y: ? | ? | ? | ? | 33';
const valuesTr='İki değer tablosunun her biri doğru orantılı bir bağıntıya aittir.\n(1) x: 0 | 1 | 2 | 3 | 4; y: ? | 2,5 | ? | ? | ?\n(2) x: 1 | 3 | 7 | 15 | 22; y: ? | ? | ? | ? | 33';
add(2,7,'a',values+'\na) Übertrage die Tabellen und ergänze die fehlenden Werte.',
 valuesTr+'\na) Tabloları defterine geçirip eksik değerleri tamamla.','7');
add(2,7,'b',values+'\nb) Zeichne die Graphen und verbinde die Punkte jeweils durch eine Gerade.',
 valuesTr+'\nb) Grafiklerini çiz ve noktaları bir doğruyla birleştir.','7');
add(2,7,'c',values+'\nc) Gib die Formeln der Zuordnungen an.',
 valuesTr+'\nc) İki bağıntının formülünü yaz.','7');
if(Q.length!==10||new Set(Q.map(q=>q.id)).size!==Q.length)throw Error('Wrong number of unique cards');
if(Q.filter(q=>q.figureImage).length!==6)throw Error('Missing figure assignments');
if(Q.some(q=>!q.german||!q.turkish))throw Error('Missing question text');
window.CHECKLIST_PACK={
 id:'ceyda-1-proportional-2026',
 title:'Ceyda 1 · Proportionale Zuordnungen · Aufgaben 4–7',
 hideSolutions:true,
 questions:Q,
 info:{source:'Kullanıcının gönderdiği iki fotoğraf, Aufgaben 4–7',
 note:'Tablolar yeniden çizildi, basılı sayfa numaraları fotoğrafta görünmediği için görsel sırasına göre 1–2 kullanıldı. Görselde basılı olan “3,50” değeri değiştirilmedi.'}
};
})();