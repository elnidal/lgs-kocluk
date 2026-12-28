import { bugun, gunEkle } from './tarih'
import type { Ders, Rol } from './veri/arayuz'

const GUN_HARFLERI = ['P', 'P', 'S', 'Ç', 'P', 'C', 'C'] as const
const GUN_ADLARI = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
] as const
const AY_ADLARI = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const
const AY_KISA = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const

export interface GunBilgisi {
  tarih: string
  harf: string
  tamAd: string
  bugunMu: boolean
}

/** Bugün dahil son 7 günü eskiden yeniye (soldan sağa) döndürür. */
export function sonYediGun(referans = bugun()): GunBilgisi[] {
  const sonuc: GunBilgisi[] = []
  for (let i = 6; i >= 0; i--) {
    const tarih = gunEkle(referans, -i)
    const d = new Date(`${tarih}T00:00:00Z`)
    const gunIdx = d.getUTCDay()
    const ayIdx = d.getUTCMonth()
    const gunSayi = d.getUTCDate()
    sonuc.push({
      tarih,
      harf: GUN_HARFLERI[gunIdx] ?? 'P',
      tamAd: `${gunSayi} ${AY_ADLARI[ayIdx] ?? ''} ${GUN_ADLARI[gunIdx] ?? ''}`,
      bugunMu: tarih === referans,
    })
  }
  return sonuc
}

/** İki 'YYYY-AA-GG' tarihi arasındaki gün farkını döndürür (bitis - baslangic). */
export function gunFarki(baslangic: string, bitis: string): number {
  const a = Date.parse(`${baslangic}T00:00:00Z`)
  const b = Date.parse(`${bitis}T00:00:00Z`)
  return Math.round((b - a) / 86_400_000)
}

/** Tarih başlığı: '28 Aralık Pazartesi (Bugün)' gibi. */
export function tarihBasligi(tarih: string, referans = bugun()): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  const gunSayi = d.getUTCDate()
  const ay = AY_ADLARI[d.getUTCMonth()] ?? ''
  const gunAd = GUN_ADLARI[d.getUTCDay()] ?? ''
  const fark = gunFarki(tarih, referans)
  if (fark === 0) return `${gunSayi} ${ay} ${gunAd} · Bugün`
  if (fark === 1) return `${gunSayi} ${ay} ${gunAd} · Dün`
  return `${gunSayi} ${ay} ${gunAd}`
}

/** Kısa tarih etiketi: 'Bugün', 'Dün' veya '24 Ara'. */
export function kisaTarih(tarih: string | null, referans = bugun()): string {
  if (!tarih) return 'Kayıt yok'
  const fark = gunFarki(tarih, referans)
  if (fark === 0) return 'Bugün'
  if (fark === 1) return 'Dün'
  const d = new Date(`${tarih}T00:00:00Z`)
  return `${d.getUTCDate()} ${AY_KISA[d.getUTCMonth()] ?? ''}`
}

/** Süreyi kısa ve okunur biçimde yazar (ör. '45 dk' veya '1 sa 20 dk'). */
export function sureBicimle(dk: number): string {
  if (dk < 60) return `${dk} dk`
  const sa = Math.floor(dk / 60)
  const kalan = dk % 60
  return kalan === 0 ? `${sa} sa` : `${sa} sa ${kalan} dk`
}

export type UyariSeviyesi = 'kirmizi' | 'sari' | 'normal'

export interface UyariBilgisi {
  seviye: UyariSeviyesi
  metin: string
  /** Küçük sayı listede daha üstte görünür. */
  oncelik: number
  /** Sessiz gün sayısı (hiç kayıt yoksa Infinity). */
  sessizGun: number
}

