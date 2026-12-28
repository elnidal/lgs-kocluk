# Görev 04: Hedefim sayfası ve motivasyon

Önce oku: `src/veri/arayuz.ts` (Hedef), `src/ayar.ts` (LGS_TARIHI), `src/tarih.ts`, `src/App.tsx`, `src/parcalar/*`, `src/ekranlar/OgrenciBugun.tsx`, `src/ekranlar/OgrenciDetay.tsx`, `src/veri/demo.ts`, `src/stil.css`, `gorevler/01-ekranlar.md` (Görünüm bölümü geçerli).
`arayuz.ts`, `supabase.ts`, `ayar.ts`, `supabase/`, `testler/` değişmez. Yeni paket yok. Komut çalıştırma.

1. `demo.ts`: `hedef` ve `hedefKaydet` ekle; aynı yetki kuralları. Öğrencilerin yarısında uydurma hedef olsun ("Örnek Fen Lisesi" gibi), ogrenci1'de dolu, ogrenci2'de boş.
2. `src/ekranlar/Hedefim.tsx`, yol `/hedefim`, yalnız öğrenci; alt menüde "Hedefim" (4 sekme: Bugün, Hedefim, Geçmiş, Hesabım; 375 px'e sığmalı).
   - Üstte LGS'ye kalan gün (LGS_TARIHI, Türkiye günü; sınav günü "Bugün LGS", geçince sayaç görünmez).
   - Okuma hâli: hayali büyük yazıyla, istediği lise, hedef puan, kendine sözü. "Düzenle" ile form.
   - Form: "Hayalim ne?" (300), "Hangi liseyi istiyorum?" (120), "Hedef puanım" (100-500, virgül de kabul, en çok 2 ondalık), "Kendime sözüm" (200). Hepsi isteğe bağlı, hepsi boşsa kaydetme. Kaydederken kilit, hata Kaydet düğmesinin yanında, yazılan kaybolmaz.
   - Boş hâl: davet eden kısa metin ve "Hedefimi yaz".
   - "Koçun ve öğretmenlerin bu sayfayı görebilir." notu açıkça yazsın.
3. `OgrenciBugun.tsx`: üstte tek satırlık küçük hedef şeridi: lise ya da hayal + LGS'ye kalan gün, `/hedefim` bağlantısı; hedef yoksa "Hedefini yaz". Altında tek motivasyon cümlesi: yalnız öğrencinin kendi verisinden (üst üste çalıştığı gün sayısı, bu hafta toplam soru). Hedef yüklenemezse Bugün ekranı bozulmasın, şerit gizlensin.
4. `OgrenciDetay.tsx`: koç için salt okunur "Hedefi" bölümü.

Dil: sıcak, kısa, "sen". Suçlama, kıyas, korku, "puanın yetmez" türü söz ve tahmini puan yok. Çalışmadığı günde de kırıcı olma ("Bugün küçük bir adım yeter").
Rapor: en çok 100 kelime.
