import { execFile as execFileCb } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { sahneler } from './senaryo.mjs'

const execFile = promisify(execFileCb)

const BU_KLASOR = path.dirname(fileURLToPath(import.meta.url))
const CIKTI_KLASOR = path.join(BU_KLASOR, 'cikti')
const ARA_KLASOR = path.join(CIKTI_KLASOR, 'ara')
const TABAN_ADRES = process.env.TABAN_ADRES || 'http://localhost:5199'
const ADIM_ZAMAN_ASIMI = 8000

function argumanlariCoz(argv) {
  let sahneId = null
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--sahne') {
      const sonraki = argv[i + 1]
      if (!sonraki || sonraki.startsWith('--')) {
        throw new Error('--sahne seçeneği için bir sahne id belirtmelisin.')
      }
      sahneId = sonraki
      i++
    } else if (arg.startsWith('--sahne=')) {
      sahneId = arg.slice('--sahne='.length)
      if (!sahneId) {
        throw new Error('--sahne= sonrasında boş id verilemez.')
      }
    } else {
      throw new Error(`Bilinmeyen argüman: ${arg}`)
    }
  }
  return { sahneId }
}

function playwrightYukle() {
  const pwKlasor = process.env.PW_KLASOR
  if (!pwKlasor) {
    throw new Error('PW_KLASOR ortam değişkeni ayarlı değil.')
  }
  const tamKlasor = path.resolve(pwKlasor)
  const require = createRequire(tamKlasor.endsWith(path.sep) ? tamKlasor : `${tamKlasor}${path.sep}`)
  return require('playwright-core')
}

