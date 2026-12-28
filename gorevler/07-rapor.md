### Düzeltmeler
- [index.html:5](file:///Users/muratozturk/Desktop/KOÇLUK/index.html#L5) — `viewport-fit=cover` eksikti; iPhone `safe-area` boşlukları için eklendi (375, 430, 812×375).
- [src/stil.css:90](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L90) — `.demo-seridi` ve bağlantısında 44 px dokunma alanı ve yan `safe-area` eklendi (320–1180).
- [src/stil.css:124](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L124) — Üst/alt çubuk, ana içerik ve giriş alanına yan/alt `safe-area` ile alt menü metin kırpma eklendi (320–430, 812×375).
- [src/stil.css:66](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L66) — Uzun/boşluksuz ad, kaynak, deneme, ders, uyarı metinleri ve girdiler için `overflow-wrap: anywhere`, `min-width: 0`, `flex-wrap` ve `minmax(0, 1fr)` eklendi (320–1180).
- [src/ekranlar/OgrenciDetay.tsx:399](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/OgrenciDetay.tsx#L399) — 4 sütunlu ders tablosu `.tablo-sarici` içine alındı, dar dolgu eklendi (320, 360).
- [src/stil.css:2585](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L2585) — Dar ekranda sıkışan/taşan `.hafta-gezgin`, `.optik-hafta`, `.ozet-serit--uc`, `.ders-dugme` ve `.demo-ipucu__dugmeler` uyarlandı (320, 360, 375).
- [src/stil.css:2634](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L2634) — 768'de taşan üst menü sıkılaştırıldı, deneme tablosu geçişi 1024'e alındı, kartlarda 6'lı ders ızgarası ve 2 sütunlu deneme formu eklendi, 1024+'ta genişlik 1040 px oldu (768, 820, 1024, 1180).
- [src/ekranlar/CalismaFormu.tsx:531](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/CalismaFormu.tsx#L531), [Hedefim.tsx:191](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/Hedefim.tsx#L191), [Hesabim.tsx:140](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/Hesabim.tsx#L140), [OgrenciKitaplar.tsx:162](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/OgrenciKitaplar.tsx#L162) — Tek sütunda uzayan kısa form alanları `.iki-sutun` içine alındı (768–1180).
- [src/stil.css:2751](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css#L2751) — Kısa yükseklikte (`max-height: 480px`) üst/alt çubuklar `static` yapıldı (812×375, klavye açık).

### Dokunulmayanlar
- [OgrenciProgramSekmesi.tsx:922](file:///Users/muratozturk/Desktop/KOÇLUK/src/parcalar/OgrenciProgramSekmesi.tsx#L922) (`Okundu` zamanı) ve [OptikHafta.tsx:41](file:///Users/muratozturk/Desktop/KOÇLUK/src/parcalar/OptikHafta.tsx#L41) (kabarcık tarihi) yalnız `title` ile görünür; metin/tasarım kuralı nedeniyle değiştirilmedi.
- [Giris.tsx:73](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/Giris.tsx#L73) hata metni içi bağlantı satır içi olduğundan dokunulmadı.