export function uyariDurumu(sonKayit: string | null, referans = bugun()): UyariBilgisi {
  if (!sonKayit) {
    return {
      seviye: 'kirmizi',
      metin: 'Hiç kayıt yok',
      oncelik: 0,
      sessizGun: Number.POSITIVE_INFINITY,
    }
  }
  const fark = Math.max(0, gunFarki(sonKayit, referans))
  if (fark >= 4) {
    return {
      seviye: 'kirmizi',
      metin: `${fark} gündür kayıt yok`,
      oncelik: 0,
      sessizGun: fark,
    }
  }
  if (fark >= 2) {
    return {
      seviye: 'sari',
      metin: `${fark} gündür kayıt yok`,
      oncelik: 1,
      sessizGun: fark,
    }
  }
  return {
    seviye: 'normal',
    metin: fark === 0 ? 'Bugün çalıştı' : 'Dün çalıştı',
    oncelik: 2,
    sessizGun: fark,
  }
}

/** 6 ders düğmesinde taşmayı önleyen kısa ad; tam ad aria-label'da korunur. */
export function kisaDersAdi(ders: Ders): string {
  if (ders.id === 4) return 'İnkılap Tarihi'
  if (ders.id === 5) return 'Din Kültürü'
  return ders.ad
}

export function rolAdi(rol: Rol): string {
  if (rol === 'ogrenci') return 'Öğrenci'
  if (rol === 'ogretmen') return 'Öğretmen'
  return 'Yönetici'
}

export function anaYol(rol: Rol): string {
  return rol === 'ogrenci' ? '/bugun' : '/ogrenciler'
}

export function hataMetni(err: unknown, yedek = 'Beklenmeyen bir hata oluştu.'): string {
  if (err instanceof Error && err.message) return err.message
  return yedek
}

/** crypto.getRandomValues ile okunması kolay 10 karakterli şifre üretir. */
export function sifreUret(uzunluk = 10): string {
  const buyuk = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const kucuk = 'abcdefghijkmnopqrstuvwxyz'
  const rakam = '23456789'
  const tumu = buyuk + kucuk + rakam

  const rastgeleIndeks = (ust: number): number => {
    const buf = new Uint32Array(1)
    const sinir = Math.floor(0x100000000 / ust) * ust
    let deger = 0
    do {
      crypto.getRandomValues(buf)
      deger = buf[0] ?? 0
    } while (deger >= sinir)
    return deger % ust
  }

  const karakterler: string[] = [
    buyuk[rastgeleIndeks(buyuk.length)] ?? 'A',
    kucuk[rastgeleIndeks(kucuk.length)] ?? 'a',
    rakam[rastgeleIndeks(rakam.length)] ?? '2',
  ]
  while (karakterler.length < uzunluk) {
    karakterler.push(tumu[rastgeleIndeks(tumu.length)] ?? 'k')
  }
  // Fisher-Yates karıştırma
  for (let i = karakterler.length - 1; i > 0; i--) {
    const j = rastgeleIndeks(i + 1)
    const gecici = karakterler[i]
    karakterler[i] = karakterler[j] ?? ''
    karakterler[j] = gecici ?? ''
  }
  return karakterler.join('')
}

export interface SonSecim {
  ders_id: number
  kaynak_id: number | null
}

const SON_SECIM_ONEK = 'lgs_kocluk_son_secim_'

export function sonSecimOku(ogrenciId: string): SonSecim | null {
  try {
    const ham = window.localStorage.getItem(`${SON_SECIM_ONEK}${ogrenciId}`)
    if (!ham) return null
    const veri = JSON.parse(ham) as Partial<SonSecim>
    if (typeof veri.ders_id !== 'number') return null
    const kaynak_id = typeof veri.kaynak_id === 'number' ? veri.kaynak_id : null
    return { ders_id: veri.ders_id, kaynak_id }
  } catch {
    return null
  }
}

export function sonSecimKaydet(ogrenciId: string, secim: SonSecim): void {
  try {
    window.localStorage.setItem(`${SON_SECIM_ONEK}${ogrenciId}`, JSON.stringify(secim))
  } catch {
    // Depolama kapalıysa sessizce geç.
  }
}
