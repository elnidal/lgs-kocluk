import { LGS_TARIHI } from './ayar'
import { bugun, gunEkle } from './tarih'
import type { Ders, Hedef, Rol } from './veri/arayuz'

const GUN_HARFLERI = ['P', 'P', 'S', 'Ç', 'P', 'C', 'C'] as const
const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] as const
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

/** LGS'ye kalan gün sayısı (Türkiye günü). Sınav günü 0, sınav geçince null. */
export function lgsKalanGun(referans = bugun()): number | null {
  const fark = gunFarki(referans, LGS_TARIHI)
  return fark < 0 ? null : fark
}

export function hedefBosMu(h: Hedef | null): boolean {
  if (!h) return true
  return (
    !h.hayal?.trim() &&
    !h.lise?.trim() &&
    h.puan === null &&
    !h.soz?.trim()
  )
}

/** Hedef puanını Türkçe ondalık ayracıyla (virgül) biçimlendirir. */
export function puanBicimle(puan: number): string {
  const yuvarlak = Math.round(puan * 100) / 100
  return Number.isInteger(yuvarlak)
    ? String(yuvarlak)
    : String(yuvarlak).replace('.', ',')
}

export type PuanSonucu =
  | { gecerli: true; deger: number | null }
  | { gecerli: false; hata: string }

/** 100-500 arası, virgül ya da nokta ile en çok 2 ondalıklı puanı çözümler. */
export function puanCozumle(ham: string): PuanSonucu {
  const temiz = ham.trim()
  if (temiz === '') return { gecerli: true, deger: null }
  if (!/^\d+(?:[.,]\d+)?$/.test(temiz)) {
    return {
      gecerli: false,
      hata: 'Hedef puanı 100 ile 500 arasında bir sayı olmalı (örnek: 465,5).',
    }
  }
  if (/[.,]\d{3,}$/.test(temiz)) {
    return {
      gecerli: false,
      hata: 'Hedef puanında en çok 2 ondalık basamak olabilir.',
    }
  }
  const sayi = Number(temiz.replace(',', '.'))
  if (!Number.isFinite(sayi) || sayi < 100 || sayi > 500) {
    return {
      gecerli: false,
      hata: 'Hedef puanı 100 ile 500 arasında olmalı.',
    }
  }
  return { gecerli: true, deger: Math.round(sayi * 100) / 100 }
}

/** Kesintisiz çalışılan gün sayısı. Bugün henüz kayıt yoksa dünden sayar; seri gün bitmeden bozulmaz. */
export function ustUsteGunSayisi(
  gunler: ReadonlySet<string>,
  referans = bugun(),
): number {
  let sayi = 0
  let tarih = gunler.has(referans) ? referans : gunEkle(referans, -1)
  while (gunler.has(tarih)) {
    sayi++
    tarih = gunEkle(tarih, -1)
  }
  return sayi
}

/** Yalnız öğrencinin kendi verisinden üretilen tek, sıcak motivasyon cümlesi. */
export function motivasyonCumlesi(ustUsteGun: number, haftaSoru: number, bugunCalisti: boolean): string {
  if (ustUsteGun >= 2) {
    return haftaSoru > 0
      ? `${ustUsteGun} gündür üst üste çalışıyorsun, bu hafta ${haftaSoru} soru çözdün.`
      : `${ustUsteGun} gündür üst üste çalışıyorsun, düzenin çok güzel.`
  }
  if (bugunCalisti) {
    return haftaSoru > 0
      ? `Bugün de çalıştın, bu hafta ${haftaSoru} soru oldu.`
      : 'Bugün çalışmanı ekledin, güzel bir adım.'
  }
  if (haftaSoru > 0) {
    return `Bu hafta ${haftaSoru} soru çözdün; bugün küçük bir adım yeter.`
  }
  return 'Bugün küçük bir adım yeter.'
}

