import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import { beforeAll, describe, expect, test } from 'vitest'

const id = (n: number) => `00000000-0000-0000-0000-00000000000${n}`
const [YON, KOC1, KOC2, A, B, KAPALI] = [1, 2, 3, 4, 5, 6].map(id)
const BUGUN = `(now() at time zone 'Europe/Istanbul')::date`
let db: PGlite

async function olarak<T = any>(kim: string | null, sql: string): Promise<T[]> {
  await db.exec(`begin; set local role ${kim ? 'authenticated' : 'anon'}; set local request.jwt.claim.sub = '${kim ?? ''}'`)
  try {
    const r = await db.query<T>(sql)
    await db.exec('commit')
    return r.rows
  } catch (e) {
    await db.exec('rollback')
    throw e
  }
}
const kayit = (ogr: string, tarih = BUGUN, ek = '') =>
  `insert into calisma_kayitlari (ogrenci_id, tarih, ders_id, konu_id, sure_dk, dogru, yanlis, bos${ek ? ', kaynak_id' : ''})
   values ('${ogr}', ${tarih}, 901, 9001, 40, 15, 3, 2${ek ? `, ${ek}` : ''}) returning id`

beforeAll(async () => {
  db = new PGlite()
  // Supabase'in hazır ortamının taklidi: geniş varsayılan izinler dahil.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;`)
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'))
  await db.exec(`
    insert into auth.users select unnest(array['${[YON, KOC1, KOC2, A, B, KAPALI].join("','")}']::uuid[]);
    insert into profiller (id, ad_soyad, kullanici_adi, rol, koc_id, aktif) values
      ('${YON}','Yönetici','yonetici','yonetici',null,true),
      ('${KOC1}','Koç Bir','koc1','ogretmen',null,true),
      ('${KOC2}','Koç İki','koc2','ogretmen',null,true),
      ('${A}','Öğrenci A','ogra','ogrenci','${KOC1}',true),
      ('${B}','Öğrenci B','ogrb','ogrenci','${KOC2}',true),
      ('${KAPALI}','Kapalı','kapali','ogrenci','${KOC1}',false);
    insert into dersler (id, ad, sira) values (901,'Test dersi',91),(902,'Öteki ders',92);
    insert into konular (id, ders_id, ad, sira) values (9001,901,'Konu',1),(9002,902,'Öteki konu',1);
    insert into kaynaklar (id, ogrenci_id, ders_id, ad) overriding system value values (501,'${A}',901,'A kitabı'),(502,'${B}',901,'B kitabı');
    insert into calisma_kayitlari (ogrenci_id, tarih, ders_id, konu_id, sure_dk, dogru, yanlis, bos) values
      ('${A}', ${BUGUN}, 901, 9001, 30, 10, 5, 5), ('${KAPALI}', ${BUGUN}, 901, 9001, 30, 1, 1, 1),
      ('${A}', ${BUGUN} - 20, 901, 9001, 60, 50, 0, 0);`)
}, 60000)

