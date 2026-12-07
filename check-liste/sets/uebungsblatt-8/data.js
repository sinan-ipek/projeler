/* Übungsblatt 8 — Mathematik für Informatik 1, 07.12.2026.
   Source: user-provided uebung08.pdf (2 pages).
   4 Aufgaben, 9 question cards. Questions in German and Turkish.
   No solution key provided; solution buttons intentionally hidden.
   Deadline: 14.12.2026 10:00. */
(function(){'use strict';window.CHECKLIST_PACK={
  "id": "tu-dortmund-mafi1-uebungsblatt-08-2026",
  "title": "Übungsblatt 8 · Mathematik für Informatik 1 · TU Dortmund · 07.12.2026",
  "hideSolutions": true,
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
      "points": "14 Punkte"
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
      "points": "2 Punkte"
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
      "points": "16 Punkte"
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
      "points": "14 Punkte"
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
      "points": "14 Punkte"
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
      "points": "10 Punkte"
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
      "points": "10 Punkte"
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
      "points": "Aufgabe 4b: 20 Punkte (i–ii zusammen)"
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
      "points": "Aufgabe 4b: 20 Punkte (i–ii zusammen)"
    }
  ]
};})();
