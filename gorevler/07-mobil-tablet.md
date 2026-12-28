# Görev 07: Telefon ve tablet uyumu

Bütün ekranları (`src/ekranlar/*`, `src/parcalar/*`, `src/stil.css`, `index.html`) şu genişliklerde satır satır incele: 320, 360, 375, 430 (telefon), 768 ve 820 (tablet dikey), 1024 ve 1180 (tablet yatay). Kesin sorunları **en küçük değişiklikle** düzelt.

Bak:
1. Yana kayma, taşan ya da kesilen metin (uzun ad, uzun kitap/deneme adı, uzun ders adı, boşluksuz uzun sözcük).
2. Dokunma alanı en az 44x44 px. Birbirine yapışık düğmeler.
3. Girdi yazısı en az 16 px (iPhone, küçük yazılı girdide sayfayı yakınlaştırır). Sayı alanlarında `inputMode="numeric"`.
4. Alt menünün içeriği ve form düğmelerini örtmesi; iPhone alt çubuğu (`env(safe-area-inset-bottom)`, `viewport-fit=cover`); klavye açıkken Kaydet düğmesine ulaşma.
5. Tablet: alt menü/üst menü geçişi, boşa giden geniş alan, tek sütunda gereksiz uzayan formlar, tablo/kart geçiş genişliği, 768-1024 arasında sıkışan deneme tablosu.
6. Yalnız fareyle (hover) görünen bilgi. Yatay tutulan telefon (812x375).

Kurallar: tasarımı, renkleri, metinleri ve davranışı değiştirme; yeni özellik ve paket yok. `src/veri/`, `src/tarih.ts`, `src/ayar.ts`, `supabase/`, `testler/` değişmez. Emin olmadığını düzeltme, rapora yaz. Tarayıcın yok; "ölçtüm" ya da "denedim" deme.
Rapor: en çok 200 kelime. Her düzeltme tek satır: dosya:satır, sorun, hangi genişlik.
