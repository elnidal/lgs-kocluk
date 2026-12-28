# Devir: LGS Koçluk Takip

Güncelleme 2026-12-28 11:50 · dal `main` · son commit `2259566`

## Buradan başla
`docs/handoffs/2026-12-28-lgs-kocluk.md dosyasını oku ve "Kalan işler" 1. adımdan devam et.`

## Hedef
26 öğrenci ve 7 öğretmen için kapalı LGS koçluk takibi. Ayrıntı: `YOL-HARITASI.md`.

## Yapılanlar
- Aşama 1 ve Hedefim sayfası: `e2cba55` (GitHub'a gönderildi, gizli depo `elnidal/lgs-kocluk`)
- Aşama 2 (görev, haftalık program, koç notları): `2259566`, yayında; ekran tarifi `gorevler/05-program-donut.md`
- Yayın: https://lgs-kocluk-six.vercel.app (Vercel `elnidals-projects/lgs-kocluk`); uydurma veriyle `/?demo`
- Supabase `wvvjjhgqylwskxnvxras` (Frankfurt, Free): 0001-0004 SQL dosyaları ve `hesap` işlevi yüklü; dışarıdan kayıt kapalı; yönetici `murat` tanımlı

## Kalan işler
1. Murat gerçek siteye girip deneme öğrencisi açsın. `hesap` işlevi gerçek yöneticiyle henüz denenmedi. Girişli çağrı reddedilirse işlevin "Verify JWT with legacy secret" ayarına bak; kapatmadan önce Murat'a sor.
2. Gerçek hesaplarla görev ver, işaretle, not yaz ve okundu akışını dene (yalnız demo ve yerel yetki testleriyle denendi).
3. 1 öğretmen + 3-4 öğrenciyle bir haftalık deneme.
4. Aşama 3-5: `YOL-HARITASI.md`.

## Kararlar
- Ekran işi Antigravity'de, veritabanı/yetki/denetim/yayın Claude'da (Murat onayladı).
- Tahmini LGS puanı ve öğrenciler arası sıralama yok. Hedef puanı öğrencinin kendi hayalidir.
- Yayın Vercel'de; yol haritasındaki Cloudflare'in yerine geçti.
- Claude'un varsayımları: 7 gün geriye kayıt sınırı; veli girişi yok.

## Murat'a sorular
- Site adresi değişsin mi? `lgs-kocluk.vercel.app` başkasına ait, karışabilir.
- Veli izinleri alındı mı?

## Kontrol
- `npm test` (26 test) ve `npm run build` hatasız biter.
- Deneme: `.claude/launch.json` içindeki `demo`, port 5199.

## Bilinen tuzaklar
- `?demo` o sekmede kalır; `?gercek` gerçek siteye döndürür. Demo hesapları gerçek sitede, gerçek hesaplar demoda çalışmaz.
- Antigravity: `~/.gemini/bin/agy --mode accept-edits -p`; göreve "terminal aracını hiç kullanma" yazılmazsa hiçbir şey yazmadan kapanır.
- SQL Supabase'e panelden, elle yüklenir. Yeni tablolara izin kendiliğinden gelmez; `grant` yazılmalı.
- Yayın: `npx vercel deploy --prod --yes`. GitHub'a göndermenin kendiliğinden yayımladığı doğrulanmadı.
- Kabul edilmiş küçük açıklar: `gorevler/03-guvenlik-raporu.md`.
- Konu listesinin kaynakları MEB ana sayfaları; bir öğretmen onaylamalı.
