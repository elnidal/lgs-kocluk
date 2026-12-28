İki somut bulgu var (öğretmen yazma ve dışarıdan erişim korumaları sağlam):

1. **Öğrenci koçunun tam profilini okuyabiliyor** ([0001_cekirdek.sql](file:///Users/muratozturk/Desktop/KOÇLUK/supabase/migrations/0001_cekirdek.sql#L121-L122))
   - **Adım:** Koçu atanmış aktif öğrenci `GET /rest/v1/profiller?select=*` çağırdığında `profil_oku`'daki `id = (select ozel.kocum())` koşulu eşleşir; koçunun `kullanici_adi` (giriş e-posta öneki), `rol` (`ogretmen`/`yonetici`) ve `aktif` bilgisini (koç kapalı olsa da) okur.
   - **Düzeltme:** `profil_oku`'dan `or id = (select ozel.kocum())` kaldır; arayüz koç adını gerektiriyorsa yalnız `ad_soyad` döndüren bir `security definer` fonksiyon kullan.

2. **Kapatılmış hesap giriş yapıp şifresini değiştirebiliyor ve kendi profilini okuyabiliyor** ([0001_cekirdek.sql](file:///Users/muratozturk/Desktop/KOÇLUK/supabase/migrations/0001_cekirdek.sql#L113-L122), [hesap/index.ts](file:///Users/muratozturk/Desktop/KOÇLUK/supabase/functions/hesap/index.ts#L16-L56), [supabase.ts](file:///Users/muratozturk/Desktop/KOÇLUK/src/veri/supabase.ts#L19-L51))
   - **Adım:** Kapatma yalnız `profiller.aktif = false` yazar, `auth.users` engellenmez; `signOut()` istemcidedir. Kapalı hesap doğrudan `/auth/v1/token` ile geçerli JWT alıp `PUT /auth/v1/user` (`updateUser`) ile şifresini değiştirebilir ve `profil_oku` `aktif` bakmadığından kendi `profiller` satırını okuyabilir (diğer tablolar kapalıdır).
   - **Düzeltme:** `profil_oku`'da `id = (select auth.uid()) and aktif` yap (`supabase.ts` `!p` durumunu zaten engeller). `aktif` değişimini `profiller` `grant update`'ten çıkarıp `hesap/index.ts`'e taşı (`service_role`'e `update (aktif)` ver) ve `auth.admin.updateUserById(id, { ban_duration: aktif ? 'none' : '876000h' })` çağır.
