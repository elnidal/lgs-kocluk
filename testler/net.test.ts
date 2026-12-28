import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { netHesapla, netMetni } from '../src/yardimcilar'
// Beklenen değerler elle hesaplandı.
test('net = doğru - yanlış / 3', () => {
  const n = (dogru: number, yanlis: number) => netMetni(netHesapla([{ dogru, yanlis }]))
  expect([n(15, 3), n(17, 1), n(16, 2), n(0, 1), n(20, 0), n(0, 0)]).toEqual(['14', '16,67', '15,33', '-0,33', '20', '0'])
})
test('toplam net, yuvarlanmış ders netlerinden değil toplam doğru ve yanlıştan çıkar', () => {
  expect(netHesapla([{ dogru: 17, yanlis: 1 }, { dogru: 12, yanlis: 1 }, { dogru: 9, yanlis: 1 }])).toBe(37)
  expect(netMetni(netHesapla([]))).toBe('0')
})
