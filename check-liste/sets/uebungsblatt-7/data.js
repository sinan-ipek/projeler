/* Übungsblatt 7 · v1.41.0 · TU Dortmund Mathematik für Informatik 1
   Kaynak: kullanıcı tarafından yüklenen uebung07.pdf (30.11.2026), 2 sayfa.
   5 ana görev, 13 çözümlü kart. Ders verileri ve adım adım çözüm birlikte.
   Not: Aufgabe 4 ortak vektör uzayı işlemlerini; Aufgabe 5b cisim karakteristiğini gerektirir.
*/
(function(){
'use strict';
window.CHECKLIST_PACK={
  "id": "tu-dortmund-mafi1-uebungsblatt-07-2026",
  "title": "Übungsblatt 7 · Mathematik für Informatik 1 · TU Dortmund · 30.11.2026",
  "questions": [
    {
      "id": "ueb07-a1-a",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 a",
      "kind": "exercise",
      "german": "Es sei φ: ℝ³ → ℝ² mit φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃).\nZeigen Sie, dass φ linear ist.",
      "turkish": "φ: ℝ³ → ℝ², φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃) olsun.\nφ fonksiyonunun lineer olduğunu kanıtla.",
      "points": "8 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Lineerlik için φ(u+v)=φ(u)+φ(v) ve φ(λu)=λφ(u) gösterilir.\n2. u=(u₁,u₂,u₃), v=(v₁,v₂,v₃) olsun. φ(u+v)=(2(u₂+v₂)−(u₃+v₃), (u₁+v₁)−2(u₂+v₂)+7(u₃+v₃)).\n3. Bileşenleri dağıtırsak φ(u+v)=(2u₂−u₃,u₁−2u₂+7u₃)+(2v₂−v₃,v₁−2v₂+7v₃)=φ(u)+φ(v).\n4. Her λ∈ℝ için φ(λu)=(2λu₂−λu₃,λu₁−2λu₂+7λu₃)=λφ(u).\nSonuç: Toplama ve skaler çarpma korunur; φ lineerdir."
    },
    {
      "id": "ueb07-a1-b",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 b",
      "kind": "exercise",
      "german": "Es sei φ: ℝ³ → ℝ² mit φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃).\nBestimmen Sie die Bilder der Einheitsvektoren, also φ({e₁,e₂,e₃}).",
      "turkish": "φ: ℝ³ → ℝ², φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃) olsun.\nStandart birim vektörlerin φ altındaki görüntülerini hesapla.",
      "points": "4 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. e₁=(1,0,0) için φ(e₁)=(0,1).\n2. e₂=(0,1,0) için φ(e₂)=(2,−2).\n3. e₃=(0,0,1) için φ(e₃)=(−1,7).\nSonuç: φ({e₁,e₂,e₃})={(0,1),(2,−2),(−1,7)}."
    },
    {
      "id": "ueb07-a1-c",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 c",
      "kind": "exercise",
      "german": "Es sei φ: ℝ³ → ℝ² mit φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃).\nBestimmen Sie mit (b) die Matrix A, sodass φ(x)=Ax.",
      "turkish": "φ: ℝ³ → ℝ², φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃) olsun.\nb şıkkını kullanarak φ(x)=Ax eşitliğini sağlayan A matrisini bul.",
      "points": "4 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Standart bazlara göre dönüşüm matrisinin sütunları φ(e₁), φ(e₂) ve φ(e₃) olur.\n2. İlk sütun (0,1), ikinci sütun (2,−2), üçüncü sütun (−1,7).\n3. A=[[0,2,−1],[1,−2,7]].\n4. Kontrol: A(x₁,x₂,x₃)ᵀ=(2x₂−x₃,x₁−2x₂+7x₃)ᵀ=φ(x).\nSonuç: A=[[0,2,−1],[1,−2,7]]."
    },
    {
      "id": "ueb07-a1-d",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 d",
      "kind": "exercise",
      "german": "Es sei φ: ℝ³ → ℝ² mit φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃).\nGeben Sie den Kern von φ als Menge an.",
      "turkish": "φ: ℝ³ → ℝ², φ(x₁,x₂,x₃) = (2x₂ − x₃, x₁ − 2x₂ + 7x₃) olsun.\nφ dönüşümünün çekirdeğini (Kern) küme olarak yaz.",
      "points": "8 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Çekirdekte φ(x₁,x₂,x₃)=(0,0) olmalı. Yani 2x₂−x₃=0 ve x₁−2x₂+7x₃=0.\n2. İlk denklemden x₃=2x₂.\n3. İkinci denklem: x₁−2x₂+14x₂=0; buradan x₁=−12x₂.\n4. x₂=t alırsak x=(−12t,t,2t)=t(−12,1,2).\n5. Kontrol: 2·1−2=0 ve −12−2+14=0.\nSonuç: Kern φ={t(−12,1,2) | t∈ℝ}. Bu çekirdeğin boyutu 1’dir."
    },
    {
      "id": "ueb07-a1-e",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 e",
      "kind": "exercise",
      "german": "Gegeben sei die lineare Abbildung ψ: ℝ⁴ → ℝ³ mit Matrix\nB = [[1,1,0,−2],[0,2,3,−1],[4,−2,−9,−5]].\nBeweisen Sie nur mit Sätzen aus der Vorlesung, dass dim(Kern ψ)≥1. Verwenden Sie nicht die Menge aus (g).",
      "turkish": "ψ: ℝ⁴ → ℝ³ lineer dönüşümünün matrisi\nB = [[1,1,0,−2],[0,2,3,−1],[4,−2,−9,−5]] olsun.\nYalnızca derste verilen teoremleri kullanarak dim(Kern ψ)≥1 olduğunu kanıtla. g şıkkındaki kümeyi kullanma.",
      "points": "6 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. ψ:ℝ⁴→ℝ³ lineer dönüşümdür; dim(ℝ⁴)=4, dim(ℝ³)=3.\n2. Rang ψ≤dim(ℝ³)=3, çünkü görüntü ℝ³’ün altuzayıdır.\n3. Boyut teoremi (Dimensionssatz / Rang-Nullität): dim(Kern ψ)+dim(Bild ψ)=dim(ℝ⁴)=4.\n4. O hâlde dim(Kern ψ)=4−Rang ψ≥4−3=1.\nSonuç: dim(Kern ψ)≥1. g şıkkının sonucu kullanılmadı."
    },
    {
      "id": "ueb07-a1-f",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 f",
      "kind": "exercise",
      "german": "Gegeben sei die lineare Abbildung ψ: ℝ⁴ → ℝ³ mit Matrix\nB = [[1,1,0,−2],[0,2,3,−1],[4,−2,−9,−5]].\nZeigen Sie, dass die Zeilenvektoren der Matrix von ψ linear abhängig sind.",
      "turkish": "ψ: ℝ⁴ → ℝ³ lineer dönüşümünün matrisi\nB = [[1,1,0,−2],[0,2,3,−1],[4,−2,−9,−5]] olsun.\nψ matrisinin satır vektörlerinin lineer bağımlı olduğunu göster.",
      "points": "10 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Satırları r₁=(1,1,0,−2), r₂=(0,2,3,−1), r₃=(4,−2,−9,−5) olarak adlandıralım.\n2. 4r₁=(4,4,0,−8) ve 3r₂=(0,6,9,−3).\n3. 4r₁−3r₂=(4,−2,−9,−5)=r₃.\n4. Bu nedenle 4r₁−3r₂−r₃=0. Katsayıların hepsi sıfır değil (4,−3,−1).\nSonuç: Satırlar lineer bağımlıdır."
    },
    {
      "id": "ueb07-a1-g",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 g",
      "kind": "exercise",
      "german": "Es gilt Kern ψ={x∈ℝ⁴ | 2x₁−3x₃−3x₄=0 ∧ 2x₂+3x₃−x₄=0}.\nBestimmen Sie eine Basis und die Dimension des Kerns.",
      "turkish": "Kern ψ={x∈ℝ⁴ | 2x₁−3x₃−3x₄=0 ve 2x₂+3x₃−x₄=0} verilmiş.\nÇekirdeğin bir bazını ve boyutunu bul.",
      "points": "8 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Denklem sistemini çöz: x₁=(3x₃+3x₄)/2 ve x₂=(−3x₃+x₄)/2.\n2. x₃=s, x₄=t serbest değişkenler olsun.\n3. x=s(3/2,−3/2,1,0)+t(3/2,1/2,0,1).\n4. Kesirleri kaldırmak için v₁=(3,−3,2,0), v₂=(3,1,0,2) seçebiliriz; ikisi de denklemleri sağlar.\n5. v₁ ve v₂ lineer bağımsızdır: üçüncü koordinat 2α=0, dördüncü koordinat 2β=0 gerektirir.\n6. Her çözüm bu iki vektörün lineer birleşimidir; dolayısıyla Kern ψ=span{v₁,v₂}.\nSonuç: Baz {(3,−3,2,0),(3,1,0,2)}, dim(Kern ψ)=2."
    },
    {
      "id": "ueb07-a2-a",
      "page": 2,
      "exercise": "Aufgabe 2",
      "number": "2 a",
      "kind": "exercise",
      "german": "Seien f:V→W linear und v,w∈V. Zu beweisen ist f(v+w)=f(v) ⇔ w∈Kern f.\nZeigen Sie die Richtung „⇒“, ohne Lemma 4.2.",
      "turkish": "f:V→W lineer dönüşüm, v,w∈V. f(v+w)=f(v) ⇔ w∈Kern f eşdeğerliği ispatlanacak.\n“⇒” yönünü Lemma 4.2’yi kullanmadan ispatla.",
      "points": "4 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Varsayım: f(v+w)=f(v).\n2. f lineer olduğundan f(v)+f(w)=f(v).\n3. W vektör uzayında her iki taraftan f(v) çıkar: f(w)=0_W.\n4. Kern f={u∈V | f(u)=0_W} tanımına göre w∈Kern f.\nSonuç: f(v+w)=f(v) ⇒ w∈Kern f."
    },
    {
      "id": "ueb07-a2-b",
      "page": 2,
      "exercise": "Aufgabe 2",
      "number": "2 b",
      "kind": "exercise",
      "german": "Seien f:V→W linear und v,w∈V. Zu beweisen ist f(v+w)=f(v) ⇔ w∈Kern f.\nZeigen Sie die Richtung „⇐“ durch Kontraposition, ohne Lemma 4.2.",
      "turkish": "f:V→W lineer dönüşüm, v,w∈V. f(v+w)=f(v) ⇔ w∈Kern f eşdeğerliği ispatlanacak.\n“⇐” yönünü karşıt ters (Kontraposition) yöntemiyle, Lemma 4.2 olmadan ispatla.",
      "points": "4 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. İstenen: w∈Kern f ⇒ f(v+w)=f(v). Kontraposition: f(v+w)≠f(v) ⇒ w∉Kern f.\n2. f(v+w)≠f(v) varsayalım.\n3. Lineerlikten f(v+w)=f(v)+f(w). Eğer f(w)=0_W olsaydı eşitlik f(v+w)=f(v) olurdu.\n4. Bu, varsayımla çelişir. Demek ki f(w)≠0_W ve w∉Kern f.\n5. Karşıt ters kanıtlandığı için asıl önerme de doğrudur.\nSonuç: w∈Kern f ⇒ f(v+w)=f(v)."
    },
    {
      "id": "ueb07-a3",
      "page": 3,
      "exercise": "Aufgabe 3",
      "number": "3",
      "kind": "exercise",
      "german": "Seien V,W K-Vektorräume, (v₁,…,vₙ) eine Basis von V und f:V→W linear.\nBeweisen Sie: f injektiv ⇔ (f(v₁),…,f(vₙ)) linear unabhängig.",
      "turkish": "V ve W, K üzerinde vektör uzayları; (v₁,…,vₙ), V’nin bazı ve f:V→W lineer olsun.\nİspatla: f birebir ⇔ (f(v₁),…,f(vₙ)) lineer bağımsız.",
      "points": "16 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. “⇒”: f birebir olsun. a₁f(v₁)+···+aₙf(vₙ)=0_W kabul edelim.\n2. Lineerlikten f(a₁v₁+···+aₙvₙ)=0_W=f(0_V).\n3. Birebirlik nedeniyle a₁v₁+···+aₙvₙ=0_V.\n4. (v₁,…,vₙ) bir baz olduğundan lineer bağımsızdır; böylece a₁=···=aₙ=0. Görüntüler lineer bağımsızdır.\n5. “⇐”: (f(v₁),…,f(vₙ)) lineer bağımsız olsun. f(x)=f(y) varsayalım.\n6. f(x−y)=0_W. Baz özelliğiyle x−y=a₁v₁+···+aₙvₙ yazılır.\n7. 0_W=a₁f(v₁)+···+aₙf(vₙ). Görüntüler lineer bağımsız olduğu için her aᵢ=0.\n8. Böylece x−y=0_V, yani x=y; f birebirdir.\nSonuç: İki yön de kanıtlandı; eşdeğerlik doğrudur."
    },
    {
      "id": "ueb07-a4",
      "page": 4,
      "exercise": "Aufgabe 4",
      "number": "4",
      "kind": "exercise",
      "german": "Seien V,U K-Vektorräume und (u₁,…,uₙ) eine Basis von U.\nBeweisen Sie: (∀i∈{1,…,n}: uᵢ∈V) ⇔ (U ist Untervektorraum von V).",
      "turkish": "V ve U, K üzerinde vektör uzayları; (u₁,…,uₙ) U’nun bazı.\nİspatla: Bütün baz vektörleri V’de ⇔ U, V’nin altvektör uzayıdır.",
      "points": "6 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. Burada U ve V işlemlerinin ortak bir üst uzaydan geldiği, yani U’nun V içinde aynı toplama ve skaler çarpmayla ele alındığı kabul edilir.\n2. “⇒”: Her baz vektörü uᵢ∈V olsun.\n3. V bir K-vektör uzayı olduğu için lineer birleşimlere kapalıdır: a₁u₁+···+aₙuₙ∈V.\n4. (u₁,…,uₙ), U’nun bazı olduğundan U’daki her u bu biçimde yazılır. Dolayısıyla U⊆V.\n5. U zaten aynı işlemlerle bir vektör uzayı olduğundan U, V’nin bir altvektör uzayıdır.\n6. “⇐”: U, V’nin altvektör uzayıysa U⊆V. Her uᵢ∈U olduğu için uᵢ∈V.\nSonuç: Ortak işlem/üstuzay varsayımı altında iki yön de doğrudur.\nNot: U ve V tamamen bağımsız tanımlanmış vektör uzaylarıysa, yalnızca baz vektörlerinin küme olarak V’ye ait olması işlemlerin uyumunu tek başına garanti etmez."
    },
    {
      "id": "ueb07-a5-a",
      "page": 5,
      "exercise": "Aufgabe 5",
      "number": "5 a",
      "kind": "exercise",
      "german": "Seien V,W dreidimensionale K-Vektorräume mit Basen (v₁,v₂,v₃), (w₁,w₂,w₃). f:V→W ist linear mit f(vᵢ)=aᵢwᵢ, a₁=2,a₂=−5,a₃=3.\nBestimmen Sie die zu f gehörige Matrix A bezüglich der beiden Basen mit dem kanonischen Basisisomorphismus.",
      "turkish": "V ve W, K üzerinde üç boyutlu vektör uzayları; bazları (v₁,v₂,v₃) ve (w₁,w₂,w₃). Lineer f:V→W için f(vᵢ)=aᵢwᵢ, a₁=2, a₂=−5, a₃=3.\nKanonik baz izomorfizmini kullanarak f’nin verilen bazlara göre matrisini bul.",
      "points": "10 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. β=(v₁,v₂,v₃), γ=(w₁,w₂,w₃) olsun. Kanonik koordinat izomorfizmleri κβ:K³→V ve κγ:K³→W kullanılır.\n2. Matris gösterimi A=κγ⁻¹∘f∘κβ’dir.\n3. A’nın i’inci sütunu [f(vᵢ)]γ koordinat vektörüdür.\n4. f(v₁)=2w₁ ⇒ [f(v₁)]γ=(2,0,0).\n5. f(v₂)=−5w₂ ⇒ [f(v₂)]γ=(0,−5,0).\n6. f(v₃)=3w₃ ⇒ [f(v₃)]γ=(0,0,3).\nSonuç: A=diag(2,−5,3)=[[2,0,0],[0,−5,0],[0,0,3]]."
    },
    {
      "id": "ueb07-a5-b",
      "page": 5,
      "exercise": "Aufgabe 5",
      "number": "5 b",
      "kind": "exercise",
      "german": "Seien V,W dreidimensionale K-Vektorräume mit Basen (v₁,v₂,v₃), (w₁,w₂,w₃). f:V→W ist linear mit f(vᵢ)=aᵢwᵢ, a₁=2,a₂=−5,a₃=3.\nIst f ein Isomorphismus? Begründen Sie ohne Satz 4.17.",
      "turkish": "V ve W, K üzerinde üç boyutlu vektör uzayları; bazları (v₁,v₂,v₃) ve (w₁,w₂,w₃). Lineer f:V→W için f(vᵢ)=aᵢwᵢ, a₁=2, a₂=−5, a₃=3.\nf bir izomorfizma mıdır? Satz 4.17’yi kullanmadan gerekçelendir.",
      "points": "12 Punkte",
      "star": false,
      "plus": false,
      "answerMode": "worked-solution",
      "solution": "1. f lineer olarak verilmiştir. İzomorfizma olması için ayrıca bijektif olması yeterlidir.\n2. Her x∈V için x=c₁v₁+c₂v₂+c₃v₃, bu nedenle f(x)=2c₁w₁−5c₂w₂+3c₃w₃.\n3. İnjektiflik: f(x)=0_W olsun. (w₁,w₂,w₃) baz olduğundan 2c₁=0, −5c₂=0, 3c₃=0.\n4. K bir cisim olduğu için 2, −5, 3 katsayılarının tersleri varsa c₁=c₂=c₃=0; o hâlde x=0_V ve f birebirdir.\n5. Sürjektiflik: Her y=d₁w₁+d₂w₂+d₃w₃∈W için x=(d₁/2)v₁−(d₂/5)v₂+(d₃/3)v₃ seç.\n6. f(x)=d₁w₁+d₂w₂+d₃w₃=y. Yani f örtendir.\nSonuç: K=ℝ (veya karakteristiği 2, 3 ve 5 olmayan bir cisim) ise f izomorfizmadır. Genel K için izomorfizma olması 2, −5 ve 3’ün K’de sıfırdan farklı olmasına bağlıdır; örneğin karakteristik 2, 3 veya 5 ise izomorfizma değildir. Satz 4.17 kullanılmadı."
    }
  ],
  "onlySolvedAnswers": true,
  "info": {
    "published": "2026-11-30",
    "due": "2026-12-07T10:00",
    "teacher": "Prof. S. Harmeling",
    "source": "Kullanıcının yüklediği uebung07.pdf",
    "note": "7 Aralık 2026 Pazartesi 10:00 teslim. 1–3 kişilik takım, el yazısı; soru başına en fazla 2 MB PDF. Testat #04: Übungsblatt #07 ve #08."
  }
};
})();