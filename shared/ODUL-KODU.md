# Ödül Çerçevesi (v1.3)

Havai fişek, konfeti etkili parçacıklar ve rastgele kılığa giren 3B tavşanın ortak sistemi. Yeni: tavşan açık kokpitli, pervaneli bir uçakla gelir; paraşütle hediye bırakır, kutu yere inince kapağı açılır ve 26 üç boyutlu gül fışkırır.

## Başka bir projeye ekleme

Projenin index.html dosyasında, oyunun kendi JavaScript kodundan önce:

```html
<script src="../shared/odul-3d-loader.js?v=1.0"></script>
<script src="../shared/odul-tavsan-3d.js?v=3.12.0"></script>
<script src="../shared/odul-kodu.js?v=1.3"></script>
```

Her üç dosya da /projeler/shared/ klasöründedir. Göreli yolu uygulamanın klasör derinliğine göre ayarlayın.

Başarı doğrulandıktan sonra:

```js
window.OdulKodu?.kutla();                   // Rastgele: iki dans, bir uçak
window.OdulKodu?.kutla({reward:"plane"});   // Doğrudan uçak
window.OdulKodu?.kutla({reward:"rabbit"});  // Doğrudan dans
window.OdulKodu?.temizle();                 // Animasyonu kapat
```

`kutla({sound:false})` ile müzik; `kutla({rabbit:false})` ile karakter animasyonu devre dışı bırakılabilir. Kullanıcının ses ve tavşan tercihleri sayfalar arasında korunur.

**Oyunun başarı koşulunu ödül kodu belirlemez.** Oyun yalnızca başarı kesinleştiğinde kutla() çağırmalıdır. 3B model Three.js kütüphanesini yalnızca kutlama sırasında indirir. İndirilemezse animasyonlu SVG tavşanı gösterilir. İşletim sisteminde azaltılmış hareket etkinse karakter animasyonu atlanır.

Uçağı doğrudan denemek için: [odul-testi.html](odul-testi.html).

Not: Satranç projesinin bağımsız kutlama kodu bu ortak modülden ayrıdır.
