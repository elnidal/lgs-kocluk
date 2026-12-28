import { gunEkle } from './tarih'
import type { AnalizGirdisi, Deneme, DenemeSonucu, Ders, Kayit, OgrenciOzet } from './veri/arayuz'
import { gunFarki, haftaPazartesi, netHesapla, netMetni, uyariDurumu } from './yardimcilar'

/** Uyarı eşikleri. Bir haftalık denemeden sonra buradan ayarlanır. */
export const ESIK = {
  zayifKonuSoru: 40, zayifKonuYuzde: 60,
  ihmalGun: 10,
  dususYuzde: 30, dususEnAzSoru: 100,
  denemeDususNet: 3,
  bosSoru: 5,
  yavasDk: 120, yavasSoruBasinaDk: 5,
  hizliSoru: 60, hizliSoruBasinaDk: 0.5, hizliDogruYuzde: 50,
  gorevEnAz: 3, gorevYuzde: 50,
} as const

export type UyariTuru = 'sessizlik' | 'duzen' | 'dusus' | 'ihmal' | 'zayif-konu' | 'deneme' | 'bos' | 'verim' | 'gorev'
/** neden: koçun uyarının hangi sayıdan çıktığını gördüğü cümle. */
export interface Uyari { tur: UyariTuru; seviye: 'kirmizi' | 'sari'; baslik: string; neden: string }

const soruSayisi = (k: { dogru: number; yanlis: number; bos: number }) => k.dogru + k.yanlis + k.bos
export const yuzde = (parca: number, butun: number) => (butun > 0 ? Math.round((parca / butun) * 100) : 0)
const ortalama = (d: number[]) => d.reduce((t, x) => t + x, 0) / d.length

/** Son 7 günde çalışılan gün: 6-7 iyi, 4-5 orta, 0-3 zayıf. */
export function duzen(gun: number): 'iyi' | 'orta' | 'zayif' {
  return gun >= 6 ? 'iyi' : gun >= 4 ? 'orta' : 'zayif'
}

/** Son 3 genel denemenin net ortalaması ile önceki 3'ün farkı; 6 genel deneme yoksa null. */
export function denemeEgilimi(denemeler: AnalizGirdisi['denemeler']): { son: number; onceki: number; fark: number } | null {
  if (denemeler.length < 6) return null
  const net = denemeler.map(d => netHesapla([d]))
  const son = ortalama(net.slice(0, 3))
  const onceki = ortalama(net.slice(3, 6))
  return { son, onceki, fark: son - onceki }
}

