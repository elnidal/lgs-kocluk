import { dersDagilimi, topla } from './analiz'
import { bugun, gunEkle } from './tarih'
import type { Ders, Donut, Gorev, Kayit } from './veri/arayuz'
import { haftaAraligiMetni, haftaPazartesi, kisaDersAdi } from './yardimcilar'

export interface HaftaOzeti {
  ad: string
  aralik: string
  /** suruyor: bu hafta, pazar gelmedi. bitti: bu hafta, pazar günü. gecmis: eski hafta. */
  durum: 'suruyor' | 'bitti' | 'gecmis'
  dk: number
  /** Pazartesiden pazara çözülen soru; çalışılmayan gün null. */
  gunler: readonly (number | null)[]
  /** Yalnız soru çözülenler, çoktan aza. */
  dersler: readonly { ad: string; soru: number }[]
  /** Önceki hafta kayıt yoksa null. */
  oncekiSoru: number | null
  gorev: { biten: number; toplam: number }
  kocNotu: { yazan: string | null; metin: string } | null
}

/** Daha az gün çalışılan haftada özet yerine kısa bir davet gösterilir. */
export const OZET_EN_AZ_GUN = 3
const NOT_UZUNLUGU = 140

/** Koçun o hafta yazdığı son not; bağlantılar atılır, uzunsa kısaltılır. Öğrencinin kendi mesajı sayılmaz. */
function sonKocNotu(donutler: readonly Donut[], ogrenciId: string, bas: string, son: string) {
  const adaylar = donutler
    .filter(d => {
      const an = new Date(d.olusturma)
      if (d.yazan_id === null || d.yazan_id === ogrenciId || Number.isNaN(an.getTime())) return false
      const tarih = bugun(an)
      return tarih >= bas && tarih <= son
    })
    .sort((a, b) => b.olusturma.localeCompare(a.olusturma))
  for (const d of adaylar) {
    const metin = d.metin.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim()
    if (!metin) continue
    return { yazan_id: d.yazan_id, metin: metin.length > NOT_UZUNLUGU ? `${metin.slice(0, NOT_UZUNLUGU).trimEnd()}…` : metin }
  }
  return null
}

export function haftaOzetiKur(g: {
  ogrenci: { id: string; ad_soyad: string }
  pazartesi: string
  simdi: string
  /** En az önceki haftanın başından beri. */
  kayitlar: readonly Kayit[]
  dersler: readonly Ders[]
  /** O haftanın görevleri. */
  gorevler: readonly Gorev[]
  donutler: readonly Donut[]
  adBul: (id: string) => string | null
}): HaftaOzeti {
  const pazar = gunEkle(g.pazartesi, 6)
  const aralikta = (bas: string, son: string) => g.kayitlar.filter(k => k.tarih >= bas && k.tarih <= son)
  const hafta = aralikta(g.pazartesi, pazar)
  const onceki = aralikta(gunEkle(g.pazartesi, -7), gunEkle(g.pazartesi, -1))
  const not = sonKocNotu(g.donutler, g.ogrenci.id, g.pazartesi, pazar)
  return {
    ad: g.ogrenci.ad_soyad,
    aralik: haftaAraligiMetni(g.pazartesi),
    durum: g.pazartesi < haftaPazartesi(g.simdi) ? 'gecmis' : g.simdi < pazar ? 'suruyor' : 'bitti',
    dk: topla(hafta).dk,
    gunler: Array.from({ length: 7 }, (_, i) => {
      const gun = hafta.filter(k => k.tarih === gunEkle(g.pazartesi, i))
      return gun.length > 0 ? topla(gun).soru : null
    }),
    dersler: dersDagilimi(hafta, g.dersler)
      .filter(d => d.soru > 0)
      .sort((a, b) => b.soru - a.soru)
      .map(d => ({ ad: kisaDersAdi(d.ders), soru: d.soru })),
    oncekiSoru: onceki.length > 0 ? topla(onceki).soru : null,
    gorev: { biten: g.gorevler.filter(x => x.tamamlandi !== null).length, toplam: g.gorevler.length },
    kocNotu: not && { yazan: not.yazan_id ? g.adBul(not.yazan_id) : null, metin: not.metin },
  }
}
