# Görev 09: Nasıl kullanılır videosu

Öğrenci ve öğretmenin siteyi nasıl kullandığını **örnek üzerinden** gösteren, sesli ve yazılı bir video. 1920x1080, 2-3 dakika. Kaydı Claude çalıştıracak; sen senaryoyu ve kodu yazıyorsun. Yalnız `tanitim/` klasörüne yaz, `src/`, `package.json` ve başka hiçbir dosyaya dokunma.

## Hikâye (tek örnek, baştan sona)
Örnek Öğretmen ile Örnek Öğrenci 1. Yalnız deneme sürümü, gerçek ad yok.
1. **Açılış** (6-8 sn): adres ve bir cümle: ne işe yarar.
2. **Öğrenci, telefonda:** giriş (deneme düğmesi) → Bugün: görevler, birini "yaptım" işaretle → Çalışma ekle: ders, konu, soru sayısı, süre, doğru/yanlış gir, kaydet, listede gör → Denemeler: yeni deneme ekle, netin kendiliğinden çıktığını göster → Kitaplar → Hedefim → Gelişimim grafikleri.
3. **Öğretmen, tablette:** giriş → Öğrencilerim: uyarılar ne demek, 7 kabarcık ne demek → bir öğrenciye gir, Durum → görev ver → not yaz → Gelişim → Haftalık özet ve Yazdır düğmesi (basma).
4. **Kapanış** (6-8 sn): öğrenci için tek cümle (her akşam gir), öğretmen için tek cümle (haftada bir uyarılara ve özete bak).

Anlatım: sen diliyle, kısa, sade Türkçe; uzun tire yok; sahne başına en çok 2 cümle. Ekranda ne yapılıyorsa onu söyle, öv(ün)me. Düğme adlarını koddakiyle birebir kullan.

## Dosyalar
**`tanitim/sahne.html`** Kayıt sahnesi. Vite geliştirme sunucusunda `/tanitim/sahne.html` olarak açılır. İçinde aynı siteyi gösteren `<iframe>` (X-Frame engeli geliştirme sunucusunda yok), yanında sahne başlığı ve altyazı.
- Telefon düzeni: iframe 390x844, tablet düzeni: iframe 1024x768; `transform: scale` ile büyüt, ikisi de 1920x1080 içinde tam görünür ve altyazıyla çakışmaz.
- Görünüm sitenin dili: `src/stil.css` içindeki renkler, `--hiza` siyah işaret şeridi, optik kabarcık. Bölüm göstergesi: "Öğrenci" ve "Öğretmen" iki kabarcık, etkin olan dolu. Süs ekleme. Yazı en az 34 px.
- Yapay imleç: dokunulan yere giden yuvarlak nokta ve basınca küçük halka.
- Açılış ve kapanış için iframe'siz tam ekran yazı düzeni.

**`tanitim/senaryo.mjs`** `export const sahneler = [{ id, bolum, baslik, anlatim, duzen: 'yazi'|'telefon'|'tablet', adimlar: async (s) => {…} }]`. `s` yardımcıları: `s.git(yol)`, `s.bas(secici)`, `s.yaz(secici, metin)`, `s.sec(secici, deger)`, `s.goster(secici)` (yumuşak kaydırıp ortala), `s.bekle(ms)`. Seçiciler Playwright seçicisidir; **her birini `src/ekranlar` ve `src/parcalar` içinden okuyarak doğrula**, tahmin etme. Aynı metin iki yerde geçiyorsa kapsamı daralt. Öğrenciden öğretmene geçerken `s.git('/giris?demo')` öncesi çıkış gerekiyorsa Hesabım'daki çıkış düğmesini kullan (kayda girmeyebilir: sahnede `gizliHazirlik: async (s) => {}` alanı).

**`tanitim/kaydet.mjs`** Node ile çalışır: `node tanitim/kaydet.mjs [--sahne id]`.
- Yalnız `playwright-core` (Claude ayrı klasörden verecek: `createRequire(process.env.PW_KLASOR + '/')`), kurulu Chrome: `channel: 'chrome'`, headless. Taban adres `http://localhost:5199`.
- Önce her sahnenin sesi: `say -v Yelda -r 175 -o <dosya>.aiff "<anlatim>"`, süresi `ffprobe` ile. Sahne, ses + 0,6 sn'den kısa sürmez.
- Görüntü: CDP `Page.startScreencast` (jpeg, kalite 92) kareleri zaman damgasıyla diske; her sahne ayrı. `Page.screencastFrameAck` gönder. Kare gelmeyen durağan anlarda önceki kare sürer. ffmpeg concat ile sabit 30 fps, H.264 (`yuv420p`, crf 18).
- Ses sahnenin başına konur, sahneler sırayla birleşir, ses `loudnorm`. Çıktı `tanitim/cikti/nasil-kullanilir.mp4` (`+faststart`) ve `tanitim/cikti/altyazi.srt`. Ara dosyalar `tanitim/cikti/ara/`.
- Bir adım 8 sn içinde öğeyi bulamazsa sahne id'si, adım ve seçiciyle açıkça hata verip dur; hatayı yutma. Komutlar `execFile` ile (kabuk metni birleştirme yok). ffmpeg'de `drawtext` ve `subtitles` YOK; yazılar yalnız sahne.html'den gelir.

Terminal/komut aracını HİÇ kullanma; bir şeyi çalıştırdığını ya da izlediğini söyleme. Raporunu `gorevler/09-rapor.md` dosyasına yaz, en çok 120 kelime: dosyalar ve emin olmadığın seçiciler.
