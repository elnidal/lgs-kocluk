import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { agirlikliNet, dersDagilimi, haftalikToplam, konuTablosu, uyarilar } from '../src/analiz'
import { gunEkle } from '../src/tarih'
import type { AnalizGirdisi, Ders, Kayit, OgrenciOzet } from '../src/veri/arayuz'

const BUGUN = '2027-01-06' // çarşamba
const DERSLER: Ders[] = ['Türkçe', 'Matematik', 'Fen', 'İnkılap', 'Din', 'İngilizce']
  .map((ad, i) => ({ id: i + 1, ad, sira: i + 1, deneme_soru: i < 3 ? 20 : 10 }))
const dun = gunEkle(BUGUN, -1)
const ozet: OgrenciOzet = {
  ogrenci_id: 'a', ad_soyad: 'A', koc_id: null, hafta_soru: 200, hafta_dk: 300, hafta_gun: 6, gunler: [], son_kayit: BUGUN,
  hafta_gorev: 4, hafta_gorev_biten: 4,
}
// Her şeyi yolunda bir öğrenci: hiçbir kural çalışmamalı.
const iyi: AnalizGirdisi = {
  ogrenci_id: 'a', ilk_kayit: gunEkle(BUGUN, -60), son14_soru: 400, onceki14_soru: 400, son14_dk: 600, son14_dogru: 320,
  dersler: DERSLER.map(d => ({ ders_id: d.id, son: dun })), konular: [{ ders_id: 2, konu_id: 7, soru: 50, dogru: 40 }],
  denemeler: Array.from({ length: 6 }, () => ({ tarih: dun, dogru: 60, yanlis: 15 })), son_deneme: [{ ders_id: 2, bos: 4 }],
}
const bak = (a: Partial<AnalizGirdisi> = {}, o: Partial<OgrenciOzet> = {}) =>
  uyarilar({ ...ozet, ...o }, { ...iyi, ...a }, DERSLER, () => 'Üslü Sayılar', BUGUN)
const tur = (...x: Parameters<typeof bak>) => bak(...x).map(u => u.tur)

test('yolunda giden öğrencide uyarı yok', () => expect(bak()).toEqual([]))
test('sessizlik: 1 gün yok, 2 gün sarı, 4 gün kırmızı', () => {
  const s = (g: number) => bak({}, { son_kayit: gunEkle(BUGUN, -g) }).map(u => u.seviye)
  expect([s(1), s(2), s(3), s(4)]).toEqual([[], ['sari'], ['sari'], ['kirmizi']])
})
test('hiç kaydı olmayan öğrencide yalnız sessizlik çıkar', () =>
  expect(tur({ ilk_kayit: null, dersler: [], son_deneme: [{ ders_id: 1, bos: 20 }] }, { son_kayit: null, hafta_gun: 0 })).toEqual(['sessizlik']))