describe('öğrenci', () => {
  test('yalnız kendi verisini görür', async () => {
    for (const t of ['calisma_kayitlari', 'kaynaklar']) {
      const r = await olarak(A, `select distinct ogrenci_id from ${t}`)
      expect(r).toEqual([{ ogrenci_id: A }])
    }
    expect(await olarak(B, 'select * from calisma_kayitlari')).toEqual([])
    for (const g of ['ogrenci_ozet', 'ogrenci_analiz'])
      expect((await olarak(A, `select ogrenci_id from ${g}`)).map(x => x.ogrenci_id)).toEqual([A])
  })
  test('profilde yalnız kendini görür, koçun yalnız adını alır', async () => {
    const r = await olarak(A, 'select id from profiller order by id')
    expect(r.map(x => x.id)).toEqual([A])
    expect(await olarak(A, 'select koc_adim() as ad')).toEqual([{ ad: 'Koç Bir' }])
    expect(await olarak(KOC1, 'select koc_adim() as ad')).toEqual([{ ad: null }])
    await expect(olarak(null, 'select koc_adim()')).rejects.toThrow(/permission denied/)
  })
  test('kendi kaydını girer, düzeltir, siler', async () => {
    const [{ id: k }] = await olarak(B, kayit(B))
    expect(await olarak(B, `update calisma_kayitlari set dogru = 16 where id = ${k} returning dogru`)).toEqual([{ dogru: 16 }])
    expect(await olarak(B, `delete from calisma_kayitlari where id = ${k} returning id`)).toHaveLength(1)
  })
  test('başkası adına ya da başkasının kaynağıyla kayıt giremez', async () => {
    await expect(olarak(A, kayit(B))).rejects.toThrow()
    await expect(olarak(A, kayit(A, BUGUN, '502'))).rejects.toThrow()
  })
  test('başkasının kaydını değiştiremez', async () => {
    expect(await olarak(B, `update calisma_kayitlari set dogru = 0 where ogrenci_id = '${A}' returning id`)).toEqual([])
    expect(await olarak(B, `delete from calisma_kayitlari where ogrenci_id = '${A}' returning id`)).toEqual([])
  })
  test('tarih sınırı: 7 gün geri olur, 8 gün geri ve yarın olmaz', async () => {
    await olarak(B, kayit(B, `${BUGUN} - 7`))
    await expect(olarak(B, kayit(B, `${BUGUN} - 8`))).rejects.toThrow()
    await expect(olarak(B, kayit(B, `${BUGUN} + 1`))).rejects.toThrow()
    await olarak(B, `delete from calisma_kayitlari`)
  })
  test('rolünü, koçunu, durumunu değiştiremez; profil ekleyemez', async () => {
    await expect(olarak(A, `update profiller set rol = 'yonetici' where id = '${A}'`)).rejects.toThrow()
    expect(await olarak(A, `update profiller set koc_id = '${KOC2}' where id = '${A}' returning id`)).toEqual([])
    await expect(olarak(A, `insert into profiller (id, ad_soyad, kullanici_adi, rol) values ('${id(9)}','x','xxx','yonetici')`)).rejects.toThrow()
  })
  test('konu ile ders uyuşmazsa ve sayı eksi olursa kayıt olmaz', async () => {
    await expect(olarak(A, kayit(A).replace('9001', '9002'))).rejects.toThrow()
    await expect(olarak(A, kayit(A).replace('15, 3, 2', '-1, 3, 2'))).rejects.toThrow()
  })
})

describe('hedefler', () => {
  const yaz = (kim: string, lise: string, puan = 450) => `insert into hedefler (ogrenci_id, lise, puan) values ('${kim}', '${lise}', ${puan})
    on conflict (ogrenci_id) do update set ogrenci_id = excluded.ogrenci_id, lise = excluded.lise, puan = excluded.puan returning lise`
  test('öğrenci kendi hedefini yazar ve değiştirir', async () => {
    expect(await olarak(A, yaz(A, 'Örnek Lise'))).toEqual([{ lise: 'Örnek Lise' }])
    expect(await olarak(A, yaz(A, 'Öteki Lise'))).toEqual([{ lise: 'Öteki Lise' }])
    await expect(olarak(A, yaz(A, 'x', 501))).rejects.toThrow()
  })
  test('başka öğrenci göremez, yazamaz; öğretmen görür ama yazamaz', async () => {
    expect(await olarak(B, 'select * from hedefler')).toEqual([])
    await expect(olarak(B, yaz(A, 'x'))).rejects.toThrow()
    expect(await olarak(KOC2, 'select lise from hedefler')).toEqual([{ lise: 'Öteki Lise' }])
    await expect(olarak(KOC2, yaz(A, 'x'))).rejects.toThrow()
    await expect(olarak(null, 'select * from hedefler')).rejects.toThrow(/permission denied/)
  })
})

describe('öğretmen', () => {
  test('bütün öğrencileri görür, özet son 7 günü sayar, kayıtsız öğrenci de listede', async () => {
    const r = await olarak(KOC1, 'select * from ogrenci_ozet')
    const a = r.find(x => x.ogrenci_id === A), b = r.find(x => x.ogrenci_id === B)
    expect(a).toMatchObject({ hafta_soru: 20, hafta_dk: 30, hafta_gun: 1 })
    expect(a.gunler).toHaveLength(1)
    expect(b).toMatchObject({ hafta_soru: 0, hafta_dk: 0, hafta_gun: 0, gunler: [], son_kayit: null })
  })
  test('kayıt giremez, değiştiremez, profil değiştiremez', async () => {
    await expect(olarak(KOC1, kayit(A))).rejects.toThrow()
    expect(await olarak(KOC1, `update calisma_kayitlari set dogru = 0 returning id`)).toEqual([])
    expect(await olarak(KOC1, `delete from calisma_kayitlari returning id`)).toEqual([])
    expect(await olarak(KOC1, `update profiller set koc_id = '${KOC1}' where id = '${B}' returning id`)).toEqual([])
  })
})

