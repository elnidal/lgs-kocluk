import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { gununSozu, SOZLER } from '../src/sozler'
import { gunEkle } from '../src/tarih'
test('söz her gün değişir, hepsi sırayla gelir, eski tarihte de çalışır', () => {
  const gunler = SOZLER.map((_, i) => gununSozu(gunEkle('2026-12-28', i)))
  expect(new Set(gunler).size).toBe(SOZLER.length)
  expect(SOZLER).toContain(gununSozu('2025-06-01'))
})