function bekle(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function komutCalistir(komut, args, aciklama) {
  try {
    return await execFile(komut, args, { maxBuffer: 20 * 1024 * 1024 })
  } catch (err) {
    const stderr = err && typeof err.stderr === 'string' ? err.stderr.trim() : ''
    throw new Error(`${aciklama} başarısız (${komut}): ${stderr || err.message}`)
  }
}

async function sureOlc(dosyaYolu) {
  const { stdout } = await komutCalistir(
    'ffprobe',
    [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      dosyaYolu,
    ],
    `ffprobe süre ölçümü (${path.basename(dosyaYolu)})`,
  )
  const sure = Number.parseFloat(stdout.trim())
  if (!Number.isFinite(sure) || sure <= 0) {
    throw new Error(`Geçersiz medya süresi (${dosyaYolu}): ${stdout.trim()}`)
  }
  return sure
}

function sesMetniHazirla(anlatim) {
  // Altyazıda "Yazdır / PDF" korunur; seslendirmede eğik çizgi duraklamaya çevrilir.
  return anlatim.replace(/\s*\/\s*/g, ', ')
}

function srtZaman(sn) {
  const toplamMs = Math.max(0, Math.round(sn * 1000))
  const saat = Math.floor(toplamMs / 3_600_000)
  const dk = Math.floor((toplamMs % 3_600_000) / 60_000)
  const saniye = Math.floor((toplamMs % 60_000) / 1000)
  const ms = toplamMs % 1000
  return `${String(saat).padStart(2, '0')}:${String(dk).padStart(2, '0')}:${String(saniye).padStart(2, '0')},${String(ms).padStart(3, '0')}`
}

async function sahneSesiUret(sahne, siraEtiket) {
  // tanitim/ses/<id>.mp3 varsa o kullanılır (ElevenLabs sesi "Gökçe Deniz"); yoksa Mac'in Yelda sesi.
  const hazir = path.join(BU_KLASOR, 'ses', `${sahne.id}.mp3`)
  if (existsSync(hazir)) return { aiffYol: hazir, sure: await sureOlc(hazir) }

  const aiffYol = path.join(ARA_KLASOR, `${siraEtiket}-${sahne.id}.aiff`)
  const metin = sesMetniHazirla(sahne.anlatim)
  await komutCalistir(
    'say',
    ['-v', 'Yelda', '-r', '175', '-o', aiffYol, metin],
    `Ses üretimi (${sahne.id})`,
  )
  const sure = await sureOlc(aiffYol)
  return { aiffYol, sure }
}

function yardimciOlustur(page, sahneId, gizli) {
  const frame = page.frameLocator('#site')

  async function yukleniyorBekle() {
    try {
      const yukleyici = frame.locator('.optik-yukleyici')
      if ((await yukleyici.count()) > 0) {
        await yukleyici.first().waitFor({ state: 'hidden', timeout: ADIM_ZAMAN_ASIMI })
      }
    } catch (err) {
      throw new Error(
        `[sahne: ${sahneId}] yüklenme bekleme başarısız | seçici: .optik-yukleyici | ${err.message}`,
      )
    }
  }

  async function adimYurut(adimAdi, hedef, fn) {
    try {
      return await fn()
    } catch (err) {
      throw new Error(
        `[sahne: ${sahneId}] ${adimAdi} başarısız | seçici: ${hedef} | ${err.message}`,
      )
    }
  }

  async function ogeHazirla(loc, yumusakKaydir) {
    await loc.waitFor({ state: 'visible', timeout: ADIM_ZAMAN_ASIMI })
    await loc.evaluate(
      (el, yumusak) => {
        el.scrollIntoView({
          behavior: yumusak ? 'smooth' : 'instant',
          block: 'center',
          inline: 'nearest',
        })
      },
      yumusakKaydir,
    )
    if (yumusakKaydir) {
      // Yumuşak kaydırma bitene kadar bekle; yoksa imleç eski yere gider.
      let once = null
      for (let i = 0; i < 25; i++) {
        await bekle(80)
        const ust = await loc.evaluate(el => el.getBoundingClientRect().top)
        if (once !== null && Math.abs(ust - once) < 0.5) break
        once = ust
      }
    }
  }

  async function imleciGoturVeBas(loc) {
    if (gizli) return
    const rect = await loc.evaluate(el => {
      const r = el.getBoundingClientRect()
      return { left: r.left, top: r.top, width: r.width, height: r.height }
    })
    const nokta = await page.evaluate(r => window.__sahne.iframeNoktasi(r), rect)
    await page.evaluate(({ x, y }) => window.__sahne.imlecGit(x, y), nokta)
    await bekle(290)
    await page.evaluate(({ x, y }) => window.__sahne.imlecBas(x, y), nokta)
    await bekle(120)
  }

  return {
    async git(yol) {
      return adimYurut('git', yol, async () => {
        const tamUrl = new URL(yol, TABAN_ADRES).toString()
        await page.evaluate(url => window.__sahne.yukle(url), tamUrl)
        await frame.locator('#root > *').first().waitFor({ state: 'visible', timeout: ADIM_ZAMAN_ASIMI })
        await yukleniyorBekle()
        if (!gizli) await bekle(220)
      })
    },

    async goster(secici) {
      return adimYurut('goster', secici, async () => {
        const loc = frame.locator(secici)
        await ogeHazirla(loc, !gizli)
      })
    },

    async bas(secici) {
      return adimYurut('bas', secici, async () => {
        const loc = frame.locator(secici)
        await ogeHazirla(loc, !gizli)
        await imleciGoturVeBas(loc)
        await loc.click({ timeout: ADIM_ZAMAN_ASIMI })
        await page.mouse.move(0, 0)
        if (!gizli) await bekle(240)
        await page.evaluate(() => window.__sahne.imlecGizle())
        await yukleniyorBekle()
      })
    },

    async yaz(secici, metin) {
      return adimYurut('yaz', secici, async () => {
        const loc = frame.locator(secici)
        await ogeHazirla(loc, !gizli)
        await imleciGoturVeBas(loc)
        await loc.click({ timeout: ADIM_ZAMAN_ASIMI })
        await loc.fill('', { timeout: ADIM_ZAMAN_ASIMI })
        const deger = String(metin)
        if (gizli) {
          await loc.fill(deger, { timeout: ADIM_ZAMAN_ASIMI })
        } else {
          const gecikme = deger.length > 40 ? 18 : 34
          await loc.pressSequentially(deger, { delay: gecikme, timeout: ADIM_ZAMAN_ASIMI })
          await bekle(180)
        }
      })
    },

    async sec(secici, deger) {
      return adimYurut('sec', secici, async () => {
        const loc = frame.locator(secici)
        await ogeHazirla(loc, !gizli)
        await imleciGoturVeBas(loc)
        await loc.selectOption(deger, { timeout: ADIM_ZAMAN_ASIMI })
        if (!gizli) await bekle(220)
      })
    },

    async bekle(ms) {
      await bekle(gizli ? Math.min(ms, 80) : ms)
    },

    async varMi(secici) {
      return (await frame.locator(secici).count()) > 0
    },
  }
}

async function karelerdenVideoOlustur({ kareKlasor, kareler, toplamSureSn, aiffYol, ciktiYol }) {
  if (kareler.length === 0) {
    throw new Error(`Hiç kare kaydedilemedi: ${kareKlasor}`)
  }

  // Aynı milisaniyede gelen yinelemeleri ayıkla, ilk ve son kareyi koru.
  const temiz = []
  for (let i = 0; i < kareler.length; i++) {
    const k = kareler[i]
    if (temiz.length === 0) {
      temiz.push(k)
    } else if (k.tMs - temiz[temiz.length - 1].tMs >= 4 || i === kareler.length - 1) {
      temiz.push(k)
    }
  }

  const satirlar = ['ffconcat version 1.0']
  for (let i = 0; i < temiz.length; i++) {
    const mevcut = temiz[i]
    const sonraki = temiz[i + 1]
    const bitisSn = sonraki ? sonraki.tMs / 1000 : toplamSureSn
    const sureSn = Math.max(0.004, bitisSn - mevcut.tMs / 1000)
    satirlar.push(`file '${mevcut.dosyaAdi}'`)
    satirlar.push(`duration ${sureSn.toFixed(4)}`)
  }
  // ffmpeg concat demuxer son karenin duration değerini işlemek için son file satırını tekrarlar.
  satirlar.push(`file '${temiz[temiz.length - 1].dosyaAdi}'`)

  const concatYol = path.join(kareKlasor, 'concat.txt')
  await writeFile(concatYol, `${satirlar.join('\n')}\n`, 'utf8')

  await komutCalistir(
    'ffmpeg',
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', concatYol,
      '-i', aiffYol,
      '-filter_complex', `[1:a]apad=whole_dur=${toplamSureSn.toFixed(4)}[aout]`,
      '-map', '0:v:0',
      '-map', '[aout]',
      '-vf', 'fps=30,format=yuv420p',
      '-video_track_timescale', '30000',
      '-c:v', 'libx264',
      '-crf', '18',
      '-preset', 'medium',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'pcm_s16le',
      '-ar', '48000',
      '-ac', '2',
      '-t', toplamSureSn.toFixed(4),
      ciktiYol,
    ],
    `Sahne videosu oluşturma (${path.basename(ciktiYol)})`,
  )
}

