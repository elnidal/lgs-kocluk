# LGS Koçluk Takip Sistemi: Yol Haritası

Durum: **Murat onayladı (28 Aralık 2026).** Öğretmen yalnız kendi öğrencisine görev yazar; Antigravity bu projede dosya yazabilir.

## 1. Amaç

26 sekizinci sınıf öğrencisini 7 öğretmen koç olarak izler (kişi başı 3-4 öğrenci). Öğrenci her gün ne çalıştığını yazar. Koç program ve görev verir, dönüt yazar. Sistem kimin aksadığını kendiliğinden gösterir.

- LGS 13 Haziran 2027 Pazar; yaklaşık 24 hafta var. Bu yüzden önce günlük takip açılır, grafik ve analiz arkasından gelir.
- Kapalı ve gelirsiz sistem. Hedef masraf: 0 TL.
- **Başarı ölçüsü:** Öğrenci günlük kaydını telefondan 1 dakikada girer. Koç, öğrencilerinin haftasını 5 dakikada görür.
- **Yapılmayacaklar:** Mağaza uygulaması, ödeme, dışarıya açık kayıt, soru bankası, sohbet, öğrenciler arası sıralama.

## 2. Kim neyi görür?

| | Öğrenci | Öğretmen | Yönetici (1-2 kişi) |
|---|---|---|---|
| Kendi kayıtları | Görür, yazar | - | - |
| Başka öğrenciler | **Göremez** | Hepsini görür | Hepsini görür |
| Görev, program, dönüt | Kendisininkini görür, "yaptım" der | Kendi öğrencisine yazar | Hepsine yazar |
| Hesap açma, koç atama, şifre sıfırlama | - | - | Yapar |

Öneri: Öğretmen başka koçun öğrencisini görür ama ona görev yazamaz. Böylece öğrenci iki farklı yerden program almaz.

Bu kurallar ekranda gizlemeyle değil, veritabanının kendisinde (Supabase RLS) uygulanır.

## 3. Ekranlar

**Öğrenci (telefon öncelikli)**
1. **Bugün:** koçun görevleri, "yaptım" düğmesi, hızlı kayıt
2. **Çalışma kaydı:** ders, konu, kaynak, süre, doğru/yanlış/boş
3. **Denemelerim:** ders ders doğru/yanlış, net otomatik hesaplanır
4. **Kitaplarım:** kaynak listesi, ilerleme, bitirme tarihi
5. **Gelişimim:** grafikler ve koçun dönütleri

**Öğretmen (bilgisayar ve telefon)**
1. **Öğrencilerim:** her öğrenci için bu haftanın sorusu, süresi, çalıştığı gün, uyarılar
2. **Bütün öğrenciler:** 26 kişilik liste, koça göre süzme
3. **Öğrenci sayfası:** kayıtlar, denemeler, konular, kitaplar, grafikler
4. **Program hazırlama:** haftalık plan, geçen haftayı kopyalama, birden çok öğrenciye aynı görev
5. **Dönüt:** haftalık not; öğrencinin okuyup okumadığı görünür

## 4. Otomatik analiz

Ücretli yapay zekâ kullanılmaz. Kurallar açık olduğu için koç uyarının sebebini de görür. Eşikler başlangıç önerisidir, denemede ayarlanır.

| Analiz | Kural |
|---|---|
| Düzenli çalışma | Son 7 günde kayıt girilen gün: 6-7 iyi, 4-5 orta, 0-3 zayıf |
| Sessizlik uyarısı | 2 gün üst üste kayıt yok: sarı, 4 gün: kırmızı |
| Zayıf konu | Konuda en az 40 soru ve doğruluk %60'ın altında |
| İhmal edilen ders | 10 gündür hiç çalışılmamış ders |
| Düşüş | Son iki hafta, önceki iki haftadan %30 az soru |
| Deneme eğilimi | Son 3 denemenin ortalaması, önceki 3 ile karşılaştırılır |
| Boş bırakma | Son denemede bir derste 5 ve üstü boş |
| Verim | Süreye göre çok az soru ya da çok hızlı ve çok yanlış |
| Görev uyumu | Haftada tamamlanan görev / verilen görev |

Deneme neti: doğru - yanlış / 3. Soru sayıları: Türkçe, Matematik, Fen 20'şer; İnkılap, Din, İngilizce 10'ar. 2027 kılavuzu çıkınca kontrol edilir.

Grafikler: haftalık soru ve süre, ders dağılımı, deneme net çizgisi, çalışma takvimi (hangi gün çalıştı), konu doğruluk tablosu.

## 5. Teknik seçimler

| Parça | Seçim | Neden |
|---|---|---|
| Uygulama | React + TypeScript web sitesi, telefona ana ekrandan eklenir | Mağaza ve ücret gerekmez; iPhone, Android, bilgisayar |
| Veri ve giriş | Supabase ücretsiz plan | 500 MB, 26 öğrencinin yazılı kayıtları için bol |
| Yayın | Vercel ücretsiz plan, kod gizli GitHub deposunda | Sunucu bakımı yok |