describe('yönetici ve dışarısı', () => {
  test('hesap işlevi varsayılan izin olmadan da profil okur, ekler ve aktif günceller', async () => {
    const r = await db.query<any>(`select
      has_table_privilege('service_role','public.profiller','select') s,
      has_table_privilege('service_role','public.profiller','insert') i,
      has_column_privilege('service_role','public.profiller','aktif','update') sa,
      has_column_privilege('authenticated','public.profiller','aktif','update') aa`)
    expect(r.rows).toEqual([{ s: true, i: true, sa: true, aa: false }])
  })
  test('yönetici koç atar ama öğrenciyi koç yapamaz, doğrudan aktif değiştiremez, rol yükseltemez', async () => {
    expect(await olarak(YON, `update profiller set koc_id = '${KOC1}' where id = '${B}' returning id`)).toHaveLength(1)
    await expect(olarak(YON, `update profiller set koc_id = '${A}' where id = '${B}'`)).rejects.toThrow()
    await expect(olarak(YON, `update profiller set aktif = false where id = '${YON}'`)).rejects.toThrow()
    await expect(olarak(YON, `update profiller set aktif = false where id = '${B}'`)).rejects.toThrow()
    await expect(olarak(YON, `update profiller set rol = 'yonetici' where id = '${B}'`)).rejects.toThrow()
  })
  test('kapalı hesap kendi profilini bile görmez, kayıt giremez', async () => {
    expect(await olarak(KAPALI, 'select * from profiller')).toEqual([])
    expect(await olarak(KAPALI, 'select koc_adim() as ad')).toEqual([{ ad: null }])
    expect(await olarak(KAPALI, 'select * from calisma_kayitlari')).toEqual([])
    await expect(olarak(KAPALI, kayit(KAPALI))).rejects.toThrow()
  })
  test('giriş yapmayan hiçbir tabloyu okuyamaz', async () => {
    for (const t of ['profiller', 'dersler', 'konular', 'kaynaklar', 'calisma_kayitlari', 'ogrenci_ozet', 'ogrenci_analiz'])
      await expect(olarak(null, `select * from ${t}`)).rejects.toThrow(/permission denied/)
  })
})

