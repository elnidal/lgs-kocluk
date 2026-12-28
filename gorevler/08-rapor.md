Eklenen dosyalar:
- [UyariListesi.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/parcalar/UyariListesi.tsx): Acil/Dikkat rozetli ortak uyarı listesi.
- [Gelisim.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/parcalar/Gelisim.tsx): Haftalık soru ve süre sütun grafikleri, 8x7 çalışma takvimi, ders dağılımı yatay çubukları, 0-90 genel deneme çizgi grafiği ve konu doğruluğu.
- [Gelisimim.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/Gelisimim.tsx): Öğrenci `/gelisim` sayfası ve "Haftalık özetim" bağlantısı.
- [HaftalikOzet.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/HaftalikOzet.tsx): `/ozet` ve `/ogrenci/:id/ozet` A4 haftalık özet sayfası.

Güncellenen dosyalar:
- [App.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/App.tsx), [OgrenciBugun.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/OgrenciBugun.tsx), [OgrenciDetay.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/OgrenciDetay.tsx), [OgretmenOgrenciler.tsx](file:///Users/muratozturk/Desktop/KOÇLUK/src/ekranlar/OgretmenOgrenciler.tsx), [stil.css](file:///Users/muratozturk/Desktop/KOÇLUK/src/stil.css).

Emin olmadığım yerler:
- Terminal kullanılmadığı için `tsc` ve `vite build` çalıştırılmadı.
- 320 px ekranda haftalık süre grafiğinde en yüksek ve son sütun yan yana gelirse uzun süre etiketleri birbirine yaklaşabilir.
- Çok fazla görev veya koç notu olan bir haftada A4 yazdırma çıktısı ikinci sayfaya taşabilir; yazdırma önizlemesinde kontrol gerekir.