export interface HaftaGunu {
  tarih: string
  gunAdi: string
  kisaAd: string
  gunAy: string
  bugunMu: boolean
}

/** Verilen tarihin içinde bulunduğu haftanın pazartesi gününü ('YYYY-AA-GG') döndürür. */
export function haftaPazartesi(tarih = bugun()): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  const pazartesidenFark = (d.getUTCDay() + 6) % 7
  return gunEkle(tarih, -pazartesidenFark)
}

/** Pazartesi tarihinden başlayarak haftanın 7 gününü (Pazartesi–Pazar) döndürür. */
export function haftaGunleri(pazartesi: string, referans = bugun()): HaftaGunu[] {
  const sonuc: HaftaGunu[] = []
  for (let i = 0; i < 7; i++) {
    const tarih = gunEkle(pazartesi, i)
    const d = new Date(`${tarih}T00:00:00Z`)
    const gunIdx = d.getUTCDay()
    const ayIdx = d.getUTCMonth()
    const gunSayi = d.getUTCDate()
    sonuc.push({
      tarih,
      gunAdi: GUN_ADLARI[gunIdx] ?? '',
      kisaAd: GUN_KISA[gunIdx] ?? '',
      gunAy: `${gunSayi} ${AY_ADLARI[ayIdx] ?? ''}`,
      bugunMu: tarih === referans,
    })
  }
  return sonuc
}

/** Hafta aralığını kısa ve okunur biçimde döndürür (ör. '28 Ara – 3 Oca 2027'). */
export function haftaAraligiMetni(pazartesi: string): string {
  const pazar = gunEkle(pazartesi, 6)
  const d1 = new Date(`${pazartesi}T00:00:00Z`)
  const d2 = new Date(`${pazar}T00:00:00Z`)
  const g1 = d1.getUTCDate()
  const g2 = d2.getUTCDate()
  const m1 = d1.getUTCMonth()
  const m2 = d2.getUTCMonth()
  const y1 = d1.getUTCFullYear()
  const y2 = d2.getUTCFullYear()

  if (y1 === y2 && m1 === m2) {
    return `${g1}–${g2} ${AY_ADLARI[m1] ?? ''} ${y1}`
  }
  return `${g1} ${AY_KISA[m1] ?? ''} – ${g2} ${AY_KISA[m2] ?? ''} ${y2}`
}

/** Gösterilen haftanın görece etiketini döndürür ('Bu hafta', 'Geçen hafta', 'Gelecek hafta' veya null). */
export function haftaEtiketi(pazartesi: string, referans = bugun()): string | null {
  const buHafta = haftaPazartesi(referans)
  const fark = gunFarki(buHafta, pazartesi)
  if (fark === 0) return 'Bu hafta'
  if (fark === -7) return 'Geçen hafta'
  if (fark === 7) return 'Gelecek hafta'
  return null
}

/** Görev satırı için kısa tarih etiketi: 'Bugün', 'Dün', 'Yarın' veya '24 Ara Per'. */
export function gorevTarihEtiketi(tarih: string, referans = bugun()): string {
  const fark = gunFarki(tarih, referans)
  if (fark === 0) return 'Bugün'
  if (fark === 1) return 'Dün'
  if (fark === -1) return 'Yarın'
  const d = new Date(`${tarih}T00:00:00Z`)
  return `${d.getUTCDate()} ${AY_KISA[d.getUTCMonth()] ?? ''} ${GUN_KISA[d.getUTCDay()] ?? ''}`
}

/** ISO zaman damgasını Türkiye saatinde kısa metne çevirir (ör. 'Bugün · 14:30'). */
export function zamanMetni(iso: string, referans = bugun()): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const tarih = bugun(d)
  const saat = d.toLocaleTimeString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return `${kisaTarih(tarih, referans)} · ${saat}`
}

/** Kısa tarih + yıl: '24 Ara 2026'. */
export function tarihKisaYil(tarih: string): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return tarih
  return `${d.getUTCDate()} ${AY_KISA[d.getUTCMonth()] ?? ''} ${d.getUTCFullYear()}`
}