describe('görev ve dönüt', () => {
  // Bu noktada A ve B'nin koçu KOC1 (yönetici testi B'yi taşıdı); ayrım için B, KOC2'ye alınır.
  const gorev = (kime: string, ek = '') => `insert into gorevler (ogrenci_id, tarih, ders_id, konu_id, baslik, hedef_soru)
    values ('${kime}', ${BUGUN}, 901, ${ek || 9001}, 'Test görevi', 20) returning id`
  const donut = (kime: string) => `insert into donutler (ogrenci_id, metin) values ('${kime}', 'Güzel gidiyorsun') returning id`
  let g: number, d: number
  beforeAll(async () => {
    await db.exec(`update profiller set koc_id = '${KOC2}' where id = '${B}'`)
    g = (await olarak(KOC1, gorev(A)))[0].id
    d = (await olarak(KOC1, donut(A)))[0].id
  })
  test('koç yalnız kendi öğrencisine, yönetici herkese yazar', async () => {
    for (const sql of [gorev(B), donut(B), gorev(KOC2)]) await expect(olarak(KOC1, sql)).rejects.toThrow()
    expect(await olarak(YON, gorev(B))).toHaveLength(1)
    await expect(olarak(KOC1, gorev(A, '9002'))).rejects.toThrow()
  })
  test('başka koç görür ama değiştiremez, silemez; görev başka öğrenciye taşınamaz', async () => {
    expect(await olarak(KOC2, `select id from gorevler where id = ${g}`)).toHaveLength(1)
    expect(await olarak(KOC2, `update gorevler set baslik = 'xx' where id = ${g} returning id`)).toEqual([])
    expect(await olarak(KOC2, `delete from gorevler where id = ${g} returning id`)).toEqual([])
    expect(await olarak(KOC2, `delete from donutler where id = ${d} returning id`)).toEqual([])
    await expect(olarak(KOC1, `update gorevler set ogrenci_id = '${B}' where id = ${g}`)).rejects.toThrow()
  })
  test('öğrenci kendi görevini işaretler, içeriğini değiştiremez, silemez, kendine görev yazamaz', async () => {
    expect(await olarak(A, `select gorev_isaretle(${g}, true) as t`)).toEqual([{ t: true }])
    const ozet = await olarak(KOC1, `select hafta_gorev, hafta_gorev_biten, hafta_soru from ogrenci_ozet where ogrenci_id = '${A}'`)
    expect(ozet).toEqual([{ hafta_gorev: 1, hafta_gorev_biten: 1, hafta_soru: 20 }])
    expect(await olarak(A, `update gorevler set baslik = 'kolay' where id = ${g} returning id`)).toEqual([])
    expect(await olarak(A, `delete from gorevler where id = ${g} returning id`)).toEqual([])
    await expect(olarak(A, gorev(A))).rejects.toThrow()
    await expect(olarak(A, `update gorevler set tamamlandi = now() where id = ${g}`)).rejects.toThrow()
  })
  test('öğrenci başkasının görevini ve dönütünü göremez, işaretleyemez', async () => {
    expect(await olarak(B, `select id from gorevler where ogrenci_id = '${A}'`)).toEqual([])
    expect(await olarak(B, 'select id from donutler')).toEqual([])
    expect(await olarak(B, `select gorev_isaretle(${g}, false) as t`)).toEqual([{ t: false }])
    expect(await olarak(B, `select donut_okundu(${d}) as t`)).toEqual([{ t: false }])
    expect(await olarak(KOC1, `select donut_okundu(${d}) as t`)).toEqual([{ t: false }])
  })
  test('öğrenci dönütü okur, okundu bilgisi koça görünür', async () => {
    expect(await olarak(A, `select donut_okundu(${d}) as t`)).toEqual([{ t: true }])
    expect((await olarak(KOC1, `select okundu from donutler where id = ${d}`))[0].okundu).not.toBeNull()
  })
  test('öğrenci kendi koçuna soru/fotoğraf gönderebilir, başkasınınkine gönderemez', async () => {
    const [{ id: od }] = await olarak(A, `insert into donutler (ogrenci_id, metin, ek_yol) values ('${A}', 'Bu soruyu yapamadım', '${A}/soru.jpg') returning id`)
    expect(od).toBeGreaterThan(0)
    await expect(olarak(A, `insert into donutler (ogrenci_id, metin) values ('${B}', 'Merhaba')`)).rejects.toThrow()
    expect(await olarak(A, `delete from donutler where id = ${d} returning id`)).toEqual([])
    expect(await olarak(A, `delete from donutler where id = ${od} returning id`)).toHaveLength(1)
  })
  test('giriş yapmayan okuyamaz ve işlev çağıramaz', async () => {
    for (const sql of ['select * from gorevler', 'select * from donutler', `select gorev_isaretle(${g}, true)`, `select donut_okundu(${d})`, `select off_gun_belirle('${A}', 7)`])
      await expect(olarak(null, sql)).rejects.toThrow(/permission denied/)
  })
  test('off günü: öğrenci kendi için, koç kendi öğrencisi için, yönetici herkes için ayarlar', async () => {
    expect(await olarak(A, `select off_gun_belirle('${A}', 7) as t`)).toEqual([{ t: true }])
    expect((await olarak(A, `select off_gun from profiller where id = '${A}'`))[0].off_gun).toBe(7)
    expect(await olarak(A, `select off_gun_belirle('${B}', 6) as t`)).toEqual([{ t: false }])
    expect(await olarak(KOC1, `select off_gun_belirle('${A}', 6) as t`)).toEqual([{ t: true }])
    expect(await olarak(KOC1, `select off_gun_belirle('${B}', 6) as t`)).toEqual([{ t: false }])
    expect(await olarak(YON, `select off_gun_belirle('${B}', null) as t`)).toEqual([{ t: true }])
    expect(await olarak(KAPALI, `select off_gun_belirle('${KAPALI}', 7) as t`)).toEqual([{ t: false }])
    await expect(olarak(A, `select off_gun_belirle('${A}', 8)`)).rejects.toThrow()
  })
})

