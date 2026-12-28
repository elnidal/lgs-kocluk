import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import { expect, test, vi } from 'vitest'
vi.mock('../src/ayar', () => ({ LGS_TARIHI: '2027-06-13' }))
import { analizGirdisi } from '../src/analiz'
import { bugun, gunEkle } from '../src/tarih'
import type { Deneme, Ders, Kayit } from '../src/veri/arayuz'

const A = '00000000-0000-0000-0000-000000000001'
const BOS = '00000000-0000-0000-0000-000000000002'

test('veritabanı görünümü ile demo hesabı aynı sonucu verir', async () => {
  const db = new PGlite()
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select '${A}'::uuid $$;`)
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'))
  await db.exec(`insert into auth.users values ('${A}'), ('${BOS}');
    insert into profiller (id, ad_soyad, kullanici_adi, rol) values ('${A}', 'Öğrenci A', 'ogra', 'ogrenci'), ('${BOS}', 'Öğrenci B', 'ogrb', 'ogrenci');`)
  const dersler = (await db.query<Ders>('select id, ad, sira, deneme_soru from dersler order by id')).rows
  const konular = (await db.query<{ id: number; ders_id: number }>('select id, ders_id from konular order by id')).rows
  const gun = (g: number) => gunEkle(bugun(), -g)

  // Pencere sınırları (13/14, 27/28, 59/60. gün) ve sorusuz kayıtlar özellikle var.
  const kayitlar: Kayit[] = [0, 1, 5, 13, 14, 15, 27, 28, 40, 59, 60, 75].flatMap((g, i) => [0, 1, 2].map(j => {
    const konu = konular[(i % 3) * 9 + j]!
    const soru = j === 2 && i % 2 === 0 ? 0 : 1
    return { id: i * 3 + j + 1, ogrenci_id: A, tarih: gun(g), ders_id: konu.ders_id, konu_id: konu.id, kaynak_id: null, sure_dk: 20 + i, dogru: soru * (7 + i), yanlis: soru * (3 + j), bos: soru * 2, aciklama: null }
  }))
  // Aynı günde iki deneme ve arada branş denemesi.
  const denemeler: Deneme[] = [50, 40, 30, 20, 20, 12, 9, 3, 3].map((g, i) => ({
    id: i + 1, ogrenci_id: A, tarih: gun(g), ad: `Deneme ${i}`, aciklama: null,
    sonuclar: dersler.filter(d => (i === 5 || i === 8 ? d.id <= 2 : true)).map(d => ({ ders_id: d.id, dogru: 2 + (i % 4), yanlis: 1, bos: d.deneme_soru! - 3 - (i % 4) })),
  }))
  for (const k of kayitlar)
    await db.exec(`insert into calisma_kayitlari (ogrenci_id, tarih, ders_id, konu_id, sure_dk, dogru, yanlis, bos)
      values ('${A}', '${k.tarih}', ${k.ders_id}, ${k.konu_id}, ${k.sure_dk}, ${k.dogru}, ${k.yanlis}, ${k.bos})`)
  for (const d of denemeler) {
    await db.exec(`insert into denemeler (id, ogrenci_id, tarih, ad) overriding system value values (${d.id}, '${A}', '${d.tarih}', '${d.ad}')`)
    for (const s of d.sonuclar) await db.exec(`insert into deneme_dersleri values (${d.id}, '${A}', ${s.ders_id}, ${s.dogru}, ${s.yanlis}, ${s.bos})`)
  }
  const satir = (await db.query<{ j: unknown }>('select to_jsonb(a) as j from ogrenci_analiz a order by ogrenci_id')).rows.map(x => x.j)
  const beklenen = analizGirdisi(A, kayitlar, denemeler, dersler, bugun())
  expect(satir).toEqual([beklenen, analizGirdisi(BOS, [], [], dersler, bugun())])
  // Karşılaştırma boş listelerle geçmesin.
  expect([beklenen.konular.length > 0, beklenen.denemeler.length, beklenen.son_deneme.length]).toEqual([true, 6, 2])
}, 60000)
