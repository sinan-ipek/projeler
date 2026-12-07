/* Übungsblatt 8 · v1.44.36 · Lösungen für alle 9 Karten.
   Source: user-provided uebung08.pdf, 07.12.2026 (2 pages).
   Original German questions retained; Turkish explanations and
   independently calculated step-by-step solutions added. */
(function(){'use strict';window.CHECKLIST_PACK={
  "id": "tu-dortmund-mafi1-uebungsblatt-08-2026",
  "title": "Übungsblatt 8 · Mathematik für Informatik 1 · TU Dortmund · 07.12.2026",
  "questions": [
    {
      "id": "ueb08-a1-a",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 a",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Betrachten Sie den Vektorraum aller Polynome über ℝ:\nℝ[x] := {aₙxⁿ + ··· + a₁x + a₀ | aᵢ ∈ ℝ, n ∈ ℕ}.\nSeien b₀,b₁,…,bₙ ∈ ℝ und n ∈ ℕ mit n ≥ 1. Zeigen Sie mit vollständiger Induktion:\n(∀x ∈ ℝ \\ {0}: b₀ + b₁x + b₂x² + ··· + bₙ₋₁xⁿ⁻¹ = bₙxⁿ) ⇒ bₙ = 0.",
      "turkish": "ℝ üzerinde polinomların vektör uzayı ℝ[x] veriliyor.\nb₀,…,bₙ ∈ ℝ ve n ≥ 1 olsun. Aşağıdaki önermeyi tam tümevarımla kanıtla:\nSıfırdan farklı bütün x değerleri için b₀ + b₁x + ··· + bₙ₋₁xⁿ⁻¹ = bₙxⁿ ise bₙ = 0.",
      "points": "14 Punkte",
      "answerMode": "worked-solution",
      "solution": "Tam tümevarım (vollständige Induktion): n≥1 için P(n) önermesini kanıtlayalım.\n1. Başlangıç, n=1: Her x≠0 için b₀=b₁x olsun. x=1 için b₀=b₁, x=2 için b₀=2b₁. İki eşitliği çıkarınca b₁=0 bulunur.\n2. Tümevarım varsayımı: P(n−1) doğru olsun (n≥2). Yani n−1. dereceli sağ terimin katsayısı, eşitlik bütün x≠0 için geçerliyse sıfırdır.\n3. P(n) varsayımımız: b₀+b₁x+···+bₙ₋₁xⁿ⁻¹=bₙxⁿ her x≠0 için geçerlidir.\n4. Aynı eşitlik x yerine 2x yazıldığında da geçerli: b₀+2b₁x+2²b₂x²+···+2ⁿ⁻¹bₙ₋₁xⁿ⁻¹=2ⁿbₙxⁿ.\n5. İkinci eşitlikten birincisini çıkar: b₁x+(2²−1)b₂x²+···+(2ⁿ⁻¹−1)bₙ₋₁xⁿ⁻¹=(2ⁿ−1)bₙxⁿ.\n6. x≠0 olduğundan x'e böl: b₁+(2²−1)b₂x+···+(2ⁿ⁻¹−1)bₙ₋₁xⁿ⁻²=(2ⁿ−1)bₙxⁿ⁻¹.\n7. Bu eşitliğe P(n−1) uygulanabilir; sağ taraftaki katsayı sıfır olmalıdır: (2ⁿ−1)bₙ=0.\n8. n≥2 için 2ⁿ−1≠0; dolayısıyla bₙ=0.\nSonuç: P(1) ve P(n−1)⇒P(n) kanıtlandığından önerme bütün n≥1 için doğrudur. Bu kanıtta limit veya türev kullanılmadı."
    },
    {
      "id": "ueb08-a1-b",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 b",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Folgern Sie aus (a), dass auch gilt:\n(∀x ∈ ℝ: b₀ + b₁x + b₂x² + ··· + bₙ₋₁xⁿ⁻¹ = bₙxⁿ) ⇒ bₙ = 0.",
      "turkish": "(a) şıkkından yararlanarak eşitlik bütün gerçek x sayıları için sağlandığında da bₙ = 0 sonucunun çıktığını göster.",
      "points": "2 Punkte",
      "answerMode": "worked-solution",
      "solution": "1. Verilen yeni koşul, eşitliğin bütün x∈ℝ için doğru olmasıdır.\n2. ℝ\\{0} kümesi ℝ'nin altkümesidir. O hâlde eşitlik özellikle her x≠0 için de doğrudur.\n3. (a) şıkkını doğrudan uygula: bₙ=0.\nSonuç: Daha güçlü bir varsayım (bütün gerçek x) altında (a)'nın sonucu aynen geçerlidir."
    },
    {
      "id": "ueb08-a1-c",
      "page": 1,
      "exercise": "Aufgabe 1",
      "number": "1 c",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Zeigen Sie, dass (1, x, x², x³, …) eine Basis des Vektorraums ℝ[x] bildet.\nVerwenden Sie für den Beweis der linearen Unabhängigkeit die vollständige Induktion und (b).",
      "turkish": "(1, x, x², x³, …) ailesinin ℝ[x] polinom uzayının bir bazı olduğunu kanıtla.\nLineer bağımsızlık için tam tümevarımı ve (b) şıkkını kullan.",
      "points": "16 Punkte",
      "answerMode": "worked-solution",
      "solution": "Bir baz (Basis) için iki koşul gerekir: bütün uzayı üretme (Erzeugendensystem) ve lineer bağımsızlık (lineare Unabhängigkeit).\n1. Üretme: Her p∈ℝ[x] bir polinomdur. p(x)=a₀+a₁x+···+aₙxⁿ yazılabilir. Yani p, (1,x,x²,…) ailesinden sonlu sayıda elemanın lineer birleşimidir.\n2. Lineer bağımsızlık için, her n≥0 için (1,x,…,xⁿ) ailesinin bağımsız olduğunu tümevarımla gösterelim.\n3. Başlangıç n=0: a₀·1=0 polinomu ancak a₀=0 için mümkündür.\n4. Varsayım: (1,x,…,xⁿ⁻¹) lineer bağımsız olsun.\n5. a₀+a₁x+···+aₙxⁿ=0 eşitliğini her x∈ℝ için kabul et.\n6. Terimleri düzenle: a₀+···+aₙ₋₁xⁿ⁻¹=(−aₙ)xⁿ. (b)'ye göre −aₙ=0; yani aₙ=0.\n7. Geriye a₀+···+aₙ₋₁xⁿ⁻¹=0 kalır. Tümevarım varsayımından a₀=···=aₙ₋₁=0 çıkar.\n8. Böylece her sonlu başlangıç ailesi bağımsızdır. Sonsuz (1,x,x²,…) ailesinin lineer bağımsızlığı da tanım gereği her sonlu lineer birleşimin yalnızca sıfır katsayılarla sıfır olmasından gelir.\nSonuç: (1,x,x²,…) hem ℝ[x]'i üretir hem lineer bağımsızdır; dolayısıyla ℝ[x]'in sonsuz bir bazıdır."
    },
    {
      "id": "ueb08-a2",
      "page": 2,
      "exercise": "Aufgabe 2",
      "number": "2",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Seien 𝔽₃ der endliche Körper mit drei Elementen und A,B ∈ 𝔽₃³ˣ³:\nA = [[1,1,0],[2,1,2],[1,1,2]]\nB = [[2,0,2],[2,1,2],[0,2,0]].\nBerechnen Sie AB und BA. Können wir aus den Ergebnissen etwas über die Kommutativität der Matrixmultiplikation in 𝔽₃ sagen?",
      "turkish": "Üç elemanlı sonlu cisim 𝔽₃ üzerinde verilen\nA = [[1,1,0],[2,1,2],[1,1,2]]\nB = [[2,0,2],[2,1,2],[0,2,0]]\nmatrisleri için AB ve BA çarpımlarını hesapla. Sonuçlardan 𝔽₃ üzerinde matris çarpımının değişme özelliği hakkında ne söylenebilir?",
      "points": "14 Punkte",
      "answerMode": "worked-solution",
      "solution": "𝔽₃={0,1,2} üzerinde bütün toplama ve çarpma sonuçlarını mod 3 indirgeriz.\nA=[[1,1,0],[2,1,2],[1,1,2]], B=[[2,0,2],[2,1,2],[0,2,0]].\n1. AB için satır–sütun çarpımı: (AB)₁₁=1·2+1·2+0·0=4≡1 (mod 3); (AB)₁₂=1·0+1·1+0·2=1; (AB)₁₃=1·2+1·2+0·0=4≡1.\n2. İkinci satır: (AB)₂₁=2·2+1·2+2·0=6≡0; (AB)₂₂=2·0+1·1+2·2=5≡2; (AB)₂₃=2·2+1·2+2·0=6≡0.\n3. Üçüncü satır: (AB)₃₁=1·2+1·2+2·0=4≡1; (AB)₃₂=1·0+1·1+2·2=5≡2; (AB)₃₃=1·2+1·2+2·0=4≡1.\nDolayısıyla AB=[[1,1,1],[0,2,0],[1,2,1]].\n4. BA için birinci satır: (BA)₁₁=2·1+0·2+2·1=4≡1; (BA)₁₂=2·1+0·1+2·1=4≡1; (BA)₁₃=2·0+0·2+2·2=4≡1.\n5. İkinci satır: (BA)₂₁=2·1+1·2+2·1=6≡0; (BA)₂₂=2·1+1·1+2·1=5≡2; (BA)₂₃=2·0+1·2+2·2=6≡0.\n6. Üçüncü satır: (BA)₃₁=0·1+2·2+0·1=4≡1; (BA)₃₂=0·1+2·1+0·1=2; (BA)₃₃=0·0+2·2+0·2=4≡1.\nDolayısıyla BA=[[1,1,1],[0,2,0],[1,2,1]].\n7. Bu özel A ve B için AB=BA. Ancak yalnızca tek bir çiftin değişmeli olması, bütün matris çarpımlarının değişmeli olduğunu göstermez.\n8. Karşı örnek: C=[[1,0,0],[0,0,0],[0,0,0]] ve D=[[0,1,0],[0,0,0],[0,0,0]] için CD=D, DC=0. Yani CD≠DC, 𝔽₃ üzerinde de.\nSonuç: Verilen A ve B değişmeli bir çifttir; genel olarak matris çarpımı değişmeli değildir."
    },
    {
      "id": "ueb08-a3-a",
      "page": 3,
      "exercise": "Aufgabe 3",
      "number": "3 a",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Seien n ∈ ℕ \\ {0} und E=(eᵢⱼ) ∈ Kⁿˣⁿ die Einheitsmatrix mit eᵢⱼ = 1 für i=j und 0 sonst.\nZeigen Sie, dass E das neutrale Element der Matrixmultiplikation ist:\n∀A ∈ Kⁿˣⁿ: AE = EA = A.",
      "turkish": "n ≥ 1 ve E=(eᵢⱼ), köşegeni 1, diğer elemanları 0 olan n×n birim matris olsun.\nHer A ∈ Kⁿˣⁿ için AE = EA = A olduğunu kanıtla.",
      "points": "14 Punkte",
      "answerMode": "worked-solution",
      "solution": "1. E=(eⱼₖ) birim matrisi için eⱼₖ=1 (j=k), aksi hâlde 0'dır (Kronecker delta δⱼₖ).\n2. A=(aᵢⱼ) herhangi bir n×n matris olsun. Matris çarpımı tanımından (AE)ᵢₖ=Σⱼ₌₁ⁿ aᵢⱼ eⱼₖ.\n3. eⱼₖ yalnızca j=k olduğunda 1'dir; bütün diğer terimler sıfırdır. Böylece (AE)ᵢₖ=aᵢₖ.\n4. Benzer biçimde (EA)ᵢₖ=Σⱼ₌₁ⁿ eᵢⱼ aⱼₖ. Burada yalnızca j=i terimi kalır; (EA)ᵢₖ=aᵢₖ.\n5. Bütün i,k indisleri için karşılıklı elemanlar aynı olduğundan AE=A ve EA=A.\nSonuç: Her A∈Kⁿˣⁿ için AE=EA=A. Dolayısıyla E, matris çarpımının hem soldan hem sağdan birim (neutrales Element) elemanıdır."
    },
    {
      "id": "ueb08-a3-b",
      "page": 3,
      "exercise": "Aufgabe 3",
      "number": "3 b",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Seien K=ℝ, n=3 und A ∈ ℝ³ˣ³.\nGeben Sie eine Permutationsmatrix P ∈ ℝ³ˣ³ mit P ≠ E an und berechnen Sie PA und AP.\nWas bewirkt die Multiplikation mit P von links und von rechts?",
      "turkish": "K=ℝ, n=3 ve A, 3×3 gerçek matris olsun.\nBirim matristen farklı bir 3×3 permütasyon matrisi P ver; PA ve AP'yi hesapla. P ile soldan ve sağdan çarpmak ne yapar?",
      "points": "10 Punkte",
      "answerMode": "worked-solution",
      "solution": "1. Birim matristen farklı bir permütasyon matrisi seçelim: P=[[0,1,0],[1,0,0],[0,0,1]]. Bu matris ilk iki koordinatı değiştirir.\n2. A=[[a₁₁,a₁₂,a₁₃],[a₂₁,a₂₂,a₂₃],[a₃₁,a₃₂,a₃₃]] olsun.\n3. Soldan çarpma: PA=[[a₂₁,a₂₂,a₂₃],[a₁₁,a₁₂,a₁₃],[a₃₁,a₃₂,a₃₃]]. A'nın birinci ve ikinci SATIRLARI yer değiştirir.\n4. Sağdan çarpma: AP=[[a₁₂,a₁₁,a₁₃],[a₂₂,a₂₁,a₂₃],[a₃₂,a₃₁,a₃₃]]. A'nın birinci ve ikinci SÜTUNLARI yer değiştirir.\n5. Kontrol için A=E seçilirse PE=EP=P olur; genel bir A'da PA ve AP genellikle farklıdır.\nSonuç: Soldan permütasyon çarpımı satırları, sağdan çarpım sütunları yeniden sıralar."
    },
    {
      "id": "ueb08-a4-a",
      "page": 4,
      "exercise": "Aufgabe 4",
      "number": "4 a",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Gegeben sei A ∈ ℝ⁴ˣ⁴:\nA = [[2,1,−1,3],[4,3,−1,8],[−2,−1,5,−1],[6,5,−4,12]].\nBringen Sie A durch geeignete elementare Zeilenumformungen in Dreiecksform A′.",
      "turkish": "Aşağıdaki 4×4 gerçek matrisi uygun temel satır işlemleriyle üçgensel biçime A′ dönüştür:\nA = [[2,1,−1,3],[4,3,−1,8],[−2,−1,5,−1],[6,5,−4,12]].",
      "points": "10 Punkte",
      "answerMode": "worked-solution",
      "solution": "A=[[2,1,−1,3],[4,3,−1,8],[−2,−1,5,−1],[6,5,−4,12]].\nHedef: ana köşegenin altındaki tüm girişleri 0 yapmak (obere Dreiecksform).\n1. R₂←R₂−2R₁: ikinci satır [0,1,1,2] olur.\n2. R₃←R₃+R₁: üçüncü satır [0,0,4,2] olur.\n3. R₄←R₄−3R₁: dördüncü satır [0,2,−1,3] olur.\nŞimdi matris [[2,1,−1,3],[0,1,1,2],[0,0,4,2],[0,2,−1,3]].\n4. R₄←R₄−2R₂: dördüncü satır [0,0,−3,−1] olur.\n5. R₄←R₄+(3/4)R₃: dördüncü satır [0,0,0,1/2] olur.\nSonuç: A′=[[2,1,−1,3],[0,1,1,2],[0,0,4,2],[0,0,0,1/2]].\nBu bir üst üçgensel matristir ve her adım geçerli bir temel satır işlemidir."
    },
    {
      "id": "ueb08-a4-b-i",
      "page": 4,
      "exercise": "Aufgabe 4",
      "number": "4 b (i)",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Gegeben sei B ∈ ℂ³ˣ³:\nB = [[1+i,2−i,3],[2,4i,6+i],[3−i,6+i,9]].\n(i) Bringen Sie B mit Hilfe von elementaren Zeilenumformungen in Dreiecksform B′.",
      "turkish": "Karmaşık sayılı B matrisi:\nB = [[1+i,2−i,3],[2,4i,6+i],[3−i,6+i,9]].\n(i) Temel satır işlemleriyle B'yi üçgensel biçime B′ dönüştür.",
      "points": "Aufgabe 4b: 20 Punkte (i–ii zusammen)",
      "answerMode": "worked-solution",
      "solution": "B=[[1+i,2−i,3],[2,4i,6+i],[3−i,6+i,9]].\n1. İlk pivot 1+i≠0. R₂←R₂−(1−i)R₁ uygula; çünkü (1−i)(1+i)=2.\nYeni ikinci satır: [0,−1+7i,3+4i].\n2. R₃←R₃−(1−2i)R₁ uygula; çünkü (1−2i)(1+i)=3−i.\nYeni üçüncü satır: [0,6+6i,6+6i].\nAra matris: [[1+i,2−i,3],[0,−1+7i,3+4i],[0,6+6i,6+6i]].\n3. İkinci pivot −1+7i≠0. Altındaki 6+6i girişini yok etmek için\nλ=(6+6i)/(−1+7i)=(18−24i)/25 seç.\n4. R₃←R₃−λR₂ uygula. İkinci giriş 0 olur; üçüncü giriş (6+6i)−λ(3+4i)=6i.\nSonuç: B′=[[1+i,2−i,3],[0,−1+7i,3+4i],[0,0,6i]].\nBu üst üçgensel biçimdir. Farklı geçerli satır işlemleri farklı B′ biçimleri verebilir."
    },
    {
      "id": "ueb08-a4-b-ii",
      "page": 4,
      "exercise": "Aufgabe 4",
      "number": "4 b (ii)",
      "kind": "exercise",
      "star": false,
      "plus": false,
      "german": "Für B = [[1+i,2−i,3],[2,4i,6+i],[3−i,6+i,9]]:\n(ii) Schreiben Sie die Dreiecksform B′ als Produkt der in (i) verwendeten Umformungsmatrizen und der ursprünglichen Matrix B.\nBestimmen Sie konkrete U₁,…,Uₖ mit B′ = Uₖ · ··· · U₁ · B.",
      "turkish": "Aynı B matrisi için (i) şıkkında kullandığın her temel satır işleminin matrisini U₁,…,Uₖ olarak belirle ve elde ettiğin üçgensel B′ matrisini\nB′ = Uₖ · ··· · U₁ · B\nşeklinde yaz.",
      "points": "Aufgabe 4b: 20 Punkte (i–ii zusammen)",
      "answerMode": "worked-solution",
      "solution": "(i) şıkkında kullandığımız üç işlemin her biri soldan bir elementer matris çarpımıdır.\n1. R₂←R₂−(1−i)R₁ işlemi için\nU₁=[[1,0,0],[−1+i,1,0],[0,0,1]].\n2. R₃←R₃−(1−2i)R₁ işlemi için\nU₂=[[1,0,0],[0,1,0],[−1+2i,0,1]].\n3. λ=(18−24i)/25 olmak üzere R₃←R₃−λR₂ işlemi için\nU₃=[[1,0,0],[0,1,0],[0,(−18+24i)/25,1]].\n4. Matrisler her işlem sırasına göre soldan çarpılır: İlk uygulanan U₁ sağda, son uygulanan U₃ solda bulunur.\n5. Doğrudan çarpım kontrolü:\nU₁B=[[1+i,2−i,3],[0,−1+7i,3+4i],[3−i,6+i,9]].\nU₂U₁B=[[1+i,2−i,3],[0,−1+7i,3+4i],[0,6+6i,6+6i]].\nU₃U₂U₁B=[[1+i,2−i,3],[0,−1+7i,3+4i],[0,0,6i]].\nSonuç: B′=U₃·U₂·U₁·B. Burada k=3 ve U₁,U₂,U₃ somut olarak belirlenmiştir."
    }
  ],
  "onlySolvedAnswers": true
};})();
