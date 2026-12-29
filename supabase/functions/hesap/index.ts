// Hesap açma, şifre sıfırlama ve hesap açıp kapatma. Yalnız aktif yönetici çağırabilir.
// Gizli anahtar Supabase'in kendi ortamından gelir; hiçbir dosyaya yazılmaz.
import { createClient } from 'npm:@supabase/supabase-js@2'

const EPOSTA_ALANI = 'kocluk.local' // src/ayar.ts ile aynı olmalı
const IZINLI_KOKENLER = new Set(['https://lgs.dersdinliyorum.com', 'https://maekoc.vercel.app'])
// Yeni tür gizli anahtar; yoksa 2027'de kalkacak eski service_role anahtarı.
const gizliAnahtar: string = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default
  ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

function corsBasliklari(istek: Request) {
  const koken = istek.headers.get('Origin') ?? ''
  const izinli = IZINLI_KOKENLER.has(koken) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(koken)
  return {
    'Access-Control-Allow-Origin': izinli ? koken : 'https://lgs.dersdinliyorum.com',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Content-Type': 'application/json',
    'Vary': 'Origin',
  }
}

Deno.serve(async istek => {
  const basliklar = corsBasliklari(istek)
  const yanit = (durum: number, govde: object) => new Response(JSON.stringify(govde), { status: durum, headers: basliklar })

  if (istek.method === 'OPTIONS') return new Response('ok', { headers: basliklar })
  if (istek.method !== 'POST') return yanit(405, { hata: 'Geçersiz istek.' })

  const yonetim = createClient(Deno.env.get('SUPABASE_URL')!, gizliAnahtar, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const jeton = (istek.headers.get('Authorization') ?? '').replace(/^Bearer /i, '')
  const { data: { user } } = await yonetim.auth.getUser(jeton)
  if (!user) return yanit(401, { hata: 'Önce giriş yap.' })
  const { data: ben } = await yonetim.from('profiller').select('rol, aktif').eq('id', user.id).maybeSingle()
  if (ben?.rol !== 'yonetici' || !ben.aktif) return yanit(403, { hata: 'Bu işlem yalnız yöneticinin.' })

  const g = await istek.json().catch(() => null)
  if (!g || typeof g !== 'object') return yanit(400, { hata: 'Geçersiz istek.' })

  if (g.islem === 'durum_degistir') {
    if (typeof g.id !== 'string' || typeof g.aktif !== 'boolean') return yanit(400, { hata: 'Hesap ve durum seçilmedi.' })
    if (g.id === user.id && !g.aktif) return yanit(400, { hata: 'Kendi hesabını kapatamazsın.' })
    const { error: authHatasi } = await yonetim.auth.admin.updateUserById(g.id, {
      ban_duration: g.aktif ? 'none' : '876000h',
    })
    if (authHatasi) return yanit(400, { hata: 'Hesap durumu değiştirilemedi.' })
    const { error: profilHatasi } = await yonetim.from('profiller').update({ aktif: g.aktif }).eq('id', g.id)
    if (profilHatasi) {
      await yonetim.auth.admin.updateUserById(g.id, { ban_duration: g.aktif ? '876000h' : 'none' })
      return yanit(400, { hata: 'Hesap durumu güncellenemedi.' })
    }
    return yanit(200, { tamam: true })
  }

  if (typeof g.sifre !== 'string' || g.sifre.length < 8) return yanit(400, { hata: 'Şifre en az 8 karakter olmalı.' })

  if (g.islem === 'sifre_sifirla') {
    if (typeof g.id !== 'string') return yanit(400, { hata: 'Hesap seçilmedi.' })
    const { error } = await yonetim.auth.admin.updateUserById(g.id, { password: g.sifre })
    return error ? yanit(400, { hata: 'Şifre sıfırlanamadı.' }) : yanit(200, { tamam: true })
  }

  if (g.islem === 'olustur') {
    if (typeof g.kullanici_adi !== 'string' || !/^[a-z0-9._]{3,30}$/.test(g.kullanici_adi))
      return yanit(400, { hata: 'Kullanıcı adı 3-30 karakter olmalı; küçük harf, rakam, nokta ve alt çizgi kullan (Türkçe harf olmaz).' })
    if (!['ogrenci', 'ogretmen', 'yonetici'].includes(g.rol)) return yanit(400, { hata: 'Rol geçersiz.' })
    const { data, error } = await yonetim.auth.admin.createUser({
      email: `${g.kullanici_adi}@${EPOSTA_ALANI}`, password: g.sifre, email_confirm: true,
    })
    if (error) return yanit(400, { hata: error.code === 'email_exists' ? 'Bu kullanıcı adı alınmış.' : 'Hesap açılamadı.' })
    const { error: profilHatasi } = await yonetim.from('profiller').insert({
      id: data.user.id, ad_soyad: g.ad_soyad, kullanici_adi: g.kullanici_adi, rol: g.rol,
      koc_id: g.rol === 'ogrenci' ? g.koc_id ?? null : null,
    })
    if (profilHatasi) {
      await yonetim.auth.admin.deleteUser(data.user.id) // Yarım hesap kalmasın.
      return yanit(400, { hata: 'Hesap açılamadı. Ad soyadı ve koçu kontrol et.' })
    }
    return yanit(200, { tamam: true })
  }
  return yanit(400, { hata: 'Geçersiz işlem.' })
})