/** Sessizlik en başta. Hiçbir uyarı öğrenciyi başka öğrenciyle karşılaştırmaz. */
export function uyarilar(
  ozet: OgrenciOzet, a: AnalizGirdisi, dersler: readonly Ders[], konuAdi: (id: number) => string, simdi: string,
): Uyari[] {
  const s: Uyari[] = []
  const dersAdi = (id: number) => dersler.find(d => d.id === id)?.ad ?? 'Ders'
  const sessiz = uyariDurumu(ozet.son_kayit, simdi)
  if (sessiz.seviye !== 'normal') {
    s.push({
      tur: 'sessizlik', seviye: sessiz.seviye, baslik: sessiz.metin,
      neden: ozet.son_kayit ? 'Son kayıttan bugüne geçen gün sayısı.' : 'Öğrenci henüz hiç çalışma girmedi.',
    })
  }
  // Hiç kaydı olmayan öğrencide öteki kuralların dayanağı yok.
  if (!a.ilk_kayit) return s

  if (sessiz.seviye === 'normal' && gunFarki(a.ilk_kayit, simdi) >= 7 && duzen(ozet.hafta_gun) === 'zayif') {
    s.push({ tur: 'duzen', seviye: 'sari', baslik: 'Düzensiz çalışma', neden: `Son 7 günün ${ozet.hafta_gun} gününde kayıt var.` })
  }
  if (a.onceki14_soru >= ESIK.dususEnAzSoru && a.son14_soru * 100 <= a.onceki14_soru * (100 - ESIK.dususYuzde)) {
    s.push({
      tur: 'dusus', seviye: 'sari', baslik: `Soru sayısı %${yuzde(a.onceki14_soru - a.son14_soru, a.onceki14_soru)} düştü`,
      neden: `Son 14 günde ${a.son14_soru}, önceki 14 günde ${a.onceki14_soru} soru.`,
    })
  }
  if (sessiz.sessizGun < ESIK.ihmalGun && gunFarki(a.ilk_kayit, simdi) >= ESIK.ihmalGun) {
    const son = new Map(a.dersler.map(d => [d.ders_id, d.son]))
    const ihmal = dersler.filter(d => {
      const t = son.get(d.id)
      return !t || gunFarki(t, simdi) >= ESIK.ihmalGun
    })
    if (ihmal.length > 0) {
      s.push({
        tur: 'ihmal', seviye: 'sari', baslik: ihmal.length === 1 ? 'İhmal edilen ders' : `${ihmal.length} ders ihmal ediliyor`,
        neden: `${ESIK.ihmalGun} gündür çalışılmayan: ${ihmal.map(d => d.ad).join(', ')}.`,
      })
    }
  }
  const zayif = a.konular
    .filter(k => k.soru >= ESIK.zayifKonuSoru && k.dogru * 100 < k.soru * ESIK.zayifKonuYuzde)
    .sort((x, y) => x.dogru / x.soru - y.dogru / y.soru)
  if (zayif.length > 0) {
    s.push({
      tur: 'zayif-konu', seviye: 'sari', baslik: zayif.length === 1 ? 'Zayıf konu' : `${zayif.length} zayıf konu`,
      neden: zayif.map(k => `${konuAdi(k.konu_id)} (${dersAdi(k.ders_id)}): ${k.soru} soruda ${k.dogru} doğru`).join('; ') + '.',
    })
  }
  const egilim = denemeEgilimi(a.denemeler)
  if (egilim && egilim.fark <= -ESIK.denemeDususNet) {
    s.push({
      tur: 'deneme', seviye: 'sari', baslik: 'Deneme netleri düşüyor',
      neden: `Son 3 genel deneme ortalaması ${netMetni(egilim.son)}, önceki 3 deneme ${netMetni(egilim.onceki)} net.`,
    })
  }
  const bos = a.son_deneme.filter(d => d.bos >= ESIK.bosSoru)
  if (bos.length > 0) {
    s.push({
      tur: 'bos', seviye: 'sari', baslik: 'Son denemede çok boş',
      neden: bos.map(d => `${dersAdi(d.ders_id)}: ${d.bos} boş`).join(', ') + '.',
    })
  }
  if (a.son14_dk >= ESIK.yavasDk && a.son14_dk > a.son14_soru * ESIK.yavasSoruBasinaDk) {
    s.push({
      tur: 'verim', seviye: 'sari', baslik: 'Süreye göre az soru',
      neden: `Son 14 günde soru çözerek geçen ${a.son14_dk} dakikada ${a.son14_soru} soru.`,
    })
  } else if (
    a.son14_soru >= ESIK.hizliSoru && a.son14_dk < a.son14_soru * ESIK.hizliSoruBasinaDk &&
    a.son14_dogru * 100 < a.son14_soru * ESIK.hizliDogruYuzde
  ) {
    s.push({
      tur: 'verim', seviye: 'sari', baslik: 'Çok hızlı ve çok yanlış',
      neden: `Son 14 günde ${a.son14_dk} dakikada ${a.son14_soru} soru, ${a.son14_dogru} doğru.`,
    })
  }
  if (ozet.hafta_gorev >= ESIK.gorevEnAz && ozet.hafta_gorev_biten * 100 < ozet.hafta_gorev * ESIK.gorevYuzde) {
    s.push({
      tur: 'gorev', seviye: 'sari', baslik: 'Görevler aksıyor',
      neden: `Son 7 günün ${ozet.hafta_gorev} görevinden ${ozet.hafta_gorev_biten} tanesi bitti.`,
    })
  }
  return s
}