async function sahneleriBirlestir(parcaYollari, nihaiMp4) {
  const listeYol = path.join(ARA_KLASOR, 'sahneler.txt')
  const satirlar = parcaYollari.map(p => `file '${path.basename(p)}'`)
  await writeFile(listeYol, `${satirlar.join('\n')}\n`, 'utf8')

  await komutCalistir(
    'ffmpeg',
    [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listeYol,
      '-c:v', 'copy',
      '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '48000',
      '-ac', '2',
      '-movflags', '+faststart',
      nihaiMp4,
    ],
    'Sahneleri birleştirme ve ses normalleştirme',
  )
}

async function ana() {
  const { sahneId } = argumanlariCoz(process.argv.slice(2))
  const tekSahneModu = sahneId !== null

  const seciliSahneler = tekSahneModu
    ? sahneler.filter(s => s.id === sahneId)
    : sahneler

  if (seciliSahneler.length === 0) {
    const mevcutlar = sahneler.map(s => s.id).join(', ')
    throw new Error(`Sahne bulunamadı: "${sahneId}". Mevcut sahneler: ${mevcutlar}`)
  }

  await mkdir(ARA_KLASOR, { recursive: true })

  // 1. Önce her sahnenin sesini üret ve süresini ölç.
  console.log(`Sesler üretiliyor (${seciliSahneler.length} sahne)...`)
  const sesler = new Map()
  for (let i = 0; i < seciliSahneler.length; i++) {
    const sahne = seciliSahneler[i]
    const siraEtiket = String(i + 1).padStart(2, '0')
    const bilgi = await sahneSesiUret(sahne, siraEtiket)
    sesler.set(sahne.id, bilgi)
    console.log(`  [${siraEtiket}] ${sahne.id}: ${bilgi.sure.toFixed(2)} sn`)
  }

  // 2. Kurulu Chrome ile sahne.html'i aç ve sahneleri kaydet.
  const { chromium } = playwrightYukle()
  let browser = null

  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--window-size=1920,1080'],
    })

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
      locale: 'tr-TR',
    })
    const page = await context.newPage()
    page.setDefaultTimeout(ADIM_ZAMAN_ASIMI)

    const sahneUrl = new URL('/tanitim/sahne.html', TABAN_ADRES).toString()
    await page.goto(sahneUrl, { waitUntil: 'networkidle', timeout: ADIM_ZAMAN_ASIMI })
    await page.waitForFunction(() => Boolean(window.__sahne), { timeout: ADIM_ZAMAN_ASIMI })

    const cdp = await context.newCDPSession(page)

    let kayitAktif = false
    let kayitBaslangicMs = 0
    let aktifKareKlasor = ''
    let aktifKareler = []
    let kareSayaci = 0
    let yazmaZinciri = Promise.resolve()

    cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
      if (!kayitAktif) return
      const tMs = Math.max(0, performance.now() - kayitBaslangicMs)
      const dosyaAdi = `kare-${String(kareSayaci++).padStart(5, '0')}.jpg`
      const tamYol = path.join(aktifKareKlasor, dosyaAdi)
      const tampon = Buffer.from(data, 'base64')
      aktifKareler.push({ dosyaAdi, tMs })
      yazmaZinciri = yazmaZinciri.then(() => writeFile(tamYol, tampon))
    })

    const parcaYollari = []
    const altyaziKayitlari = []
    let birikimliSn = 0

    for (let i = 0; i < seciliSahneler.length; i++) {
      const sahne = seciliSahneler[i]
      const siraEtiket = String(i + 1).padStart(2, '0')
      const sesBilgi = sesler.get(sahne.id)
      const enAzSureSn = sesBilgi.sure + 0.6

      console.log(`Kaydediliyor [${siraEtiket}/${seciliSahneler.length}]: ${sahne.id}`)

      // Sahne düzenini gizli hazırlık öncesi kur ki iframe doğru boyutta hazır olsun.
      await page.evaluate(
        ({ duzen, bolum, baslik, anlatim, altBilgi }) => {
          window.__sahne.ayarla({ duzen, bolum, baslik, anlatim, altBilgi })
          window.__sahne.imlecGizle()
        },
        {
          duzen: sahne.duzen,
          bolum: sahne.bolum ?? null,
          baslik: sahne.baslik,
          anlatim: sahne.anlatim,
          altBilgi: sahne.altBilgi ?? '',
        },
      )

      const gizliYardimci = yardimciOlustur(page, sahne.id, true)
      if (tekSahneModu && typeof sahne.tekBasinaHazirlik === 'function') {
        await sahne.tekBasinaHazirlik(gizliYardimci)
      } else if (typeof sahne.gizliHazirlik === 'function') {
        await sahne.gizliHazirlik(gizliYardimci)
      }

      // Görsel yerleşsin ve iki boyama karesi geçsin.
      await page.evaluate(
        () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )

      aktifKareKlasor = path.join(ARA_KLASOR, `kareler-${siraEtiket}-${sahne.id}`)
      await rm(aktifKareKlasor, { recursive: true, force: true })
      await mkdir(aktifKareKlasor, { recursive: true })

      aktifKareler = []
      kareSayaci = 0
      yazmaZinciri = Promise.resolve()

      // Başlangıç yedek karesi: durağan sahnelerde bile 0.000 sn karesi garanti edilir.
      const ilkKare = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 92,
      })
      const ilkDosya = `kare-${String(kareSayaci++).padStart(5, '0')}.jpg`
      await writeFile(path.join(aktifKareKlasor, ilkDosya), Buffer.from(ilkKare.data, 'base64'))
      aktifKareler.push({ dosyaAdi: ilkDosya, tMs: 0 })

      kayitBaslangicMs = performance.now()
      kayitAktif = true

      await cdp.send('Page.startScreencast', {
        format: 'jpeg',
        quality: 92,
        maxWidth: 1920,
        maxHeight: 1080,
        everyNthFrame: 1,
      })

      try {
        const yardimci = yardimciOlustur(page, sahne.id, false)
        await sahne.adimlar(yardimci)

        const gecenSn = (performance.now() - kayitBaslangicMs) / 1000
        if (gecenSn < enAzSureSn) {
          await bekle(Math.ceil((enAzSureSn - gecenSn) * 1000))
        }
        await bekle(120)
      } finally {
        kayitAktif = false
        await cdp.send('Page.stopScreencast').catch(() => {})
        await yazmaZinciri
      }

      const toplamSureSn = Math.max(enAzSureSn, (performance.now() - kayitBaslangicMs) / 1000)
      const parcaYol = path.join(ARA_KLASOR, `sahne-${siraEtiket}-${sahne.id}.mov`)

      await karelerdenVideoOlustur({
        kareKlasor: aktifKareKlasor,
        kareler: aktifKareler,
        toplamSureSn,
        aiffYol: sesBilgi.aiffYol,
        ciktiYol: parcaYol,
      })

      const gercekSureSn = await sureOlc(parcaYol)
      parcaYollari.push(parcaYol)
      altyaziKayitlari.push({
        sira: altyaziKayitlari.length + 1,
        baslangicSn: birikimliSn,
        bitisSn: birikimliSn + gercekSureSn,
        metin: sahne.anlatim,
      })
      birikimliSn += gercekSureSn
      console.log(`  Tamamlandı: ${gercekSureSn.toFixed(2)} sn (${aktifKareler.length} kare)`)
    }

    const nihaiMp4 = path.join(CIKTI_KLASOR, 'nasil-kullanilir.mp4')
    await sahneleriBirlestir(parcaYollari, nihaiMp4)

    const srtIcerik = altyaziKayitlari
      .map(
        a => `${a.sira}\n${srtZaman(a.baslangicSn)} --> ${srtZaman(a.bitisSn)}\n${a.metin}\n`,
      )
      .join('\n')
    const srtYol = path.join(CIKTI_KLASOR, 'altyazi.srt')
    await writeFile(srtYol, srtIcerik, 'utf8')

    console.log(`Bitti: ${nihaiMp4} (${birikimliSn.toFixed(1)} sn)`)
    console.log(`Altyazı: ${srtYol}`)

    if (!tekSahneModu) {
      // Sitedeki video sayfasının bölüm düğmeleri
      const bolumler = altyaziKayitlari
        .map((a, i) => ({ kim: seciliSahneler[i].bolum, ad: seciliSahneler[i].baslik, sn: Math.ceil(a.baslangicSn * 10) / 10 }))
        .filter(b => b.kim)
      await writeFile(
        path.join(BU_KLASOR, '..', 'src', 'videoBolumleri.ts'),
        `// tanitim/kaydet.mjs yazar; elle değiştirme.\nexport const BOLUMLER: readonly { kim: 'ogrenci' | 'ogretmen'; ad: string; sn: number }[] = ${JSON.stringify(bolumler, null, 2)}\n`,
        'utf8',
      )
    }
  } finally {
    if (browser) {
      await browser.close().catch(() => {})
    }
  }
}

ana().catch(err => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
})
