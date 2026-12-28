import { expect, test } from 'vitest'
import { bugun, gunEkle } from '../src/tarih'
test('gece yarısından sonra Türkiye günü esas alınır', () => {
  expect(bugun(new Date('2027-01-04T21:30:00Z'))).toBe('2027-01-05')
  expect(bugun(new Date('2027-01-04T20:30:00Z'))).toBe('2027-01-04')
})
test('gün ekleme ay ve yıl sınırını geçer', () => {
  expect(gunEkle('2027-01-03', -7)).toBe('2026-12-27')
  expect(gunEkle('2027-02-28', 1)).toBe('2027-03-01')
})
