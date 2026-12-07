# Ödül Kodu (v1.0)

Satranç projesindeki **havai fişek, konfeti etkili parçacıklar ve rastgele kılığa giren 3B tavşan** sisteminin ortak sürümü.

## Başka bir projeye ekleme

Projenin index.html dosyasında, oyunun kendi JavaScript kodundan **önce**:

```html
<script src="../shared/odul-3d-loader.js?v=1.0"></script>
<script src="../shared/odul-tavsan-3d.js?v=1.0"></script>
<script src="../shared/odul-kodu.js?v=1.0"></script>
```

Her üç dosya da /projeler/shared/ klasöründedir. Göreli yolu, uygulamanın klasör derinliğine göre ayarlayın.

Başarı doğrulandıktan sonra:

```js
window.OdulKodu?.kutla();
```

Gerekirse etkin kutlamayı kapatmak için:

```js
window.OdulKodu?.temizle();
```

`kutla({sound:false})` ile müzik; `kutla({rabbit:false})` ile tavşan devre dışı bırakılabilir.

**Oyunun başarı koşulunu ödül kodu belirlemez.** Oyun yalnızca başarı kesinleştiğinde `kutla()` çağırmalıdır. Modül animasyonları bağımsız yönetir, aynı anda tekrarlayan kutlamaları engeller ve temizler.

3B tavşan Three.js kütüphanesini yalnızca kutlama sırasında indirir. İndirilemezse satrançtaki animasyonlu SVG tavşanı gösterilir. Tavşanın 3B kılıkları ve elindeki nesne her seferinde rastgele seçilir.

Kaynak: `chess/index.html`, `chess/three-loader.js`, `chess/rabbit3d.js` içerisindeki Igor kutlama sistemi. Satranç uygulamasının kendi çalışması değiştirilmedi.
