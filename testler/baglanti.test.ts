import { expect, test } from 'vitest'
import { baglantiCoz, metniAyir } from '../src/baglanti'
test('video adresini tanır, başı eksik adresi tamamlar', () => {
  expect(baglantiCoz('https://www.youtube.com/watch?v=abc')).toEqual({ url: 'https://www.youtube.com/watch?v=abc', site: 'youtube.com', video: true })
  expect(baglantiCoz('youtu.be/abc')?.url).toBe('https://youtu.be/abc')
  expect(baglantiCoz('https://youtube.com.kotu.site/x')?.video).toBe(false)
})
test('zararlı ya da bozuk adresi kabul etmez', () => {
  for (const x of ['javascript:alert(1)', 'data:text/html,x', 'merhaba', 'iki kelime.com', 'https://a@kotu.site', '']) expect(baglantiCoz(x)).toBeNull()
})
test('metinden adresi ayırır, yazıyı ve noktalamayı korur', () => {
  expect(metniAyir('Şunu izle: https://youtu.be/abc, çok güzel')).toMatchObject({ yazi: 'Şunu izle: , çok güzel', baglantilar: [{ site: 'youtu.be' }] })
  expect(metniAyir('Bak (https://youtu.be/abc).').baglantilar[0]?.url).toBe('https://youtu.be/abc')
  expect(metniAyir('Aferin!\nDevam')).toEqual({ yazi: 'Aferin!\nDevam', baglantilar: [] })
  expect(metniAyir('https://youtu.be/a https://youtu.be/a').baglantilar).toHaveLength(1)
})
