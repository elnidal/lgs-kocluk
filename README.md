# LGS Koçluk Takip

26 sekizinci sınıf öğrencisi ve 7 öğretmen için kapalı, ücretsiz ve gelirsiz koçluk takip sistemi. Öğrenci çalışmasını girer, koçu görev ve not verir, sistem aksayanı gösterir.

- **Site:** https://lgs.dersdinliyorum.com
- **Deneme sürümü (uydurma veri, şifre gerekmez):** https://lgs.dersdinliyorum.com/giris?demo
- **Tanıtım videosu:** https://lgs.dersdinliyorum.com/nasil-kullanilir

### Deneme hesapları

| Rol | Kullanıcı adı | Şifre |
|---|---|---|
| Yönetici | `yonetici` | `deneme123` |
| Öğretmen | `ogretmen1` | `deneme123` |
| Öğrenci | `ogrenci1` | `deneme123` |

Yalnız deneme sürümünde çalışır (üstte sarı şerit görünür). İstediğini ekle, sil, boz: veriler uydurmadır, kimseyi etkilemez ve sayfa yenilenince başa döner. Gerçek sitenin yönetici şifresi paylaşılmaz, çünkü orada gerçek öğrencilerin bilgisi var.

## Hemen çalıştır

Node.js 22.12 ya da üstü gerekir.

```bash
npm install
npm run demo
```

Terminalde çıkan adresi aç, **Öğrenci**, **Öğretmen** ya da **Yönetici** düğmesine bas. Hesap, anahtar ya da `.env` dosyası gerekmez.

> `npm run dev` **gerçek veritabanına** bağlanır. Geliştirirken `npm run demo` kullan.

Katkı vermek için: [CONTRIBUTING.md](CONTRIBUTING.md)

Yedek alma ve geri dönüş: [docs/yedek.md](docs/yedek.md)

## Neler yaptık

| Aşama | İçinde ne var |
|---|---|
| **1. Çekirdek** | Giriş, üç rol (öğrenci, öğretmen, yönetici), günlük çalışma kaydı, öğretmen listesi, hesap açma ve şifre sıfırlama |
| **2. Koçluk** | Görev, haftalık program, geçen haftayı kopyalama, koç notu, "yaptım" işareti |
| **3. Deneme ve kitap** | Deneme çizelgesi, otomatik net, kitap ilerlemesi, Hedefim sayfası ve günün sözü |
| **4. Grafik ve analiz** | Haftalık grafikler, çalışma takvimi, konu doğruluğu, öğretmene otomatik uyarılar, yazdırılabilir haftalık özet |
| **Ek** | Telefon ve tablet uyumu, "çalışmanı girdin mi?" hatırlatması |

## Neler yapacağız

Güncel liste: [Issues](https://github.com/elnidal/lgs-kocluk/issues). Birini üstlenmeden önce altına yaz ki aynı işi iki kişi yapmasın.

1. **Pilot:** gerçek hesaplarla uçtan uca deneme, sonra 3-4 öğrenciyle bir hafta. Gerçek hesaplarla akış henüz denenmedi.
2. **Aşama 5:** yedek ve geri dönüş, Excel'e aktarma, öğrenci ve öğretmen için kısa kılavuz.
3. **Öğretmen gözü gereken işler:** konu listesinin onayı, soru sayılarının 2027 kılavuzuyla kontrolü, uyarı eşiklerinin ayarı.
4. **Güvenlik:** bilinen iki küçük açığın kapatılması.
5. **Fikir:** site kapalıyken de gelen telefon bildirimi.

Amaç, kurallar ve ayrıntılı plan: [YOL-HARITASI.md](YOL-HARITASI.md)

**Bilerek yapmadıklarımız:** tahmini LGS puanı (yanıltır), öğrenciler arası sıralama, ücretli yapay zekâ.

## Nasıl çalışıyor

React + TypeScript + Vite, veritabanı ve giriş Supabase'de, yayın Vercel'de.

| Yer | Ne işe yarar |
|---|---|
| `src/ekranlar/` | Sayfalar |
| `src/parcalar/` | Sayfaların ortak parçaları |
| `src/analiz.ts` | Uyarı kuralları ve eşikleri (`ESIK`) |
| `src/veri/arayuz.ts` | Ekranların veriye ulaştığı tek sözleşme |
| `src/veri/supabase.ts`, `src/veri/demo.ts` | Sözleşmenin gerçek ve uydurma veriyle çalışan iki hali |
| `src/stil.css` | Bütün görünüm; renkler en üstte |
| `supabase/migrations/` | Veritabanı tabloları ve yetkileri, sırayla |
| `supabase/functions/hesap/` | Hesap açma ve şifre sıfırlama |
| `testler/` | Otomatik testler |

**Yetki veritabanında durur, ekranda değil.** Öğrenci yalnız kendini görür. Öğretmen herkesi görür ama yalnız kendi öğrencisine yazar. Bunu `testler/yetki.test.ts` korur.
