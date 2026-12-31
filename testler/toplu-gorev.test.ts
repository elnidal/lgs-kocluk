import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { konuTablosu } from '../src/analiz'
import type { Kayit } from '../src/veri/arayuz'
import { gorevGunleri, kalanHaftaAraligi, okulSinaviMi, okulSinaviNotu } from '../src/yardimcilar'

// 2026-12-31 Perşembe
test('hafta kısayolları geçmiş gün vermez', () => {
  expect(kalanHaftaAraligi('2026-12-31', 5)).toEqual({ baslangic: '2026-12-31', bitis: '2027-01-01' })
  expect(kalanHaftaAraligi('2026-12-31', 7)).toEqual({ baslangic: '2026-12-31', bitis: '2027-01-03' })
  expect(kalanHaftaAraligi('2026-12-28', 7)).toEqual({ baslangic: '2026-12-28', bitis: '2027-01-03' })
  expect(kalanHaftaAraligi('2027-01-03', 7)).toEqual({ baslangic: '2027-01-03', bitis: '2027-01-03' })
})
test('hafta sonu "hafta içi" gelecek haftayı seçer', () => {
  expect(kalanHaftaAraligi('2027-01-02', 5)).toEqual({ baslangic: '2027-01-04', bitis: '2027-01-08' })
})
test('gün listesi verilen off gününü atlar', () => {
  expect(gorevGunleri('2026-12-31', '2027-01-03', null)).toHaveLength(4)
  expect(gorevGunleri('2026-12-31', '2027-01-03', 5)).toEqual(['2026-12-31', '2027-01-02', '2027-01-03'])
  expect(gorevGunleri('2026-12-31', '2027-01-03', 7)).toEqual(['2026-12-31', '2027-01-01', '2027-01-02'])
  expect(gorevGunleri('2026-12-31', '2026-12-30', null)).toEqual([])
  expect(gorevGunleri('2026-12-01', '2027-01-01', null)).toEqual([])
})
test('okul sınavı kaydı tanınır ve konu tablosuna girmez', () => {
  const k = (aciklama: string | null, dogru = 0): Kayit => ({
    id: 1, ogrenci_id: 'a', tarih: '2026-12-31', ders_id: 1, konu_id: 7, kaynak_id: null,
    sure_dk: 45, dogru, yanlis: 0, bos: 0, aciklama,
  })
  expect(okulSinaviMi(k(okulSinaviNotu('')))).toBe(true)
  expect(okulSinaviMi(k(okulSinaviNotu(' 2. yazılı ')))).toBe(true)
  expect(okulSinaviMi(k(okulSinaviNotu(''), 5))).toBe(false)
  expect(okulSinaviMi(k(null))).toBe(false)
  expect(okulSinaviMi(k('Okul sınavıma benzer test'))).toBe(false)
  expect(konuTablosu([k(okulSinaviNotu('')), k(null, 3)])).toHaveLength(1)
  expect(konuTablosu([k(okulSinaviNotu(''))])).toEqual([])
})