describe('deneme ve kitap', () => {
  const kaydet = (id: number | string, sonuclar: object, tarih = BUGUN) =>
    `select deneme_kaydet(${id}, ${tarih}, 'Deneme 1', null, '${JSON.stringify(sonuclar)}'::jsonb) as id`
  const TR = { ders_id: 1, dogru: 15, yanlis: 3, bos: 2 }
  const DIN = { ders_id: 5, dogru: 9, yanlis: 1, bos: 0 }
  const say = async () => (await db.query<any>('select (select count(*) from denemeler)::int d, (select count(*) from deneme_dersleri)::int s')).rows[0]
  let d: number
  beforeAll(async () => { d = (await olarak(A, kaydet('null', [TR, DIN])))[0].id })
  test('öğrenci denemesini kaydeder ve düzeltir, eski ders satırı kalmaz', async () => {
    expect(await say()).toEqual({ d: 1, s: 2 })
    expect(await olarak(A, kaydet(d, [{ ...TR, dogru: 16, bos: 1 }]))).toEqual([{ id: d }])
    expect(await olarak(A, `select ogrenci_id, ders_id, dogru from deneme_dersleri`)).toEqual([{ ogrenci_id: A, ders_id: 1, dogru: 16 }])
  })
  test('hatalı sonuç hiçbir şey kaydetmez', async () => {
    const once = await say()
    for (const s of [[], [{ ...TR, bos: 3 }], [TR, { ...DIN, dogru: 10 }], [TR, TR], [{ ...TR, ders_id: 901 }], [{ ...TR, dogru: 21, bos: -4 }]])
      await expect(olarak(A, kaydet('null', s))).rejects.toThrow()
    await expect(olarak(A, kaydet(d, [{ ...TR, bos: 9 }]))).rejects.toThrow()
    await expect(olarak(A, kaydet('null', [TR], `${BUGUN} + 1`))).rejects.toThrow()
    await expect(olarak(A, kaydet('null', [TR], `date '2026-07-31'`))).rejects.toThrow()
    expect(await say()).toEqual(once)
  })
  test('başka öğrenci göremez, değiştiremez, silemez, ders ekleyemez', async () => {
    expect(await olarak(B, 'select * from denemeler')).toEqual([])
    expect(await olarak(B, 'select * from deneme_dersleri')).toEqual([])
    expect(await olarak(B, kaydet(d, [TR]))).toEqual([{ id: null }])
    expect(await olarak(B, `delete from denemeler where id = ${d} returning id`)).toEqual([])
    expect(await olarak(B, `delete from deneme_dersleri where deneme_id = ${d} returning ders_id`)).toEqual([])
    await expect(olarak(B, `insert into deneme_dersleri (deneme_id, ders_id, dogru, yanlis, bos) values (${d}, 5, 9, 1, 0)`)).rejects.toThrow()
  })
  test('öğretmen ve yönetici görür ama yazamaz; dışarıdan kimse okuyamaz', async () => {
    for (const k of [KOC1, KOC2, YON]) {
      expect(await olarak(k, 'select id from denemeler')).toHaveLength(1)
      await expect(olarak(k, kaydet('null', [TR]))).rejects.toThrow()
      expect(await olarak(k, `delete from denemeler where id = ${d} returning id`)).toEqual([])
      expect(await olarak(k, `update kaynaklar set biten = 1 where id = 501 returning id`)).toEqual([])
    }
    for (const sql of ['select * from denemeler', 'select * from deneme_dersleri', kaydet('null', [TR])])
      await expect(olarak(null, sql)).rejects.toThrow(/permission denied/)
    await expect(olarak(KAPALI, kaydet('null', [TR]))).rejects.toThrow()
  })
  test('kitap ilerlemesi: kendi kitabı olur, toplamı aşamaz, başkasınınki olmaz', async () => {
    expect(await olarak(A, `update kaynaklar set toplam = 40, biten = 40, bitis = ${BUGUN} where id = 501 returning biten`)).toEqual([{ biten: 40 }])
    await expect(olarak(A, 'update kaynaklar set biten = 41 where id = 501')).rejects.toThrow()
    expect(await olarak(B, 'update kaynaklar set biten = 1 where id = 501 returning id')).toEqual([])
  })
  test('silinen denemenin ders satırları da gider', async () => {
    expect(await olarak(A, `delete from denemeler where id = ${d} returning id`)).toHaveLength(1)
    expect(await say()).toEqual({ d: 0, s: 0 })
  })
})

describe('günlük rutinler', () => {
  const yaz = (ogr: string, tarih = BUGUN) =>
    `insert into gunluk_rutinler (ogrenci_id, tarih, kitap_dk, ekran_dk, uyku_saati, zorlayan)
     values ('${ogr}', ${tarih}, 30, 45, '23:00', 'Geometri')
     on conflict (ogrenci_id, tarih) do update set kitap_dk = excluded.kitap_dk returning kitap_dk`
  test('öğrenci kendi rutinini yazar, başkası göremez; öğretmen okur ama yazamaz', async () => {
    expect(await olarak(A, yaz(A))).toEqual([{ kitap_dk: 30 }])
    expect(await olarak(B, 'select * from gunluk_rutinler')).toEqual([])
    await expect(olarak(B, yaz(A))).rejects.toThrow()
    await expect(olarak(A, yaz(A, `${BUGUN} - 8`))).rejects.toThrow()
    expect(await olarak(KOC2, 'select kitap_dk from gunluk_rutinler')).toEqual([{ kitap_dk: 30 }])
    await expect(olarak(KOC1, yaz(A))).rejects.toThrow()
    await expect(olarak(null, 'select * from gunluk_rutinler')).rejects.toThrow(/permission denied/)
  })
})
