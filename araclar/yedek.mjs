// Yedek alma ve yedeği deneme. Kullanım: npm run yedek | npm run yedek:dene
// Yedek gerçek öğrenci verisi ve şifre özetleri içerir: proje klasörüne, depoya, yapay zekâ araçlarına konmaz.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

process.umask(0o077) // Oluşan her şeyi yalnız bu kullanıcı okur.
const PROJE = join(dirname(fileURLToPath(import.meta.url)), '..')
const KLASOR = process.env.YEDEK_KLASORU ?? join(homedir(), 'LGS-Kocluk-Yedek')
const REF = 'wvvjjhgqylwskxnvxras'
const PG = '/opt/homebrew/opt/libpq/bin'
const EK_YOLU = /^[0-9a-f-]{36}\/[\w-][\w.-]*$/

const dur = ileti => { console.error(`\nHATA: ${ileti}`); process.exit(1) }
const anahtarlik = ad => {
  try {
    return execFileSync('security', ['find-generic-password', '-s', ad, '-w'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch { return null }
}

async function al() {
  if (!existsSync(join(PG, 'pg_dump'))) dur('pg_dump bulunamadı. Kur: brew install libpq')
  const env = { ...process.env }
  let baglanti = process.env.YEDEK_BAGLANTI // Yalnız sahte veriyle deneme için.
  if (!baglanti) {
    env.PGPASSWORD = anahtarlik('lgs-kocluk-db')
    if (!env.PGPASSWORD) dur('Veritabanı şifresi Anahtar Zinciri\'nde yok. Kaydet:\n  security add-generic-password -U -a lgs -s lgs-kocluk-db -w')
    baglanti = `host=aws-0-eu-central-1.pooler.supabase.com port=5432 user=postgres.${REF} dbname=postgres sslmode=require connect_timeout=15`
  }
  const pg = (komut, ...arg) => {
    try {
      return execFileSync(join(PG, komut), ['-w', '-d', baglanti, ...arg], { env, encoding: 'utf8', maxBuffer: 2 ** 30, stdio: ['ignore', 'pipe', 'pipe'] })
    } catch (e) { return dur(`${komut} çalışmadı, yedek alınmadı.\n${e.stderr ?? e.message}`) }
  }

  // Önce geçici ada yazılır; yarım kalan iş tamam yedek gibi görünmez.
  const ad = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Istanbul' }).replace(' ', '_').replaceAll(':', '-')
  const gecici = join(KLASOR, `YARIM-${ad}`)
  mkdirSync(join(gecici, 'ekler'), { recursive: true })

  const ortak = ['--no-owner', '--no-privileges']
  writeFileSync(join(gecici, 'veri.sql'), pg('pg_dump', ...ortak, '--data-only', '--column-inserts', '-t', 'auth.users', '-t', 'auth.identities', '-t', 'public.*'))
  writeFileSync(join(gecici, 'auth-tablo.sql'), pg('pg_dump', ...ortak, '--schema-only', '--section=pre-data', '-t', 'auth.users', '-t', 'auth.identities'))

  const yollar = JSON.parse(pg('psql', '-XAtc', "select coalesce(json_agg(name order by name), '[]') from storage.objects where bucket_id = 'ekler'"))
  let inen = 0
  if (yollar.length > 0) {
    const gizli = anahtarlik('lgs-kocluk-secret')
    if (gizli) {
      const { createClient } = await import('@supabase/supabase-js')
      const kova = createClient(`https://${REF}.supabase.co`, gizli, { auth: { persistSession: false } }).storage.from('ekler')
      for (const yol of yollar) {
        if (!EK_YOLU.test(yol)) { console.error(`Ek atlandı, beklenmeyen ad: ${yol}`); continue }
        const { data, error } = await kova.download(yol)
        if (error) { console.error(`Ek indirilemedi: ${yol}`); continue }
        const hedef = join(gecici, 'ekler', yol)
        mkdirSync(dirname(hedef), { recursive: true })
        writeFileSync(hedef, Buffer.from(await data.arrayBuffer()))
        inen++
      }
    }
  }
  writeFileSync(join(gecici, 'bilgi.json'), JSON.stringify({ alindi: new Date().toISOString(), ek: yollar.length, inen_ek: inen }, null, 2))
  const klasor = join(KLASOR, ad)
  renameSync(gecici, klasor)
  console.log(`Yedek alındı: ${klasor}`)
  if (inen < yollar.length) {
    console.log(`DİKKAT: ${yollar.length} fotoğraf/PDF ekinden ${inen} tanesi indi. Ekler için gizli anahtar gerekir:\n  security add-generic-password -U -a lgs -s lgs-kocluk-secret -w`)
  }
  await dene(klasor)
}

/** Yedeği bilgisayarın içinde, geçici ve boş bir veritabanına yükler; canlı siteye hiç bağlanmaz. */
async function dene(klasor) {
  const { PGlite } = await import('@electric-sql/pglite')
  const oku = dosya => readFileSync(join(klasor, dosya), 'utf8').replace(/^\\(un)?restrict \w+$/gm, '')
  const veri = oku('veri.sql')
  if (!veri.includes('PostgreSQL database dump complete')) dur('Yedek dosyası yarım kalmış.')
  const db = new PGlite()
  const satirlar = async sql => (await db.query(sql)).rows
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls; create schema auth;')
    await db.exec(oku('auth-tablo.sql'))
    await db.exec(`reset all;
      alter table auth.users add primary key (id);
      create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`)
    const gocler = join(PROJE, 'supabase/migrations')
    for (const f of readdirSync(gocler).filter(f => f.endsWith('.sql')).sort()) await db.exec(readFileSync(join(gocler, f), 'utf8'))

    // SQL dosyalarının koyduğu hazır satırlar (ders, konu) yedekteki satırlara yer açar.
    const tablolar = (await satirlar("select format('%I.%I', schemaname, tablename) as t from pg_tables where schemaname = 'public' order by 1")).map(x => x.t)
    await db.exec(`truncate ${tablolar.join(', ')}; set session_replication_role = replica;`)
    await db.exec(veri)
    await db.exec('reset all;')

    // Yükleme sırasında kapalı olan bağlar yeniden kurulur; kopuk satır varsa burada hata verir.
    for (const { t, ad, tanim } of await satirlar("select conrelid::regclass::text as t, quote_ident(conname) as ad, pg_get_constraintdef(oid) as tanim from pg_constraint where contype = 'f'")) {
      await db.exec(`alter table ${t} drop constraint ${ad}; alter table ${t} add constraint ${ad} ${tanim};`)
    }
    console.log('\nGeri dönüş denemesi (geçici veritabanında):')
    for (const t of [...tablolar, 'auth.users', 'auth.identities']) {
      const beklenen = veri.split(`\nINSERT INTO ${t} (`).length - 1
      const [{ n }] = await satirlar(`select count(*)::int as n from ${t}`)
      console.log(`  ${t.padEnd(28)} ${n}`)
      if (n !== beklenen) throw new Error(`${t}: yedekte ${beklenen}, yüklenen ${n} satır.`)
      const [{ s }] = await satirlar(`select case when exists (select 1 from pg_attribute where attrelid = '${t}'::regclass and attname = 'id' and attidentity <> '') then pg_get_serial_sequence('${t}', 'id') end as s`)
      if (s) {
        const [{ tamam }] = await satirlar(`select (select last_value from ${s}) >= coalesce((select max(id) from ${t}), 0) as tamam`)
        if (!tamam) throw new Error(`${t}: numara sayacı geride kalmış.`)
      }
    }
    const [{ n: girissiz }] = await satirlar('select count(*)::int as n from public.profiller p left join auth.users u on u.id = p.id where u.encrypted_password is null')
    if (girissiz > 0) throw new Error(`${girissiz} hesabın giriş bilgisi yedekte yok.`)
    if ((await satirlar('select 1 from public.profiller limit 1')).length === 0) throw new Error('Yedekte hiç hesap yok.')
  } catch (e) {
    dur(`Yedek geri yüklenemedi, buna güvenme: ${klasor}\n${e.message}`)
  } finally {
    await db.close()
  }
  console.log('TAMAM: yedek geri yüklenebiliyor.')
}

const [komut, secilen] = process.argv.slice(2)
if (komut === 'al') await al()
else if (komut === 'dene') {
  const son = existsSync(KLASOR) ? readdirSync(KLASOR).filter(x => /^\d{4}-/.test(x)).sort().at(-1) : undefined
  if (!secilen && !son) dur('Henüz yedek yok. Önce: npm run yedek')
  await dene(secilen ? resolve(secilen) : join(KLASOR, son))
} else dur('Kullanım: npm run yedek  ya da  npm run yedek:dene')
