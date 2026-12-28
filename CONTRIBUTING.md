# Birlikte geliştirelim

Kod yazmak şart değil. Konu listesini kontrol etmek, bir hatayı anlatmak ya da kılavuz yazmak da katkıdır: [yeni issue aç](https://github.com/elnidal/lgs-kocluk/issues/new).

## Üç kural

1. **Gerçek öğrenci bilgisi depoya girmez.** Ad, şifre, ekran görüntüsü, dışa aktarılmış dosya: koda, issue'ya, PR'a ya da yapay zekâ aracına konmaz. Görüntüyü deneme sürümünden al.
2. **Gizli anahtar depoya girmez.** `src/ayar.ts` içindeki `sb_publishable_…` herkese açık değerdir. `secret` ya da `service_role` anahtarı hiçbir dosyaya yazılmaz.
3. **`main` dalına doğrudan gönderme.** `main`'e giren her şey birkaç dakika içinde canlıya çıkar.

## Bir değişiklik nasıl canlıya çıkar

1. Bir [issue](https://github.com/elnidal/lgs-kocluk/issues) seç, altına "ben alıyorum" yaz.
2. Kendi dalını aç:
   ```bash
   git switch main
   git pull
   git switch -c excel-aktarma
   ```
3. `npm run demo` ile çalışarak değişikliği yap. Bir PR'da tek iş olsun.
4. Kontrol et:
   ```bash
   npm test
   npm run build
   ```
5. Gönder ve PR aç:
   ```bash
   git push -u origin excel-aktarma
   ```
   GitHub'ın gösterdiği **Compare & pull request** düğmesine bas, şablonu doldur.
6. **Kontrol** işareti yeşil olunca Murat bakar ve birleştirir. Site kendiliğinden güncellenir.

Terminal kullanmıyorsan: GitHub'da dosyayı aç, kalem simgesine bas, düzenle, **Propose changes** de. Aynı yola girer.

### Neden birleştirmeyi Murat yapıyor?

Vercel'in ücretsiz planı, gizli depoda yalnız hesap sahibinin commit'ini yayımlar. Bu yüzden:
- PR'lar **Create a merge commit** ile ve Murat'ın hesabından birleştirilir. Başkası birleştirirse kod `main`'e girer ama site güncellenmez.
- Senin PR'ındaki Vercel işareti kırmızı olabilir, önemli değil. **Kontrol** işaretine bak.

Birleşen bir şey siteyi bozarsa Murat, Vercel panelinde bir önceki yayını **Instant Rollback** ile geri getirir. Sonra PR'daki **Revert** düğmesiyle kod da geri alınır.

## Dikkat isteyen yerler

**Veritabanı (`supabase/migrations/`)**
- Var olan dosyayı değiştirme; sıradaki numarayla yeni dosya ekle (`0007_…sql`).
- SQL canlıya **kendiliğinden gitmez**, Murat Supabase panelinden yükler. PR'a "SQL var" yaz: önce SQL yüklenir, sonra PR birleşir. Tersi olursa site bozulur.
- Yeni tabloya izin kendiliğinden gelmez. `enable row level security`, `grant` ve politika yaz; `testler/yetki.test.ts`'e "başkası göremez" testi ekle.

**Veri sözleşmesi (`src/veri/arayuz.ts`)**
- Yeni bir işlev eklersen hem `supabase.ts` hem `demo.ts` içinde yaz.

**Uyarı kuralları (`src/analiz.ts`)**
- Aynı hesap SQL'de de var (`ogrenci_analiz`). Birini değiştirirsen ötekini de değiştir; `testler/analiz-sql.test.ts` farkı yakalar. Yalnız `ESIK` sayılarını değiştirmek SQL istemez. Tek istisna `zayifKonuSoru`: 40'ın altına inecekse SQL de değişmeli.

**Ekranlar**
- Önce telefon: 320 ve 375 px genişlikte bak, yana kayma olmasın. Düğmeler en az 44 px, girdi yazısı en az 16 px.
- Metinler kısa ve sade Türkçe. Renkler `src/stil.css` başındaki değişkenlerden.

## Yapay zekâ ile çalışıyorsan

Claude, Antigravity ya da başka bir araca önce bu dosyayı ve `YOL-HARITASI.md`'yi okut. Çıkan kodu kendin oku ve deneme sürümünde dene; PR'ı açan sensin. `gorevler/` klasöründeki tarifler, önceki işlerin nasıl istendiğine örnektir.
