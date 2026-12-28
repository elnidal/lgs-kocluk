/** Türkiye saatine göre bugün, 'YYYY-AA-GG'. */
export const bugun = (an = new Date()) => an.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' })
/** Tarihe gün ekler (eksi olabilir). */
export function gunEkle(tarih: string, gun: number): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + gun)
  return d.toISOString().slice(0, 10)
}
