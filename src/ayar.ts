// İkisi de herkese açık değerdir. secret / service_role anahtarı buraya ASLA yazılmaz.
export const SUPABASE_URL = 'https://wvvjjhgqylwskxnvxras.supabase.co'
export const SUPABASE_ANAHTARI = 'sb_publishable_TXBvYzQFsJvwgM8PIH232Q_KiwdtYeM'
/** Adres '?demo' ile açılırsa o sekme uydurma veriyle çalışır; gerçek veriye hiç bağlanmaz. '?gercek' geri döndürür. */
function demoMu(): boolean {
  if (import.meta.env.MODE === 'demo') return true
  const adres = new URLSearchParams(location.search)
  if (adres.has('gercek')) sessionStorage.removeItem('demo')
  else if (adres.has('demo')) sessionStorage.setItem('demo', '1')
  return sessionStorage.getItem('demo') === '1'
}
export const DEMO = demoMu()
/** Yalnız uydurma verili deneme sürümünde geçerli hesaplar. */
export const DEMO_HESAPLARI = [
  { ad: 'ogrenci1', etiket: 'Öğrenci' },
  { ad: 'ogretmen1', etiket: 'Öğretmen' },
  { ad: 'yonetici', etiket: 'Yönetici' },
] as const
export const DEMO_SIFRESI = 'deneme123'
/** 2027 LGS merkezî sınav günü. */
export const LGS_TARIHI = '2027-06-13'
/** Öğrenciden e-posta istenmez; kullanıcı adı içeride bu alan adıyla e-postaya çevrilir. */
export const EPOSTA_ALANI = 'kocluk.local'
