# Devir: LGS Koçluk Takip

Güncelleme 2026-12-28 · dal `main` · Aşama 4 yayında

## Buradan başla
`docs/handoffs/2026-12-28-lgs-kocluk.md dosyasını oku ve "Kalan işler" 1. adımdan devam et.`

## Hedef
26 öğrenci ve 7 öğretmen için kapalı LGS koçluk takibi. Ayrıntı: `YOL-HARITASI.md`.

## Yapılanlar
- Aşama 1 ve Hedefim sayfası: `e2cba55` (GitHub'a gönderildi, gizli depo `elnidal/lgs-kocluk`)
- Aşama 2 (görev, haftalık program, koç notları): `2259566`, yayında; ekran tarifi `gorevler/05-program-donut.md`
- Aşama 3 (deneme çizelgesi, kitap takibi) ve Hedefim'de günün sözü (`src/sozler.ts`): yayında; tarif `gorevler/06-deneme-kitap.md`
- Telefon ve tablet düzeltmeleri (320, 375, 768, 1024 px ölçüldü) ve Bugün sayfasında kayıt hatırlatması (`src/hatirlatma.ts`, akşam 18.00; yalnız site açıkken görünür, telefon bildirimi yok)
- Aşama 4 (grafikler, uyarılar, haftalık özet, ağırlıklı net): yayında. Kurallar ve eşikler `src/analiz.ts`; canlıda `ogrenci_analiz` görünümü (0006). SQL ile demo hesabını `testler/analiz-sql.test.ts` karşılaştırır: biri değişirse öteki de değişmeli.
- Murat gerçek siteye `murat` ile girebildi (28 Ara 2026)
- Yayın: https://lgs.dersdinliyorum.com (Murat seçti, 28 Ara 2026; Cloudflare'de `lgs` CNAME, DNS only). https://maekoc.vercel.app ve https://lgs-kocluk-six.vercel.app da açık (Vercel `elnidals-projects/lgs-kocluk`); uydurma veriyle `/?demo`
- Supabase `wvvjjhgqylwskxnvxras` (Frankfurt, Free): 0001-0006 SQL dosyaları ve `hesap` işlevi yüklü; dışarıdan kayıt kapalı; yönetici `murat` tanımlı

## Kalan işler
1. Murat gerçek siteye girip deneme öğrencisi açsın. `hesap` işlevi gerçek yöneticiyle henüz denenmedi. Girişli çağrı reddedilirse işlevin "Verify JWT with legacy secret" ayarına bak; kapatmadan önce Murat'a sor.
2. Gerçek hesaplarla görev ver, işaretle, not yaz ve okundu akışını dene (yalnız demo ve yerel yetki testleriyle denendi). Deneme ve kitap kaydını da gerçek öğrenciyle dene.
3. 1 öğretmen + 3-4 öğrenciyle bir haftalık deneme.
4. Uyarı eşiklerini denemeden sonra ayarla. Demoda 26 öğrencinin 25'i uyarılı, çoğu "10 gündür çalışılmayan ders"; gerçek veride de böyleyse `ESIK.ihmalGun` büyütülmeli.
5. Aşama 5: yedek, Excel'e aktarma, kısa kılavuz.

## Kararlar
- Ekran işi Antigravity'de, veritabanı/yetki/denetim/yayın Claude'da (Murat onayladı).
- Tahmini LGS puanı ve öğrenciler arası sıralama yok. Hedef puanı öğrencinin kendi hayalidir.
- Yayın Vercel'de; yol haritasındaki Cloudflare'in yerine geçti.
- Claude'un varsayımları: 7 gün geriye kayıt sınırı; veli girişi yok.

## Murat'a sorular
- Veli izinleri alındı mı?

## Kontrol
- `npm test` (53 test) ve `npm run build` hatasız biter.
- Deneme: `.claude/launch.json` içindeki `demo`, port 5199.

## Bilinen tuzaklar
- `?demo` o sekmede kalır; `?gercek` gerçek siteye döndürür. Demo hesapları gerçek sitede, gerçek hesaplar demoda çalışmaz.
- Antigravity: `~/.gemini/bin/agy --mode accept-edits -p`; göreve "terminal aracını hiç kullanma" yazılmazsa hiçbir şey yazmadan kapanır.
- SQL Supabase'e panelden, elle yüklenir. Yeni tablolara izin kendiliğinden gelmez; `grant` yazılmalı.
- Yayın: `npx vercel deploy --prod --yes`. `main`'e gönderilen commit de kendiliğinden yayımlanır (Vercel-GitHub bağlı), ama ücretsiz planda yalnız Murat'ın commit'i. Katkı düzeni: `CONTRIBUTING.md`.
- Kabul edilmiş küçük açıklar: `gorevler/03-guvenlik-raporu.md`.
- Konu listesinin kaynakları MEB ana sayfaları; bir öğretmen onaylamalı.
