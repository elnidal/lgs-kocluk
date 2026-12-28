import { gunEkle } from './tarih'

/** Akşam hatırlatmasının başladığı saat (Türkiye). */
export const HATIRLATMA_SAATI = 18

export interface Hatirlatma { gun: 'bugun' | 'dun'; tarih: string; metin: string }

export function turkiyeSaati(an = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', hourCycle: 'h23' }).format(an))
}

/**
 * Bugün kayıt varsa hatırlatma yok. Akşam bugünü, gündüz boş kalan dünü sorar.
 * Hiç kaydı olmayan yeni öğrenciye dün sorulmaz.
 */
export function kayitHatirlatmasi(kayitGunleri: readonly string[], bugun: string, saat: number): Hatirlatma | null {
  if (kayitGunleri.includes(bugun)) return null
  if (saat >= HATIRLATMA_SAATI) return { gun: 'bugun', tarih: bugun, metin: 'Bugünkü çalışmanı girdin mi?' }
  const dun = gunEkle(bugun, -1)
  if (kayitGunleri.length === 0 || kayitGunleri.includes(dun)) return null
  return { gun: 'dun', tarih: dun, metin: 'Dün için kayıt yok. Çalıştıysan şimdi ekleyebilirsin.' }
}
