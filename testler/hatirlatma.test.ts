import { expect, test } from 'vitest'
import { kayitHatirlatmasi, turkiyeSaati } from '../src/hatirlatma'
const [ONCE, DUN, BUGUN] = ['2027-01-03', '2027-01-04', '2027-01-05']
const gun = (kayitlar: string[], saat: number) => kayitHatirlatmasi(kayitlar, BUGUN, saat)?.gun ?? null
test('akşam bugünü sorar, kayıt girilince susar', () => {
  expect([gun([DUN], 17), gun([DUN], 18), gun([], 23), gun([BUGUN], 20)]).toEqual([null, 'bugun', 'bugun', null])
})
test('gündüz yalnız boş kalan dünü sorar', () => {
  expect([gun([ONCE], 9), gun([ONCE, DUN], 9), gun([ONCE, BUGUN], 9), gun([], 9)]).toEqual(['dun', null, null, null])
  expect(kayitHatirlatmasi([ONCE], BUGUN, 9)?.tarih).toBe(DUN)
})
test('saat cihazın değil Türkiye saatidir', () => {
  expect(turkiyeSaati(new Date('2027-01-05T15:00:00Z'))).toBe(18)
  expect(turkiyeSaati(new Date('2027-01-05T21:30:00Z'))).toBe(0)
})