**Elenen yollar:** Google Form + Sheets en hızlısı, ama "öğrenci yalnız kendini görsün" ve görev/dönüt akışı zor. Telefon uygulaması mağaza hesabı ve onay süreci ister.

**Ücretsiz planın iki açığı**
- Otomatik yedek yok: haftalık yedek alınır, yönetici ekranında "Excel'e aktar" olur.
- Bir hafta çok az hareket olursa proje durdurulur. Günlük kullanımda beklenmez; tatilde kontrol edilir.

**Ana tablolar:** profiller, koç-öğrenci, dersler, konular, kaynaklar, çalışma kayıtları, denemeler, deneme ders sonuçları, görevler, dönütler.

## 6. Çocuk verisi

Öğrenciler 18 yaşından küçük.
- Yalnız ad, kullanıcı adı ve çalışma verisi tutulur. TC, adres, telefon, fotoğraf tutulmaz.
- Öğrenciden e-posta istenmez; hesabı yönetici açar. Dışarıdan kayıt kapalıdır.
- Kullanım öncesi veliye kısa bilgilendirme ve izin formu verilir. Veri yurt dışındaki sunucuda duracağı için okul yönetimine de danışılır. Bu belge hukuki görüş değildir.
- Geliştirme ve testte yalnız uydurma öğrenciler kullanılır. Gerçek veri hiçbir yapay zekâ aracına verilmez.

## 7. Aşamalar

| Aşama | Çıkan iş | Bitti sayılması için |
|---|---|---|
| **0. Hazırlık** | Supabase projesi, konu listesi, veli izin metni | Proje açık, liste bir öğretmence onaylı |
| **1. Çekirdek** | Giriş, yetkiler, günlük kayıt, öğretmen listesi | Öğrenci A, öğrenci B'nin verisini hiçbir yoldan okuyamıyor |
| **2. Koçluk** | Görev, haftalık program, dönüt | Koç görev veriyor, öğrenci tamamlıyor, koç görüyor |
| **Deneme** | 1 öğretmen + 3-4 öğrenci, 1 hafta | Takılan yerler düzeltildi |
| **3. Deneme ve kitap** | Deneme çizelgesi, kitap takibi; 26 öğrenciye açılış | Net hesabı elle yapılanla aynı |
| **4. Grafik ve analiz** | Grafikler, uyarılar, haftalık özet | Her uyarı örnek veride doğru çıkıyor |
| **5. Bakım** | Yedek, Excel'e aktarma, kısa kılavuz | Yedekten geri dönüş bir kez denendi |

Aşama 1 ve 2 biter bitmez deneme başlar; grafikler beklenmez.

## 8. İş bölümü

| Kim | İş |
|---|---|
| **Antigravity** (yükün çoğu) | Ekranlar, formlar, grafikler, konu listesi taslağı, örnek veri, testler, kılavuz |
| **Claude** (az ve kritik) | Veritabanı yapısı, yetki kuralları, giriş, görev tarifleri, son kontrol, yayın |
| **Murat** | Supabase hesabı ve şifreler, öğretmen/öğrenci listesi, veli izni, onaylar |

Akış: Claude kısa görev yazar (`gorevler/01-....md`), Antigravity yapar, Claude yalnız değişikliği okur ve testi çalıştırır. İki kez olmayan işi Claude devralır.

Antigravity dosya yazacağı için `--mode accept-edits` ile çalışır. Şimdiki genel kural ona yalnız okuma ve inceleme veriyor; bu proje için yazma izni Murat'ın onayıyla başlar. Gizli anahtar, gerçek öğrenci verisi, yayın ve silme işi ona verilmez.

## 9. Supabase'i açarken (Murat)

1. Ad: `lgs-kocluk`
2. Bölge: Avrupa, Frankfurt
3. Veritabanı şifresini üret, şifre yöneticine kaydet. **Sohbete yazma.**
4. Plan: Free
5. Claude'a yalnız **Project URL** ve **publishable (anon) key** gerekir. `service_role` / `secret` anahtarını kimseye verme.

## 10. Kararlar ve Antigravity'nin önerileri

- Öğretmen başka koçun öğrencisini görür, ona görev yazamaz (Murat onayladı).
- Yönetici: Murat ve bir yedek öğretmen. Veli girişi ilk sürümde yok (öneri).

**Alınanlar:** kademeli sessizlik uyarısı, boş ve verim uyarısı, çalışma takvimi, haftalık özeti yazdırma/PDF (Aşama 4), 15-20 saniyelik kayıt hedefi, öğrenciler arası sıralama olmaması.

**Alınmayanlar**
- Next.js: sunucu tarafına ihtiyaç yok, Vite daha basit.
- Tahmini LGS puanı: gerçek puan o yılki bütün adayların sonuçlarına bağlı; uydurma puan öğrenciyi yanıltır. Net ve ağırlıklı net gösterilir.
- Pilotu 6. haftaya bırakmak: Aşama 2 biter bitmez denenir.

## Kaynaklar

- LGS tarihi: https://www.sabah.com.tr/egitim/lgs-13-haziranda-yapilacak-7691869
- Supabase planı: https://supabase.com/pricing
- Supabase durdurma kuralı: https://supabase.com/kb/faqs/platform/free-project-pausing
