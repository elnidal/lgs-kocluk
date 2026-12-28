import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { lgsKalanGun, motivasyonCumlesi, ustUsteGunSayisi } from '../src/yardimcilar'
test('seri bugün kayıt girilmeden bozulmaz, bir gün boş geçince biter', () => {
  expect(ustUsteGunSayisi(new Set(['2027-01-03', '2027-01-04']), '2027-01-05')).toBe(2)
  expect(ustUsteGunSayisi(new Set(['2027-01-04', '2027-01-05']), '2027-01-05')).toBe(2)
  expect(ustUsteGunSayisi(new Set(['2027-01-02', '2027-01-03']), '2027-01-05')).toBe(0)
  expect(motivasyonCumlesi(1, 20, false)).not.toContain('Bugün de')
})
test('LGS sayacı', () => {
  expect(lgsKalanGun('2026-12-28')).toBe(167)
  expect(lgsKalanGun('2027-06-13')).toBe(0)
  expect(lgsKalanGun('2027-06-14')).toBeNull()
})