/** LGS neti: üç yanlış bir doğruyu götürür. Yuvarlama yalnız gösterirken yapılır. */
export function netHesapla(sonuclar: { dogru: number; yanlis: number }[]): number {
  const dogru = sonuclar.reduce((t, s) => t + s.dogru, 0)
  const yanlis = sonuclar.reduce((t, s) => t + s.yanlis, 0)
  return (3 * dogru - yanlis) / 3
}

/** Neti Türkçe yazar: 16,67 · 18 · -0,33 */
export function netMetni(net: number): string {
  const yuvarlak = Math.round(net * 100) / 100
  return (yuvarlak === 0 ? 0 : yuvarlak).toLocaleString('tr-TR', { maximumFractionDigits: 2 })
}

export const HAFTA_GUN_SECENEKLERI = [
  { deger: 1, kisa: 'Pzt', ad: 'Pazartesi' },
  { deger: 2, kisa: 'Sal', ad: 'Salı' },
  { deger: 3, kisa: 'Çar', ad: 'Çarşamba' },
  { deger: 4, kisa: 'Per', ad: 'Perşembe' },
  { deger: 5, kisa: 'Cum', ad: 'Cuma' },
  { deger: 6, kisa: 'Cmt', ad: 'Cumartesi' },
  { deger: 7, kisa: 'Paz', ad: 'Pazar' },
] as const

/** 'YYYY-AA-GG' tarihinin ISO hafta günü: 1 = Pazartesi .. 7 = Pazar. */
export function isoHaftaGunu(tarih: string): number {
  const g = new Date(`${tarih}T00:00:00Z`).getUTCDay()
  return g === 0 ? 7 : g
}

/** Toplu görevin yazılacağı günler; offGun verilirse o hafta günü atlanır. Aralık ters ya da 31 günden uzunsa boş. */
export function gorevGunleri(baslangic: string, bitis: string, offGun: number | null): string[] {
  if (!baslangic || !bitis || bitis < baslangic) return []
  const fark = gunFarki(baslangic, bitis)
  if (fark > 30) return []
  return Array.from({ length: fark + 1 }, (_, i) => gunEkle(baslangic, i)).filter(
    t => !offGun || isoHaftaGunu(t) !== offGun,
  )
}

/** Haftanın bugünden sonraki kalan kısmı; o kısım bittiyse (hafta sonu "hafta içi" gibi) gelecek haftanınki. Geçmiş gün vermez. */
export function kalanHaftaAraligi(simdi: string, sonGun: 5 | 7): { baslangic: string; bitis: string } {
  const pazartesi = haftaPazartesi(simdi)
  const bitis = gunEkle(pazartesi, sonGun - 1)
  return simdi <= bitis
    ? { baslangic: simdi, bitis }
    : { baslangic: gunEkle(pazartesi, 7), bitis: gunEkle(bitis, 7) }
}

const OKUL_SINAVI = /^Okul sınav(ı: |ına çalışıldı$)/

/** Okul sınavı kaydının notu; okulSinaviMi bu biçimi tanır. */
export const okulSinaviNotu = (not: string): string =>
  (not.trim() ? `Okul sınavı: ${not.trim()}` : 'Okul sınavına çalışıldı').slice(0, 500)

/** Veritabanı her kayıtta konu ister; okul sınavı kaydındaki konu yer tutucudur, gösterilmez ve konu tablosuna girmez. */
export function okulSinaviMi(k: { dogru: number; yanlis: number; bos: number; aciklama: string | null }): boolean {
  return k.dogru + k.yanlis + k.bos === 0 && OKUL_SINAVI.test(k.aciklama ?? '')
}

export function offGunAdi(gun: number | null | undefined): string | null {
  if (!gun) return null
  return HAFTA_GUN_SECENEKLERI.find(x => x.deger === gun)?.ad ?? null
}
