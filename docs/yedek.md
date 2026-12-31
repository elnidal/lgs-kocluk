# Yedek alma ve geri dönüş

Supabase ücretsiz planında otomatik yedek yok. Yedeği Murat kendi Mac'inde alır.

**Yedek gerçek öğrenci verisi ve şifre özetleri içerir.** `~/LGS-Kocluk-Yedek` klasöründe durur. Bu klasör depoya, issue'ya, sohbete ya da yapay zekâ araçlarına verilmez.

## İlk kurulum (bir kez)

1. Supabase > Project Settings > Database > "Reset database password" ile yeni şifre oluştur. Site bu şifreyi kullanmaz, etkilenmez.
2. Şifreyi Mac'in Anahtar Zinciri'ne kaydet (yazarken görünmez, iki kez sorar):

   ```bash
   security add-generic-password -U -a lgs -s lgs-kocluk-db -w
   ```

3. Fotoğraf/PDF ekleri de yedeklensin istersen: Supabase > Project Settings > API Keys > "Secret keys" altındaki anahtarı aynı yolla kaydet. Bu anahtar bütün veriye erişir; başka hiçbir yere yazılmaz.

   ```bash
   security add-generic-password -U -a lgs -s lgs-kocluk-secret -w
   ```

## Yedek al

```bash
npm run yedek
```

Haftada bir ve veritabanını değiştiren her işten önce çalıştır. Komut yedeği alır, sonra bilgisayarın içinde geçici bir veritabanına yükleyip dener. En sonda **"TAMAM: yedek geri yüklenebiliyor."** yazmalı. Son yedeği yeniden denemek için `npm run yedek:dene`.

Eski yedekler kendiliğinden silinmez.

## Geri dönüş gerekirse

Canlı veritabanına tek komutla yükleme bilerek yok: yanlışlıkla çalışırsa yeni kayıtları ezer.

- **Birkaç kayıt silindiyse:** `veri.sql` içindeki ilgili `INSERT` satırları Supabase SQL Editor'da çalıştırılır. Önce hesap (`auth.users`, `auth.identities`, `profiller`), sonra ona bağlı kayıtlar.
- **Her şey gittiyse:** yeni projede `supabase/migrations` dosyaları sırayla çalıştırılır. Sonra `araclar/yedek.mjs` içindeki `dene` adımlarının aynısı uygulanır: `public` tabloları boşalt, `session_replication_role = replica`, `veri.sql`, `reset all`. `auth-tablo.sql` yeni projeye yüklenmez, yalnız deneme içindir. `ekler/` klasöründeki dosyalar aynı adlarla `ekler` kovasına yüklenir, `hesap` işlevi yeniden kurulur, `src/ayar.ts` yeni adrese çevrilir.
