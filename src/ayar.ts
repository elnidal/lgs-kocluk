// İkisi de herkese açık değerdir. secret / service_role anahtarı buraya ASLA yazılmaz.
export const SUPABASE_URL = 'https://wvvjjhgqylwskxnvxras.supabase.co'
export const SUPABASE_ANAHTARI = 'sb_publishable_TXBvYzQFsJvwgM8PIH232Q_KiwdtYeM'
export const DEMO = !SUPABASE_URL || import.meta.env.MODE === 'demo'
/** Öğrenciden e-posta istenmez; kullanıcı adı içeride bu alan adıyla e-postaya çevrilir. */
export const EPOSTA_ALANI = 'kocluk.local'