/** ogrenci_analiz görünümünün aynısı (demo için). */
export function analizGirdisi(
  ogrenciId: string, kayitlar: readonly Kayit[], denemeler: readonly Deneme[], dersler: readonly Ders[], simdi: string,
): AnalizGirdisi {
  const son14 = kayitlar.filter(k => k.tarih > gunEkle(simdi, -14))
  const onceki14 = kayitlar.filter(k => k.tarih > gunEkle(simdi, -28) && k.tarih <= gunEkle(simdi, -14))
  const sonGun = new Map<number, string>()
  for (const k of kayitlar) if (k.tarih > (sonGun.get(k.ders_id) ?? '')) sonGun.set(k.ders_id, k.tarih)
  const sirali = [...denemeler].sort((x, y) => y.tarih.localeCompare(x.tarih) || y.id - x.id)
  const dersSayisi = dersler.filter(d => d.deneme_soru !== null).length
  return {
    ogrenci_id: ogrenciId,
    ilk_kayit: kayitlar.reduce<string | null>((en, k) => (en === null || k.tarih < en ? k.tarih : en), null),
    son14_soru: son14.reduce((t, k) => t + soruSayisi(k), 0),
    onceki14_soru: onceki14.reduce((t, k) => t + soruSayisi(k), 0),
    son14_dk: son14.reduce((t, k) => t + (soruSayisi(k) > 0 ? k.sure_dk : 0), 0),
    son14_dogru: son14.reduce((t, k) => t + k.dogru, 0),
    dersler: [...sonGun].map(([ders_id, son]) => ({ ders_id, son })).sort((x, y) => x.ders_id - y.ders_id),
    konular: konuTablosu(kayitlar.filter(k => k.tarih > gunEkle(simdi, -60)))
      .filter(k => k.soru >= ESIK.zayifKonuSoru)
      .map(({ ders_id, konu_id, soru, dogru }) => ({ ders_id, konu_id, soru, dogru }))
      .sort((x, y) => x.ders_id - y.ders_id || x.konu_id - y.konu_id),
    denemeler: sirali.filter(d => d.sonuclar.length === dersSayisi).slice(0, 6).map(d => ({
      tarih: d.tarih,
      dogru: d.sonuclar.reduce((t, x) => t + x.dogru, 0),
      yanlis: d.sonuclar.reduce((t, x) => t + x.yanlis, 0),
    })),
    son_deneme: (sirali[0]?.sonuclar ?? []).map(x => ({ ders_id: x.ders_id, bos: x.bos })).sort((x, y) => x.ders_id - y.ders_id),
  }
}

export interface Toplam { soru: number; dogru: number; yanlis: number; bos: number; dk: number; gun: number }
export function topla(kayitlar: readonly Kayit[]): Toplam {
  const t = { soru: 0, dogru: 0, yanlis: 0, bos: 0, dk: 0 }
  for (const k of kayitlar) {
    t.soru += soruSayisi(k); t.dogru += k.dogru; t.yanlis += k.yanlis; t.bos += k.bos; t.dk += k.sure_dk
  }
  return { ...t, gun: new Set(kayitlar.map(k => k.tarih)).size }
}

/** Pazartesiden pazara haftalar, eskiden yeniye; sonuncusu içinde bulunulan hafta. Kayıtsız hafta 0 görünür. */
export function haftalikToplam(kayitlar: readonly Kayit[], simdi: string, adet = 8): (Toplam & { pazartesi: string })[] {
  const buHafta = haftaPazartesi(simdi)
  return Array.from({ length: adet }, (_, i) => {
    const pazartesi = gunEkle(buHafta, (i - adet + 1) * 7)
    return { pazartesi, ...topla(kayitlar.filter(k => k.tarih >= pazartesi && k.tarih <= gunEkle(pazartesi, 6))) }
  })
}

/** Bütün dersler kendi sırasıyla; hiç çalışılmayan ders 0 görünür. */
export function dersDagilimi(kayitlar: readonly Kayit[], dersler: readonly Ders[]): (Toplam & { ders: Ders })[] {
  return [...dersler].sort((x, y) => x.sira - y.sira)
    .map(ders => ({ ders, ...topla(kayitlar.filter(k => k.ders_id === ders.id)) }))
}

/** Soru çözülen konular, doğruluğu en düşük olandan başlayarak. */
export function konuTablosu(kayitlar: readonly Kayit[]): (Toplam & { ders_id: number; konu_id: number })[] {
  const gruplar = new Map<number, Kayit[]>()
  for (const k of kayitlar) gruplar.set(k.konu_id, [...(gruplar.get(k.konu_id) ?? []), k])
  return [...gruplar].map(([konu_id, liste]) => ({ konu_id, ders_id: liste[0]!.ders_id, ...topla(liste) }))
    .filter(k => k.soru > 0)
    .sort((x, y) => x.dogru / x.soru - y.dogru / y.soru || y.soru - x.soru)
}

/** LGS katsayıları: Türkçe, Matematik, Fen 4; İnkılap, Din, İngilizce 1. Bütün dersler girilmediyse null. Puan değildir. */
export function agirlikliNet(sonuclar: readonly DenemeSonucu[], dersler: readonly Ders[]): { net: number; enCok: number } | null {
  let net = 0
  let enCok = 0
  for (const d of dersler) {
    if (d.deneme_soru === null) continue
    const s = sonuclar.find(x => x.ders_id === d.id)
    if (!s) return null
    const katsayi = d.deneme_soru === 20 ? 4 : 1
    net += netHesapla([s]) * katsayi
    enCok += d.deneme_soru * katsayi
  }
  return { net, enCok }
}
