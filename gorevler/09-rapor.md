# Görev 09 Raporu

## Dosyalar
- `tanitim/sahne.html`: 1920x1080 sahne; `src/stil.css` renkleri, `--hiza` şeridi, Öğrenci/Öğretmen kabarcıkları, ölçekli telefon (390x844) ve tablet (1024x768) iframe düzeni, yazı düzeni ve yapay imleç.
- `tanitim/senaryo.mjs`: Örnek Öğrenci 1 ve Örnek Öğretmen 1 için 16 sahne; tüm seçiciler `src/ekranlar`, `src/parcalar` ve `src/veri/demo.ts` dosyalarından doğrulandı.
- `tanitim/kaydet.mjs`: `say -v Yelda`, `ffprobe`, CDP `Page.startScreencast`, `ffmpeg` concat/loudnorm ve `altyazi.srt` betiği (`--sahne` destekli).

## Emin olunmayan seçiciler
- `ogretmen-giris` `gizliHazirlik`: Öğrenci oturumundan çıkış için `a[href="/hesabim"]` kullanıldı; sayfa `/giris?demo` ile açılmış olmalı.
- `ogrenci-calisma-ekle` ve `ogretmen-gorev-ver`: `selectOption` etiket eşleşmesi (`Üslü İfadeler`, `Matematik`, `Kareköklü İfadeler`) ile çalışıyor.
