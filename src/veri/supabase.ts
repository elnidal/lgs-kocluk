import { createClient, FunctionsHttpError } from '@supabase/supabase-js'
import { EPOSTA_ALANI, SUPABASE_ANAHTARI, SUPABASE_URL } from '../ayar'
import { ekHazirla } from '../ekDosya'
import type { Profil, VeriKaynagi } from './arayuz'

const PROFIL = 'id, ad_soyad, kullanici_adi, rol, koc_id, aktif, off_gun'

const KAYNAK = 'id, ogrenci_id, ders_id, ad, birim, toplam, biten, bitis'
const DENEME_YOK = 'Deneme değiştirilemedi. Silinmiş olabilir.'
const GOREV_YOK = 'Görev değiştirilemedi. Silinmiş olabilir ya da bu öğrencinin koçu değilsin.'

export function supabaseKaynagi(): VeriKaynagi {
  const sb = createClient(SUPABASE_URL, SUPABASE_ANAHTARI)

  function al<T>(r: { data: T | null; error: { message: string; code?: string } | null }): T {
    if (r.error) {
      console.error(r.error)
      if (r.error.code === '23503') throw new Error('Bu bilgi başka bir kayıtta kullanılıyor ya da artık yok.')
      if (r.error.code === '42501') throw new Error('Bu işlem için yetkin yok. Çalışma kaydıysa tarihi 7 günden eski olabilir.')
      throw new Error('İşlem yapılamadı. Bağlantını kontrol edip tekrar dene.')
    }
    return r.data as T
  }
  async function profilim(id: string): Promise<Profil> {
    const p = al(await sb.from('profiller').select(PROFIL).eq('id', id).maybeSingle()) as Profil | null
    if (!p || !p.aktif) {
      await sb.auth.signOut()
      throw new Error('Bu hesap kullanıma kapalı. Yöneticiye başvur.')
    }
    return p
  }
  async function hesap(govde: object): Promise<void> {
    const { error } = await sb.functions.invoke('hesap', { body: govde })
    if (!error) return
    const ileti = error instanceof FunctionsHttpError ? (await error.context.json().catch(() => null))?.hata : null
    throw new Error(ileti ?? 'Hesap işlemi yapılamadı.')
  }
  // Yetki kuralı satırı gizlerse veritabanı hata vermez, boş döner; sessizce başarılı sayma.
  function degisti(satirlar: unknown[], ileti = 'Kayıt değiştirilemedi. 7 günden eski kayıtlar kilitlidir.') {
    if (satirlar.length === 0) throw new Error(ileti)
  }

  return {
    async oturum() {
      const { data } = await sb.auth.getSession()
      return data.session ? profilim(data.session.user.id) : null
    },
    async giris(kullaniciAdi, sifre) {
      const ad = kullaniciAdi.trim().replace(/İ/g, 'i').toLowerCase()
      const { data, error } = await sb.auth.signInWithPassword({ email: `${ad}@${EPOSTA_ALANI}`, password: sifre })
      if (error) throw new Error(error.status === 400 ? 'Kullanıcı adı ya da şifre yanlış.' : 'Giriş yapılamadı. Biraz sonra tekrar dene.')
      return profilim(data.user.id)
    },
    async cikis() { await sb.auth.signOut() },
    async sifreDegistir(yeni) {
      const { error } = await sb.auth.updateUser({ password: yeni })
      if (error) throw new Error('Şifre değiştirilemedi. En az 8 karakterli, eskisinden farklı bir şifre dene.')
    },
    async dersler() { return al(await sb.from('dersler').select('*').order('sira')) },
    async konular() { return al(await sb.from('konular').select('*').order('sira')) },
    async kaynaklar(id) { return al(await sb.from('kaynaklar').select(KAYNAK).eq('ogrenci_id', id).order('ad')) },
    async kaynakEkle(ad, ders_id, ek) {
      return al(await sb.from('kaynaklar').insert({ ...ek, ad: ad.trim(), ders_id }).select(KAYNAK).single())
    },
    async kaynakGuncelle(id, k) { degisti(al(await sb.from('kaynaklar').update(k).eq('id', id).select('id')), 'Kitap değiştirilemedi. Silinmiş olabilir.') },
    async kaynakSil(id) {
      const r = await sb.from('kaynaklar').delete().eq('id', id).select('id')
      if (r.error?.code === '23503') throw new Error('Bu kitap çalışma kayıtlarında kullanılıyor, silinemez.')
      degisti(al(r), 'Kitap silinemedi. Zaten silinmiş olabilir.')
    },
    async denemeler(id) {
      return al(await sb.from('denemeler').select('id, ogrenci_id, tarih, ad, aciklama, sonuclar:deneme_dersleri(ders_id, dogru, yanlis, bos)')
        .eq('ogrenci_id', id).order('tarih', { ascending: false }).order('id', { ascending: false }))
    },
    async denemeKaydet(id, d) {
      const r = al(await sb.rpc('deneme_kaydet', { p_id: id, p_tarih: d.tarih, p_ad: d.ad.trim(), p_aciklama: d.aciklama, p_sonuclar: d.sonuclar }))
      if (r === null) throw new Error(DENEME_YOK)
    },
    async denemeSil(id) { degisti(al(await sb.from('denemeler').delete().eq('id', id).select('id')), DENEME_YOK) },
    async kayitlar(id, baslangic) {
      return al(await sb.from('calisma_kayitlari')
        .select('id, ogrenci_id, tarih, ders_id, konu_id, kaynak_id, sure_dk, dogru, yanlis, bos, aciklama')
        .eq('ogrenci_id', id).gte('tarih', baslangic).order('tarih', { ascending: false }).order('id', { ascending: false }))
    },
    async kayitEkle(k) { al(await sb.from('calisma_kayitlari').insert(k)) },
    async kayitGuncelle(id, k) { degisti(al(await sb.from('calisma_kayitlari').update(k).eq('id', id).select('id'))) },
    async kayitSil(id) { degisti(al(await sb.from('calisma_kayitlari').delete().eq('id', id).select('id'))) },
    async hedef(id) { return al(await sb.from('hedefler').select('hayal, lise, puan, soz').eq('ogrenci_id', id).maybeSingle()) },
    async hedefKaydet(h) {
      const { data } = await sb.auth.getSession()
      al(await sb.from('hedefler').upsert({ ...h, ogrenci_id: data.session?.user.id, guncelleme: new Date().toISOString() }, { onConflict: 'ogrenci_id' }))
    },
    async rutinler(id, baslangic) {
      return al(await sb.from('gunluk_rutinler')
        .select('ogrenci_id, tarih, kitap_dk, ekran_dk, uyku_saati, zorlayan')
        .eq('ogrenci_id', id).gte('tarih', baslangic).order('tarih', { ascending: false }))
    },
    async rutinKaydet(r) {
      const { data } = await sb.auth.getSession()
      al(await sb.from('gunluk_rutinler').upsert(
        { ...r, ogrenci_id: data.session?.user.id, guncelleme: new Date().toISOString() },
        { onConflict: 'ogrenci_id,tarih' },
      ))
    },
    async gorevler(id, baslangic, bitis) {
      return al(await sb.from('gorevler')
        .select('id, ogrenci_id, tarih, ders_id, konu_id, baslik, hedef_soru, hedef_dk, aciklama, tamamlandi, ek_yol')
        .eq('ogrenci_id', id).gte('tarih', baslangic).lte('tarih', bitis).order('tarih').order('id'))
    },
    async gorevEkle(ogrenciler, gorevler) {
      await this.gorevDagit(ogrenciler.map(ogrenci_id => ({ ogrenci_id, gorevler })))
    },
    async gorevDagit(atamalar) {
      const satirlar = atamalar.flatMap(({ ogrenci_id, gorevler }) => gorevler.map(g => ({ ...g, ogrenci_id })))
      if (satirlar.length) al(await sb.from('gorevler').insert(satirlar))
    },
    async gorevGuncelle(id, g) { degisti(al(await sb.from('gorevler').update(g).eq('id', id).select('id')), GOREV_YOK) },
    async gorevSil(id) { degisti(al(await sb.from('gorevler').delete().eq('id', id).select('id')), GOREV_YOK) },
    async gorevIsaretle(id, bitti) {
      if (!al(await sb.rpc('gorev_isaretle', { gorev: id, bitti }))) throw new Error(GOREV_YOK)
    },
    async donutler(id) {
      return al(await sb.from('donutler').select('id, ogrenci_id, yazan_id, metin, okundu, olusturma, ek_yol')
        .eq('ogrenci_id', id).order('olusturma', { ascending: false }))
    },
    async donutYaz(ogrenci_id, metin, ek_yol) {
      al(await sb.from('donutler').insert({ ogrenci_id, metin: metin.trim(), ek_yol: ek_yol ?? null }))
    },
    async ekYukle(ogrenciId, dosya) {
      const { blob, uzanti, tur } = await ekHazirla(dosya)
      const ad = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${uzanti}`
      const yol = `${ogrenciId}/${ad}`
      const { error } = await sb.storage.from('ekler').upload(yol, blob, { contentType: tur, upsert: false })
      if (error) {
        console.error(error)
        throw new Error('Dosya yüklenemedi. En çok 5 MB fotoğraf ya da PDF deneyebilirsin.')
      }
      return yol
    },
    async ekBaglantisi(yol) {
      const { data, error } = await sb.storage.from('ekler').createSignedUrl(yol, 600)
      if (error || !data?.signedUrl) {
        throw new Error('Ek dosya açılamadı.')
      }
      return data.signedUrl
    },
    async donutSil(id) { degisti(al(await sb.from('donutler').delete().eq('id', id).select('id')), 'Dönüt silinemedi. Yalnız kendi yazdığını silebilirsin.') },
    async donutOkundu(id) { al(await sb.rpc('donut_okundu', { donut: id })) },
    async ogrenciOzetleri() { return al(await sb.from('ogrenci_ozet').select('*').order('ad_soyad')) },
    async analizler() { return al(await sb.from('ogrenci_analiz').select('*')) },
    async profiller() { return al(await sb.from('profiller').select(PROFIL).order('ad_soyad')) as Profil[] },
    async kocAdim() { return al(await sb.rpc('koc_adim')) as string | null },
    async profilGuncelle(id, d) { degisti(al(await sb.from('profiller').update(d).eq('id', id).select('id'))) },
    async offGunBelirle(ogrenciId, gun) {
      if (!al(await sb.rpc('off_gun_belirle', { p_ogrenci: ogrenciId, p_gun: gun }))) {
        throw new Error('Off günü kaydedilemedi. Bu öğrenci için yetkin olmayabilir.')
      }
    },
    hesapDurumuDegistir: (id, aktif) => hesap({ islem: 'durum_degistir', id, aktif }),
    hesapOlustur: h => hesap({ islem: 'olustur', ...h }),
    sifreSifirla: (id, sifre) => hesap({ islem: 'sifre_sifirla', id, sifre }),
  }
}
