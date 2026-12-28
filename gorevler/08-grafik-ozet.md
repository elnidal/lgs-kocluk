# Görev 08: Grafikler, uyarılar, haftalık özet

Hesapların hepsi hazır: `src/analiz.ts` (uyarilar, haftalikToplam, dersDagilimi, konuTablosu, denemeEgilimi, agirlikliNet, topla, duzen, yuzde) ve `veri.analizler()`. **Ekranda yeniden hesap ya da eşik yazma, bunları çağır.**
Değiştirme: `src/analiz.ts`, `src/veri/`, `src/tarih.ts`, `src/ayar.ts`, `supabase/`, `testler/`. Yeni paket yok; grafikler elle yazılmış SVG/HTML. Mevcut sınıfları ve `src/stil.css` değişkenlerini kullan.

## Grafik kuralları (hepsi için)
- Her grafik **tek seri, tek renk**: `--gul`. Derslere ayrı renk verilmez, adları yazıyla durur. İki farklı ölçü (soru ve süre) aynı grafiğe konmaz.
- Yazılar `--kursun` ya da `--ikincil`; yazı grafik renginde olmaz. Izgara çizgisi ince, `--cizgi`.
- Sütun/çubuk en çok 24 px kalın, veri ucu 4 px yuvarlak, taban düz, aralarında en az 2 px boşluk. Çizgi 2 px, nokta en az 8 px, noktanın çevresinde 2 px beyaz halka.
- Eksen 0'dan başlar; yuvarlak sayılı 3-4 çizgi. Değeri her işarete yazma: en yüksek ve son değer yeter.
- Üzerine gelince, klavyeyle odaklanınca **ve dokununca** o işaretin değeri görünür (aynı yerde duran bir bilgi satırı; yüzen kutu ekran dışına taşar). Dokunma alanı işaretten geniş olur.
- Her grafiğin altında `<details>` "Tablo olarak gör". Grafikte `role="img"` ve özet `aria-label`; etkileşimli işaretler düğme ise `role="img"` içine koyma.
- Veri yoksa boş eksen değil, `BosDurum` ya da tek cümle.
- 320, 375, 768, 1024 px'te yana taşma yok. SVG yazısı küçülmesin: `viewBox` ile ölçekleme yerine HTML etiketler ya da ölçülen genişlik kullan; yazı en az 12 px.

## 1. `src/parcalar/Gelisim.tsx`
`Gelisim({ ogrenciId })`: son 8 haftayı (`veri.kayitlar(ogrenciId, haftaPazartesi(simdi) - 49 gün)`), denemeleri, dersleri, konuları yükler. Yükleniyor/hata/tekrar dene mevcut ekranlardaki gibi; öğrenci değişince geç gelen eski yanıt yazılmaz (`OgrenciProgramSekmesi` içindeki `istekRef` örneği). Bölümler sırayla:
1. **Haftalık soru** ve **Haftalık süre**: ayrı iki sütun grafiği (haftalikToplam). Etiket haftanın pazartesi günü. İçinde bulunulan hafta "bu hafta, sürüyor" diye belirtilir. Tablette yan yana.
2. **Çalışma takvimi**: 8 hafta × 7 gün optik form kabarcığı; çalışılan gün dolu, çalışılmayan boş, gelecek gün silik. Dokununca o günün soru ve süresi. Renk koyuluğu kullanma, yalnız dolu/boş.
3. **Ders dağılımı**: soru sayısına göre yatay çubuk, 6 ders kendi sırasıyla, yanında "120 soru · %72 doğru". Süre bilgi satırında.
4. **Deneme netleri**: çizgi; yalnız bütün derslerin girildiği denemeler, eskiden yeniye, eksen 0-90. Altında `denemeEgilimi` cümlesi (yoksa "Karşılaştırma için 6 genel deneme gerekli") ve son genel denemenin `agirlikliNet` değeri: "Ağırlıklı net 182,33 / 270" + "Türkçe, Matematik ve Fen 4, öteki dersler 1 katsayıyla. LGS puanı değildir."
5. **Konu doğruluğu**: konuTablosu; konu, ders, soru, doğru, doğruluk %. Telefonda kart/satır. İlk 10, "Tümünü göster". 40 sorudan az olan konu silik ve "az soru" notlu.

## 2. Yerler
- `/gelisim` (yalnız öğrenci, yeni `src/ekranlar/Gelisimim.tsx`), Bugün sayfasında Geçmiş bağlantısının yanına "Gelişimim". Alt menüye ekleme (5 öğe dolu). Öğrenci uyarı görmez, kendi grafiklerini görür.
- `OgrenciDetay`: 5. sekme "Gelişim" (`?bolum=gelisim`). Sekmeler 320 px'te sığmalı (gerekirse kaydırılır ya da iki satır).
- `OgrenciDetay` Durum sekmesinin en üstünde **Uyarılar**: `uyarilar(...)` listesi; başlık + altında `neden`. Kırmızı/sarı mevcut rozet renkleri, yanında yazıyla "Acil" / "Dikkat". Uyarı yoksa "Şu an uyarı yok."
- `OgretmenOgrenciler`: satırda mevcut sessizlik rozeti kalır; öteki uyarıların `baslik` değerleri küçük rozet olarak, en çok 2 + "+3". Sıralama: kırmızı, sonra uyarı sayısı çok olan, sonra ad. Üst satırdaki sayı "… öğrencide uyarı var". `veri.analizler()` hata verirse liste yine açılır, uyarılar yerine tek satır "Uyarılar yüklenemedi".

## 3. Haftalık özet: `src/ekranlar/HaftalikOzet.tsx`
Yollar: `/ogrenci/:id/ozet` (öğretmen, yönetici) ve `/ozet` (öğrencinin kendisi). `?hafta=YYYY-AA-GG` pazartesi; önceki/sonraki hafta düğmeleri, gelecek hafta yok, açılışta bu hafta. Geçersiz tarih bu haftaya döner.
Bir A4 sayfası: öğrenci adı, koç, hafta aralığı; soru, süre, çalışılan gün, doğruluk (yanında önceki hafta); ders tablosu; o haftanın görevleri (biten/toplam ve liste); o haftanın denemeleri ve netleri; o hafta bitirilen kitaplar; o haftanın koç notları; en altta koçun elle dolduracağı 3 boş satır "Koç notu". Uyarılar yalnız öğretmen görünümünde ekranda durur, **yazdırılmaz**.
"Yazdır / PDF" düğmesi `window.print()`. `@media print`: menü, demo şeridi, düğmeler gizli; beyaz zemin, siyaha yakın yazı, tek A4'e sığar, tablo satırı ikiye bölünmez.
Bağlantılar: OgrenciDetay başlığında "Haftalık özet", Gelişimim sayfasında "Haftalık özetim".

Türkçe metinler kısa ve sade, uzun tire yok. Tarayıcın yok; "denedim" deme. Rapor en çok 150 kelime: eklenen dosyalar ve emin olmadığın yerler.
