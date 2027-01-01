const VIDEO_SITELERI = ['youtube.com', 'youtu.be', 'vimeo.com', 'instagram.com', 'tiktok.com', 'eba.gov.tr']

export interface Baglanti { url: string; site: string; video: boolean }

/** Yalnız http/https adresi kabul eder; "youtu.be/..." gibi başı eksik yazılanı tamamlar. Geçersizse null. */
export function baglantiCoz(ham: string): Baglanti | null {
  const temiz = ham.trim()
  if (!temiz || /\s/.test(temiz)) return null
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(temiz) ? temiz : `https://${temiz}`)
    if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || !u.hostname.includes('.')) return null
    const site = u.hostname.replace(/^(www|m)\./, '')
    return { url: u.href, site, video: VIDEO_SITELERI.some(v => site === v || site.endsWith(`.${v}`)) }
  } catch {
    return null
  }
}

/** Metindeki adresleri ayırır; adresler düğme olarak ayrıca gösterildiği için metinden çıkarılır. */
export function metniAyir(metin: string): { yazi: string; baglantilar: Baglanti[] } {
  const baglantilar: Baglanti[] = []
  const yazi = metin.replace(/https?:\/\/[^\s<>"]+/gi, parca => {
    const son = /[.,;:!?)\]'’]+$/.exec(parca)?.[0] ?? ''
    const b = baglantiCoz(son ? parca.slice(0, -son.length) : parca)
    if (!b) return parca
    if (!baglantilar.some(x => x.url === b.url)) baglantilar.push(b)
    return son
  })
  return { yazi: yazi.replace(/ {2,}/g, ' ').trim(), baglantilar }
}
