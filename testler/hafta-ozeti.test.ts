import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { haftaOzetiKur } from '../src/haftaOzeti'
import type { Ders, Donut, Gorev, Kayit } from '../src/veri/arayuz'

const PZT = '2027-01-04'
const DERSLER: Ders[] = ['Türkçe', 'Matematik', 'Fen'].map((ad, i) => ({ id: i + 1, ad, sira: i + 1, deneme_soru: 20 }))
const k = (tarih: string, ders_id: number, dogru: number, aciklama: string | null = null): Kayit =>
  ({ id: 0, ogrenci_id: 'a', tarih, ders_id, konu_id: 1, kaynak_id: null, sure_dk: 30, dogru, yanlis: 0, bos: 0, aciklama })
const d = (yazan_id: string | null, metin: string, olusturma: string): Donut =>
  ({ id: 0, ogrenci_id: 'a', yazan_id, metin, okundu: null, olusturma })
const kur = (o: Partial<Parameters<typeof haftaOzetiKur>[0]> = {}) => haftaOzetiKur({
  ogrenci: { id: 'a', ad_soyad: 'A B' }, pazartesi: PZT, simdi: '2027-01-06', kayitlar: [], dersler: DERSLER,
  gorevler: [], donutler: [], adBul: id => (id === 'koc' ? 'Koç Adı' : null), ...o,
})

test('günler, dersler ve önceki hafta doğru haftaya yazılır', () => {
  const o = kur({ kayitlar: [
    k('2027-01-03', 1, 7), k(PZT, 1, 10), k(PZT, 2, 30), k('2027-01-05', 1, 0, 'Okul sınavına çalışıldı'), k('2027-01-10', 2, 5), k('2027-01-11', 3, 99),
  ] })
  expect(o.gunler).toEqual([40, 0, null, null, null, null, 5])
  expect(o.dersler).toEqual([{ ad: 'Matematik', soru: 35 }, { ad: 'Türkçe', soru: 10 }])
  expect([o.oncekiSoru, o.dk]).toEqual([7, 120])
  expect(kur().oncekiSoru).toBeNull()
})
test('hafta sürüyor mu, bitti mi, geçmiş mi', () =>
  expect(['2027-01-04', '2027-01-09', '2027-01-10', '2027-01-11'].map(simdi => kur({ simdi }).durum)).toEqual(['suruyor', 'suruyor', 'bitti', 'gecmis']))
test('koç notu: öğrencinin mesajı, başka hafta ve yalnız bağlantı sayılmaz; en yenisi alınır', () => {
  const ana = [d('koc', 'Eski', '2027-01-04T09:00:00Z'), d('koc', 'Güzel gidiyor https://youtu.be/x', '2027-01-05T09:00:00Z')]
  const o = kur({ donutler: [...ana, d('a', 'Hocam sorum var', '2027-01-06T09:00:00Z'), d('koc', 'https://youtu.be/y', '2027-01-06T10:00:00Z'), d('koc', 'Sonraki', '2027-01-12T09:00:00Z')] })
  expect(o.kocNotu).toEqual({ yazan: 'Koç Adı', metin: 'Güzel gidiyor' })
  expect(kur({ donutler: [d('a', 'x', '2027-01-06T09:00:00Z')] }).kocNotu).toBeNull()
  expect(kur({ donutler: [d('koc', 'u'.repeat(300), '2027-01-06T09:00:00Z')] }).kocNotu?.metin).toHaveLength(141)
})
test('görev sayısı', () =>
  expect(kur({ gorevler: [{ tamamlandi: 'x' }, { tamamlandi: null }] as Gorev[] }).gorev).toEqual({ biten: 1, toplam: 2 }))
