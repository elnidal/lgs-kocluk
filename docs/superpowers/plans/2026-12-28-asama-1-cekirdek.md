# Aşama 1 Çekirdek: Uygulama Planı

**Hedef:** Giriş, yetkiler, günlük çalışma kaydı, öğretmen listesi ve yönetici hesap ekranı.
**Yapı:** Vite + React + TS tek sayfa site. Ekranlar yalnız `src/veri/arayuz.ts` içindeki `VeriKaynagi` ile konuşur; iki uygulaması var: `demo.ts` (uydurma, bellekte) ve `supabase.ts`. Yetki Postgres RLS'te. Hesap açma `hesap` Edge Function'ında; gizli anahtar Supabase'den çıkmaz.
**Kaynak belge:** `YOL-HARITASI.md`

## Genel kurallar
- Arayüz Türkçe. Telefon öncelikli (375 px). Gerçek öğrenci verisi ve gizli anahtar hiçbir dosyaya yazılmaz.
- Öğrenci yalnız kendini görür. Öğretmen herkesi görür, değiştiremez. Hesap ve koç ataması yalnız yöneticide.
- Çalışma kaydı en çok 7 gün geriye girilir ve düzeltilir; ileri tarih olmaz (Türkiye saati).

## Gözden kaçabilecekler (testi olanlar)
1. Gece 00.00-03.00 arası girilen kayıt Türkiye gününe yazılmalı.
2. Kapatılan hesabın açık kalan oturumu veri görememeli.
3. Öğrenci kendi rolünü ya da koçunu değiştirememeli.
4. Öğrenci başkası adına kayıt ya da başkasının kaynağıyla kayıt girememeli.
5. Hiç kaydı olmayan öğrenci öğretmen listesinde sıfırla görünmeli, kaybolmamalı.

## İşler
- [ ] **1. Şema ve RLS (Claude):** `testler/yetki.test.ts`, sonra `supabase/migrations/0001_cekirdek.sql`. `npm test` geçer.
- [ ] **2. Hesap işlevi (Claude):** `supabase/functions/hesap/index.ts`; `olustur` ve `sifre_sifirla`.
- [ ] **3. Veri sözleşmesi (Claude):** `src/veri/arayuz.ts`, `gorevler/01-ekranlar.md`.
- [ ] **4. Konu listesi ve ekranlar (Antigravity):** `supabase/migrations/0002_konular.sql`, `src/**`. `npm run build` ve `npm test` geçer.
- [ ] **5. Denetim (Claude):** fark okunur, demo sürüm telefonda ve masaüstünde denenir; SQL'i Antigravity ayrıca inceler.
- [ ] **6. Canlıya bağlama:** Murat projeyi açınca SQL ve işlev yüklenir, gerçek girişle denenir.
