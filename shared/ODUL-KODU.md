# Ödül Çerçevesi (v1.8)

Bütün eğitim uygulamaları için tek ödül kütüphanesi. Satranç, Pergel Oyunu (2B/3B) ve Dik ve Paralel Çizme uygulamasının gömülü pergel sayfası aynı dosyaları kullanır.

## Ödüller

- Dans eden 3B tavşan: farklı kostümler ve elindeki nesneler.
- Araba: farklı renklerde spor otomobil, motor sesi, sırayla inip birlikte dans eden iki tavşan.
- Kardan adam: farklı dekorlar, şerit atkı ve 200 hızlı kar tanesi.
- Pervaneli uçak: motor sesi, paraşütlü paket; kutudan güller, şekerler, konfeti, tavşan veya altın yüzük çıkar.
- Anime karakteri: kullanıcının gönderdiği özgün WebP portresi, belirip hafifçe süzülür. WebGL gerekmez.

Yalnızca seçili ana ödüller karıştırılmış torbadan eşit sıklıkta seçilir. Birden fazla ödül işaretliyse art arda aynı ödül gelmez; yalnızca bir ödül işaretliyse her seferinde o gelir. Uçağın beş kutu içeriği de ayrı bir karıştırılmış torbadan seçilir.

## Ekleme

Uygulamanın kendi JavaScript kodundan önce:

```html
<script src="../shared/odul-3d-loader.js?v=1.0"></script>
<script src="../shared/odul-tavsan-3d.js?v=3.16.0"></script>
<script src="../shared/odul-kodu.js?v=1.8"></script>
```

Uygulamanın klasör derinliğine göre göreli yolu ayarlayın. Ödüle ilişkin bütün görseller, animasyonlar, motor sesleri ve tercihler ortak modülde kalmalıdır.

```js
OdulKodu.kutla();                       // Rastgele ödül
OdulKodu.kutla({reward:"rabbit"});      // Dans eden tavşan
OdulKodu.kutla({reward:"car"});         // Araba
OdulKodu.kutla({reward:"snow"});        // Kardan adam
OdulKodu.kutla({reward:"plane"});       // Uçak ve hediye
OdulKodu.kutla({reward:"anime"});       // 2B anime karakteri
OdulKodu.temizle();                     // Aktif ödülü ve sesi kapat
```

`sound:false` veya `rabbit:false` ile tek kutlamanın ilgili özelliği kapatılır. Kendi kullanıcı arayüzü bulunan uygulamalar `controls:false`, `getPreferences()`, `setPreferences({sound:true,rabbit:true})` ve gerekirse `soundAllowed:()=>uygulamaSesiAcik` kullanabilir. Ses ve karakter tercihleri aynı site içindeki uygulamalarda ortaktır.

3B motor yalnızca gereken zamanda yüklenir. WebGL kullanılamadığında yalnızca bağımsız tavşan ödülü seçilmişse SVG tavşan gösterilir; diğer ödüllerin yerine işaretsiz bir ödül gösterilmez. Azaltılmış hareket tercihi desteklenir. Başarı koşulu uygulamanın kendisine aittir.

[Ödülleri ayrı ayrı dene](odul-testi.html).

Ses ilk kullanıcı etkileşiminde açılan ortak Web Audio bağlamıyla yönetilir. Kutlama MP3 dosyası onarıldı; gerekirse kısa sentezlenmiş kutlama sesi kullanılır. Test sayfasında Ses kutusu sürekli görünür.

## Ödül seçim kutuları

Ses, Kardan Adam, Tavşan, Araba, Uçak ve Anime karakteri birbirinden bağımsız ayarlanır. Tavşan kutusu bağımsız dans eden tavşanı belirler; araba ve uçaktaki karakterler o sahnelerin parçasıdır. Beşi de kapalıysa karakter ödülü gösterilmez; ses ve havai fişek ayrı çalışabilir.

```js
OdulKodu.setPreferences({snow:true,rabbit:false,car:true,plane:false,anime:false});
OdulKodu.enabledRewards(); // ["snow","car"]
OdulKodu.mountControls(document.getElementById("rewardSettings"));
```
