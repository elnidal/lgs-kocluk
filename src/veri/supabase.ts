import { createClient, FunctionsHttpError } from '@supabase/supabase-js'
import { EPOSTA_ALANI, SUPABASE_ANAHTARI, SUPABASE_URL } from '../ayar'
import type { Profil, VeriKaynagi } from './arayuz'

const PROFIL = 'id, ad_soyad, kullanici_adi, rol, koc_id, aktif'

export function supabaseKaynagi(): VeriKaynagi {
  const sb = createClient(SUPABASE_URL, SUPABASE_ANAHTARI)

  function al<T>(r: { data: T | null; error: { message: string; code?: string } | null }): T {
    if (r.error) {
      console.error(r.error)
      if (r.error.code === '23503') throw new Error('Bu bilgi başka bir kayıtta kullanılıyor ya da artık yok.')
      if (r.error.code === '42501') throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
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
  function degisti(satirlar: unknown[]) {
    if (satirlar.length === 0) throw new Error('Kayıt değiştirilemedi. 7 günden eski kayıtlar kilitlidir.')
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
    async kaynaklar(id) { return al(await sb.from('kaynaklar').select('id, ogrenci_id, ders_id, ad').eq('ogrenci_id', id).order('ad')) },
    async kaynakEkle(ad, ders_id) {
      return al(await sb.from('kaynaklar').insert({ ad: ad.trim(), ders_id }).select('id, ogrenci_id, ders_id, ad').single())
    },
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
      al(await sb.from('hedefler').upsert({ ...h, ogrenci_id: data.session?.user.id, guncelleme: new Date().toISOString() }))
    },
    async ogrenciOzetleri() { return al(await sb.from('ogrenci_ozet').select('*').order('ad_soyad')) },
    async profiller() { return al(await sb.from('profiller').select(PROFIL).order('ad_soyad')) as Profil[] },
    async profilGuncelle(id, d) { degisti(al(await sb.from('profiller').update(d).eq('id', id).select('id'))) },
    hesapOlustur: h => hesap({ islem: 'olustur', ...h }),
    sifreSifirla: (id, sifre) => hesap({ islem: 'sifre_sifirla', id, sifre }),
  }
}
