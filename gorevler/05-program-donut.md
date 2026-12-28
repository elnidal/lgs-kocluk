# Görev 05: Görev, haftalık program ve dönüt ekranları

Önce oku: `src/veri/arayuz.ts` (Gorev, YeniGorev, Donut), `src/App.tsx`, `src/parcalar/*`, `src/ekranlar/*`, `src/yardimcilar.ts`, `src/tarih.ts`, `src/veri/demo.ts`, `src/stil.css`, `gorevler/01-ekranlar.md` (Görünüm bölümü geçerli).
`arayuz.ts`, `supabase.ts`, `ayar.ts`, `tarih.ts`, `supabase/`, `testler/` değişmez. Yeni paket yok.

1. **`demo.ts`:** yeni işlevler + `ogrenci_ozet` görev sayıları. Yetki: yazan yalnız öğrencinin koçu ya da yönetici; başka öğretmen görür, yazamaz; işaretleme ve okundu yalnız öğrencinin; dönütü yalnız yazan siler. `gorevEkle` ya hepsini ekler ya hiçbirini. Uydurma veri: öğrencilerin çoğuna bu hafta ve geçen hafta 5-8 görev, bir kısmı bitmiş; birkaç dönüt, ogrenci1'de bir okunmamış.
2. **Öğrenci / Bugün:** "Bugünün görevleri" bölümü, hedef şeridinin hemen altında, "Çalışma ekle"den önce. Satır: "yaptım" optik kabarcığı (dokununca dolar, tekrar dokununca geri alınır, istek sürerken kilitli), başlık, ders · konu, hedef soru/dk, açıklama. Dünden geriye 7 günün bitmemiş görevleri "Bekleyen görevler" adıyla kapalı açılır bölümde. Okunmamış dönüt varsa üstte "Koçundan yeni not var" bağlantısı.
3. **Öğrenci / Program:** yeni yol `/program`, alt menüde "Program". Pazartesi-pazar 7 gün, önceki/sonraki hafta, haftanın "x / y görev" özeti, işaretleme burada da olur. Altında "Koçumun notları": yeniden eskiye; ekranda gösterilen okunmamış not okundu yapılır ama o açılışta "Yeni" etiketi kalır. Alt menü 5 sekme olur: Bugün, Program, Hedefim, Geçmiş, Hesabım; 375 px'e sığmalı, yazı en az 11 px, alan en az 44 px.
4. **Öğretmen / Öğrenci sayfası** (`OgrenciDetay.tsx`): üstte iki sekme "Durum" (bugünkü içerik) ve "Program ve notlar" (`?bolum=program`).
   - Haftalık program: 7 gün, hafta ileri/geri, her günde görevler ve "Görev ekle". Görev formu: gün, ders (isteğe bağlı), konu (ders seçilince), başlık (zorunlu; ders+konu seçilip başlık boşsa konu adıyla dolar, elle yazılan ezilmez), hedef soru, hedef dk, açıklama. Düzenle; onaylı sil.
   - "Geçen haftayı kopyala": gösterilen haftanın önceki haftasındaki görevleri 7 gün kaydırıp ekler, bitti bilgisi taşınmaz. Önce "n görev eklenecek" onayı; bu haftada görev varsa onayda bunu söyler. Çift basmada iki kez eklemez.
   - "Başka öğrencilere de ver" (görev eklerken): öğretmen yalnız kendi öğrencilerini, yönetici hepsini işaretler.
   - Notlar: metin alanı (2000), "Notu gönder", liste, okundu/okunmadı bilgisi, yalnız kendi yazdığını onaylı sil.
   - Koçu olmayan öğretmen her şeyi salt okunur görür: "Görev ve not yazmayı yalnız koçu yapabilir."
5. **Öğretmen listesi:** satıra "görev x / y" ekle (görev yoksa "görev yok"); telefonda taşmasın.

Ortak görev satırını tek parçada yap (`src/parcalar/GorevSatiri.tsx`), hafta hesabını `yardimcilar.ts`'e koy (pazartesi başlar, `tarih.ts` ile; Date yerel saatine güvenme). Hata mesajı basılan düğmenin yanında çıkar, yazılan metin kaybolmaz. Suçlayan dil yok: "yapılmadı" değil "bekliyor".
Rapor: en çok 120 kelime.
