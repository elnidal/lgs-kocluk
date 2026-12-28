# Görev 01: Konu listesi, demo veri ve ekranlar

Önce oku: `YOL-HARITASI.md`, `src/veri/arayuz.ts`, `src/veri/supabase.ts`, `src/ayar.ts`, `src/tarih.ts`, `supabase/migrations/0001_cekirdek.sql`.
Bu dosyaları, `testler/` klasörünü ve `package.json` bağımlılıklarını **değiştirme**. Paketler kurulu (react, react-dom, react-router-dom, supabase-js, vite, typescript); yenisini ekleme. Komut çalıştırman gerekmez; derlemeyi Claude yapar. Yayın, push, silme yok.

## Yazılacak dosyalar
1. `supabase/migrations/0002_konular.sql`: `dersler` (id 1-6; Türkçe, Matematik, Fen Bilimleri, T.C. İnkılap Tarihi ve Atatürkçülük, Din Kültürü ve Ahlak Bilgisi, İngilizce) ve `konular` (id = ders_id*100 + sira). MEB 2026-2027 8. sınıf LGS konuları, öğretim programındaki sırayla. Emin olmadığın konuyu satır sonunda `-- kontrol` ile işaretle.
2. `src/veri/demo.ts`: `export function demoKaynagi(): VeriKaynagi`. Bellekte çalışır. Bariz uydurma adlar ("Örnek Öğrenci 1"), 7 öğretmen, 26 öğrenci, 1 yönetici, son 30 güne dağılmış kayıtlar; bazı öğrenciler düzenli, bazısı seyrek, biri hiç kayıtsız. Girişler: `ogrenci1`, `ogretmen1`, `yonetici`, şifre `deneme123`. Aynı yetki ve 7 gün kurallarını taklit eder. Ders ve konu listesi 0002 ile aynı.
3. `index.html` (lang="tr"), `vite.config.ts`, `tsconfig.json` (strict), `src/main.tsx`, `src/App.tsx`, `src/ekranlar/*.tsx`, `src/parcalar/*.tsx`, `src/stil.css`. Kaynak seçimi: `DEMO ? demoKaynagi() : supabaseKaynagi()`. Demo açıkken üstte "Deneme sürümü: veriler uydurma" şeridi.

## Ekranlar
- **Giriş:** kullanıcı adı, şifre, göster/gizle. Kayıt ol yok; "Şifreni unuttuysan koçuna söyle."
- **Öğrenci / Bugün:** son 7 gün kabarcıkları, bugünkü soru ve dakika toplamı, bugünkü kayıtlar, büyük "Çalışma ekle" düğmesi.
- **Çalışma ekle/düzenle:** hedef 15-20 saniye. Ders (6 düğme) → konu (o dersin listesi) → süre (hazır 20/30/40/60 + elle) → doğru, yanlış, boş (sayı klavyesi) → isteğe bağlı kaynak (yanında "yeni kaynak") ve not → tarih (varsayılan bugün, en çok 7 gün geri). Son kullanılan ders ve kaynak hatırlanır. Kaydederken düğme kilitlenir; hata olursa yazılanlar kaybolmaz.
- **Öğrenci / Geçmiş:** son 30 gün, güne göre gruplu. 7 günden yeni kayıt düzenlenir, onay sorularak silinir; eskisi kilitli.
- **Öğretmen / Öğrenciler:** sekmeler "Öğrencilerim" (varsayılan) ve "Tüm öğrenciler" (koça göre süzme, isim arama). Satırda ad, 7 gün kabarcığı, soru, süre, son kayıt. Son kayıt 2-3 gün önceyse sarı "2 gündür kayıt yok", 4+ gün ya da hiç yoksa kırmızı; renk yanında hep yazı. Aksayan üstte.
- **Öğretmen / Öğrenci sayfası:** `/ogrenci/:id`, son 30 gün toplamları, ders ders soru/süre/doğruluk tablosu, kayıt listesi (salt okunur).
- **Yönetici:** öğretmen ekranları + "Hesaplar": liste, yeni hesap, koç atama, şifre sıfırlama, kapat/aç (onaylı). Şifre üretici düğmesi (`crypto.getRandomValues`, 10 karakter); şifre bir kez gösterilir, "kopyala".
- **Hesabım:** şifre değiştir (iki kez yazılır, en az 8), çıkış.
- Rolüne ait olmayan adrese giden kişi kendi ana ekranına döner. Her ekranda yükleniyor, boş ve hata (tekrar dene) durumu olur.

## Görünüm
Fikir: LGS **optik formu**. Haftanın 7 günü, içinde gün harfi olan optik kabarcıklarla gösterilir; çalışılan gün kurşun kalemle doldurulmuş gibi koyu, boş gün yalnız çerçeve, bugün kalın çerçeve. Ders düğmeleri de aynı dili taşır. Bu imza öğe dışında sade kal.
- Renkler: kâğıt `#FFFFFF`, zemin `#FBF5F6`, form gülü `#B3264A` (düğme, çerçeve), açık gül `#F3D9DF`, kurşun `#2B2D33`, ikincil yazı `#62656E`. Uyarı sarısı `#8A5A00`/`#FFF1CC`, kırmızısı `#A11212`/`#FDE3E3`.
- Yazı: sistem yazı tipi; sayılar `tabular-nums`. Dış kaynak yok. Geçişli renk, gölgeli kart yığını, emoji yok.
- 375 px'te yana kayma yok; dokunma alanı en az 44 px; input yazısı en az 16 px; telefonda altta 3 sekmeli menü, masaüstünde üstte. Klavyeyle gezinti ve görünür odak; her alanın etiketi var.
- Metinler kısa, öğrenciye "sen". Suçlayan ya da kıyaslayan söz yok.

Rapor (en çok 150 kelime): yazdığın dosyalar, `-- kontrol` işaretli konular, emin olamadıkların.