test('düzen: 3 gün uyarır, 4 gün uyarmaz; yeni başlayana sorulmaz', () => {
  expect([tur({}, { hafta_gun: 3 }), tur({}, { hafta_gun: 4 })]).toEqual([['duzen'], []])
  expect(tur({ ilk_kayit: gunEkle(BUGUN, -2) }, { hafta_gun: 2 })).toEqual([])
})
test('düşüş: tam %30 uyarır, %29 uyarmaz; az veride susar', () => {
  expect([tur({ son14_soru: 280 }), tur({ son14_soru: 284 })]).toEqual([['dusus'], []])
  expect(tur({ onceki14_soru: 99, son14_soru: 10, son14_dk: 20 })).toEqual([])
})
test('ihmal: 10. gün uyarır, 9. gün uyarmaz; hiç çalışılmayan ders de sayılır', () => {
  const fen = (g: number) => ({ dersler: iyi.dersler.map(d => (d.ders_id === 3 ? { ders_id: 3, son: gunEkle(BUGUN, -g) } : d)) })
  expect([tur(fen(9)), tur(fen(10))]).toEqual([[], ['ihmal']])
  expect(bak({ dersler: iyi.dersler.slice(0, 5) })[0]?.neden).toContain('İngilizce')
  expect(tur({ dersler: [], ilk_kayit: gunEkle(BUGUN, -5) })).toEqual([])
})
test('zayıf konu: 40 soru ve %60 altı', () => {
  const k = (soru: number, dogru: number) => tur({ konular: [{ ders_id: 2, konu_id: 7, soru, dogru }] })
  expect([k(40, 23), k(40, 24), k(39, 5)]).toEqual([['zayif-konu'], [], []])
  expect(bak({ konular: [{ ders_id: 2, konu_id: 7, soru: 40, dogru: 20 }] })[0]?.neden).toBe('Üslü Sayılar (Matematik): 40 soruda 20 doğru.')
})
test('deneme eğilimi: 3 net düşüş uyarır, 6 deneme yoksa susar', () => {
  const d = (dogru: number) => ({ tarih: dun, dogru, yanlis: 0 })
  expect(tur({ denemeler: [57, 57, 57, 60, 60, 60].map(d) })).toEqual(['deneme'])
  expect(tur({ denemeler: [58, 58, 58, 60, 60, 60].map(d) })).toEqual([])
  expect(tur({ denemeler: [20, 20, 20, 60, 60].map(d) })).toEqual([])
})
test('boş: bir derste 5', () => expect(tur({ son_deneme: [{ ders_id: 2, bos: 5 }] })).toEqual(['bos']))
test('verim: yavaş, hızlı ve yanlış; hızlı ama doğruysa uyarı yok', () => {
  const v = (son14_dk: number, son14_soru: number, son14_dogru: number) => bak({ son14_dk, son14_soru, son14_dogru, onceki14_soru: 0 }).map(u => u.baslik)
  expect([v(301, 60, 50), v(300, 60, 50), v(119, 5, 5)]).toEqual([['Süreye göre az soru'], [], []])
  expect([v(49, 100, 49), v(50, 100, 49), v(49, 100, 50)]).toEqual([['Çok hızlı ve çok yanlış'], [], []])
})
test('görev: 3 görevden azsa susar, yarısı bittiyse uyarmaz', () => {
  const g = (hafta_gorev: number, hafta_gorev_biten: number) => tur({}, { hafta_gorev, hafta_gorev_biten })
  expect([g(2, 0), g(4, 1), g(4, 2)]).toEqual([[], ['gorev'], []])
})

const k = (tarih: string, ders_id: number, konu_id: number, dogru: number, yanlis: number, sure_dk = 30): Kayit =>
  ({ id: 0, ogrenci_id: 'a', tarih, ders_id, konu_id, kaynak_id: null, sure_dk, dogru, yanlis, bos: 0, aciklama: null })
test('haftalar pazartesi başlar, boş hafta 0 görünür', () => {
  const h = haftalikToplam([k('2027-01-04', 1, 1, 8, 2), k('2027-01-03', 1, 1, 5, 0), k('2027-01-03', 2, 2, 5, 0)], BUGUN, 3)
  expect(h.map(x => [x.pazartesi, x.soru, x.dk, x.gun])).toEqual([['2026-12-21', 0, 0, 0], ['2026-12-28', 10, 60, 1], ['2027-01-04', 10, 30, 1]])
})
test('ders dağılımı bütün dersleri, konu tablosu en zayıfı başta verir', () => {
  const kayitlar = [k(BUGUN, 2, 7, 9, 1), k(BUGUN, 2, 8, 2, 8), k(BUGUN, 1, 1, 0, 0)]
  expect(dersDagilimi(kayitlar, DERSLER).map(x => x.soru)).toEqual([0, 20, 0, 0, 0, 0])
  expect(konuTablosu(kayitlar).map(x => x.konu_id)).toEqual([8, 7])
})
test('ağırlıklı net elle hesapla aynı; eksik derste çıkmaz', () => {
  const s = DERSLER.map(d => ({ ders_id: d.id, dogru: d.id <= 3 ? 17 : 8, yanlis: d.id <= 3 ? 3 : 0, bos: 0 }))
  expect(agirlikliNet(s, DERSLER)).toEqual({ net: 16 * 4 * 3 + 8 * 3, enCok: 270 })
  expect(agirlikliNet(s.slice(1), DERSLER)).toBeNull()
})
