import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ESIK,
  agirlikliNet,
  denemeEgilimi,
  dersDagilimi,
  haftalikToplam,
  konuTablosu,
  yuzde,
} from '../analiz'
import type { Toplam } from '../analiz'
import { bugun, gunEkle } from '../tarih'
import type { Deneme, Ders, Hedef, Kayit, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  haftaPazartesi,
  hataMetni,
  kisaDersAdi,
  netHesapla,
  netMetni,
  sureBicimle,
  tarihKisaYil,
} from '../yardimcilar'
import { BosDurum, HataKutusu, Yukleniyor } from './Durumlar'
import { KonuHaritasi } from './KonuHaritasi'
import { YolculukHaritasi } from './YolculukHaritasi'

const AY_KISA = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const

const GUN_ADLARI = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
] as const

const TAKVIM_GUNLERI = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const

function gunAyParcalari(tarih: string): { gun: string; ay: string; tam: string } {
  const d = new Date(`${tarih}T00:00:00Z`)
  const gun = String(d.getUTCDate())
  const ay = AY_KISA[d.getUTCMonth()] ?? ''
  return { gun, ay, tam: `${gun} ${ay}` }
}

function tarihGunAdi(tarih: string): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  const gun = d.getUTCDate()
  const ay = AY_KISA[d.getUTCMonth()] ?? ''
  const gunAd = GUN_ADLARI[d.getUTCDay()] ?? ''
  return `${gun} ${ay} ${gunAd}`
}

/** 0'dan başlayan, 3 eşit aralıklı (4 çizgili) yuvarlak eksen değerleri. */
function yuvarlakEksen(enYuksek: number): number[] {
  const hamAdim = Math.max(1, enYuksek) / 3
  const us = Math.pow(10, Math.floor(Math.log10(hamAdim)))
  const oran = hamAdim / us
  let taban = 1
  if (oran <= 1) taban = 1
  else if (oran <= 2) taban = 2
  else if (oran <= 2.5) taban = 2.5
  else if (oran <= 5) taban = 5
  else taban = 10
  const adim = Math.ceil(taban * us)
  return [0, adim, adim * 2, adim * 3]
}

/** Dakika cinsinden süre için 0'dan başlayan yuvarlak eksen çizgileri. */
function sureEkseni(enYuksekDk: number): number[] {
  const adaylar = [10, 15, 20, 30, 45, 60, 120, 180, 240, 300, 360, 480, 600, 900, 1200, 1800]
  let adim = adaylar.find(a => a * 3 >= enYuksekDk)
  if (!adim) {
    adim = Math.ceil(enYuksekDk / 3 / 600) * 600
  }
  return [0, adim, adim * 2, adim * 3]
}

interface HaftalikSutunGrafikProps {
  baslik: string
  haftalar: readonly (Toplam & { pazartesi: string })[]
  degerAl: (h: Toplam) => number
  degerBicimle: (v: number) => string
  kisaDegerBicimle: (v: number) => string
  eksenAl: (enYuksek: number) => number[]
  eksenBicimle: (v: number) => string
  bosMetin: string
  tabloSutunAdi: string
}

function HaftalikSutunGrafik({
  baslik,
  haftalar,
  degerAl,
  degerBicimle,
  kisaDegerBicimle,
  eksenAl,
  eksenBicimle,
  bosMetin,
  tabloSutunAdi,
}: HaftalikSutunGrafikProps) {
  const [secili, setSecili] = useState<number | null>(null)
  const [uzerinde, setUzerinde] = useState<number | null>(null)

  const degerler = haftalar.map(h => degerAl(h))
  const enYuksek = Math.max(0, ...degerler)

  if (enYuksek === 0) {
    return (
      <section className="optik-kagit bolum-kutu grafik-kart">
        <h2 className="bolum-baslik">{baslik}</h2>
        <p className="ikincil-yazi">{bosMetin}</p>
      </section>
    )
  }

  const cizgiler = eksenAl(enYuksek)
  const ustSinir = cizgiler[cizgiler.length - 1] ?? 1
  const sonIndeks = haftalar.length - 1
  const enYuksekIndeks = degerler.findIndex(v => v === enYuksek)
  const aktifIndeks = uzerinde ?? secili

  const sonHafta = haftalar[sonIndeks]
  const sonDeger = degerler[sonIndeks] ?? 0
  const ozetEtiket = `${baslik}: son 8 hafta. En yüksek ${degerBicimle(enYuksek)}, bu hafta (sürüyor) ${degerBicimle(sonDeger)}.`

  let bilgiMetni = 'Ayrıntı için bir haftaya dokun veya üzerine gel.'
  if (aktifIndeks !== null && haftalar[aktifIndeks]) {
    const h = haftalar[aktifIndeks]!
    const pzt = gunAyParcalari(h.pazartesi).tam
    const buHaftaNot = aktifIndeks === sonIndeks ? ' (bu hafta, sürüyor)' : ''
    bilgiMetni = `${pzt} haftası${buHaftaNot}: ${degerBicimle(degerler[aktifIndeks] ?? 0)}`
  }

  return (
    <section className="optik-kagit bolum-kutu grafik-kart">
      <div className="grafik-kart__ust">
        <h2 className="bolum-baslik">{baslik}</h2>
        {sonHafta && (
          <span className="ikincil-yazi">
            Bu hafta (sürüyor): {degerBicimle(sonDeger)}
          </span>
        )}
      </div>

      <div className="sutun-grafik">
        <div className="sutun-grafik__y sayisal" aria-hidden="true">
          {cizgiler.map((c, idx) => (
            <span
              key={c}
              className="sutun-grafik__y-etiket"
              style={{ bottom: `${(idx / (cizgiler.length - 1)) * 100}%` }}
            >
              {eksenBicimle(c)}
            </span>
          ))}
        </div>

        <div className="sutun-grafik__sag">
          <div className="sutun-grafik__govde">
            <div className="sutun-grafik__cizim" role="img" aria-label={ozetEtiket}>
              <div className="sutun-grafik__izgara-alani">
                {cizgiler.map((c, idx) => (
                  <span
                    key={c}
                    className="sutun-grafik__cizgi"
                    style={{ bottom: `${(idx / (cizgiler.length - 1)) * 100}%` }}
                  />
                ))}

                <div className="sutun-grafik__cubuklar">
                  {haftalar.map((h, i) => {
                    const v = degerler[i] ?? 0
                    const yuzdeBoy = ustSinir > 0 ? (v / ustSinir) * 100 : 0
                    const etiketGoster = i === enYuksekIndeks
                    const aktifMi = aktifIndeks === i
                    return (
                      <div
                        key={h.pazartesi}
                        className={
                          aktifMi
                            ? 'sutun-grafik__yuva sutun-grafik__yuva--aktif'
                            : 'sutun-grafik__yuva'
                        }
                      >
                        {etiketGoster && (
                          <span
                            className="sutun-grafik__deger sayisal"
                            style={{ bottom: `calc(${yuzdeBoy}% + 4px)` }}
                          >
                            {kisaDegerBicimle(v)}
                          </span>
                        )}
                        {v > 0 && (
                          <span
                            className="sutun-grafik__cubuk"
                            style={{ height: `${yuzdeBoy}%` }}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="sutun-grafik__dugmeler" role="group" aria-label={`${baslik} haftalık değerler`}>
              {haftalar.map((h, i) => {
                const pzt = gunAyParcalari(h.pazartesi).tam
                const v = degerler[i] ?? 0
                const buHaftaNot = i === sonIndeks ? ', bu hafta, sürüyor' : ''
                return (
                  <button
                    key={h.pazartesi}
                    type="button"
                    className="sutun-grafik__dugme"
                    aria-label={`${pzt} haftası${buHaftaNot}: ${degerBicimle(v)}`}
                    aria-pressed={secili === i}
                    onMouseEnter={() => setUzerinde(i)}
                    onMouseLeave={() => setUzerinde(null)}
                    onFocus={() => setUzerinde(i)}
                    onBlur={() => setUzerinde(null)}
                    onClick={() => setSecili(onceki => (onceki === i ? null : i))}
                  />
                )
              })}
            </div>
          </div>

          <div className="sutun-grafik__x sayisal" aria-hidden="true">
            {haftalar.map(h => {
              const { gun, ay } = gunAyParcalari(h.pazartesi)
              return (
                <span key={h.pazartesi} className="sutun-grafik__x-etiket">
                  <span>{gun}</span>
                  <span>{ay}</span>
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <p className="grafik-bilgi sayisal" aria-live="polite">
        {bilgiMetni}
      </p>

      <details className="grafik-tablo-acilir">
        <summary className="grafik-tablo-acilir__baslik">Tablo olarak gör</summary>
        <div className="tablo-sarici">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Hafta (Pazartesi)</th>
                <th scope="col" className="tablo__sayi">
                  {tabloSutunAdi}
                </th>
              </tr>
            </thead>
            <tbody>
              {haftalar.map((h, i) => (
                <tr key={h.pazartesi}>
                  <td>
                    {gunAyParcalari(h.pazartesi).tam}
                    {i === sonIndeks ? ' (bu hafta, sürüyor)' : ''}
                  </td>
                  <td className="tablo__sayi sayisal">{degerBicimle(degerler[i] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

interface CalismaTakvimiProps {
  kayitlar: readonly Kayit[]
  simdi: string
}

function CalismaTakvimi({ kayitlar, simdi }: CalismaTakvimiProps) {
  const [seciliTarih, setSeciliTarih] = useState<string | null>(null)
  const [uzerindeTarih, setUzerindeTarih] = useState<string | null>(null)

  if (kayitlar.length === 0) {
    return (
      <section className="optik-kagit bolum-kutu grafik-kart">
        <h2 className="bolum-baslik">Çalışma takvimi</h2>
        <p className="ikincil-yazi">Son 8 haftada çalışma kaydı yok.</p>
      </section>
    )
  }

  const gunOzetleri = new Map<string, { soru: number; dk: number }>()
  for (const k of kayitlar) {
    const mevcut = gunOzetleri.get(k.tarih) ?? { soru: 0, dk: 0 }
    mevcut.soru += k.dogru + k.yanlis + k.bos
    mevcut.dk += k.sure_dk
    gunOzetleri.set(k.tarih, mevcut)
  }

  const buHaftaBasi = haftaPazartesi(simdi)
  const ilkPazartesi = gunEkle(buHaftaBasi, -49)
  const haftalar: { pazartesi: string; gunler: string[] }[] = []
  let gecmisVeyaBugunSayisi = 0
  let calisilanSayisi = 0

  for (let w = 0; w < 8; w++) {
    const pzt = gunEkle(ilkPazartesi, w * 7)
    const gunler: string[] = []
    for (let g = 0; g < 7; g++) {
      const tarih = gunEkle(pzt, g)
      gunler.push(tarih)
      if (tarih <= simdi) {
        gecmisVeyaBugunSayisi++
        if (gunOzetleri.has(tarih)) calisilanSayisi++
      }
    }
    haftalar.push({ pazartesi: pzt, gunler })
  }

  const aktifTarih = uzerindeTarih ?? seciliTarih
  let bilgiMetni = 'Bir günün soru ve süresini görmek için kabarcığa dokun.'
  if (aktifTarih) {
    const gunBaslik = tarihGunAdi(aktifTarih)
    if (aktifTarih > simdi) {
      bilgiMetni = `${gunBaslik}: gelecek gün`
    } else {
      const oz = gunOzetleri.get(aktifTarih)
      bilgiMetni = oz
        ? `${gunBaslik}: ${oz.soru} soru, ${sureBicimle(oz.dk)}`
        : `${gunBaslik}: kayıt yok`
    }
  }

  const calisilanGunListesi = Array.from(gunOzetleri.entries()).sort((a, b) =>
    b[0].localeCompare(a[0]),
  )

  const ozetEtiket = `Son 8 haftalık çalışma takvimi: bugüne kadar ${gecmisVeyaBugunSayisi} günün ${calisilanSayisi} gününde çalışıldı.`

  return (
    <section className="optik-kagit bolum-kutu grafik-kart">
      <div className="grafik-kart__ust">
        <h2 className="bolum-baslik">Çalışma takvimi</h2>
        <span className="ikincil-yazi sayisal">
          {calisilanSayisi} / {gecmisVeyaBugunSayisi} gün
        </span>
      </div>

      <div className="takvim-aciklama" aria-hidden="true">
        <span className="takvim-aciklama__oge">
          <span className="takvim-nokta takvim-nokta--dolu" />
          Çalışıldı
        </span>
        <span className="takvim-aciklama__oge">
          <span className="takvim-nokta takvim-nokta--bos" />
          Kayıt yok
        </span>
        <span className="takvim-aciklama__oge">
          <span className="takvim-nokta takvim-nokta--gelecek" />
          Gelecek
        </span>
      </div>

      <div className="takvim-sarici">
        <div className="takvim-baslik-satir" aria-hidden="true">
          <span />
          {TAKVIM_GUNLERI.map(g => (
            <span key={g} className="takvim-gun-baslik">
              {g}
            </span>
          ))}
        </div>

        <div className="takvim-katman">
          <div className="takvim-izgara" role="img" aria-label={ozetEtiket}>
            {haftalar.map(h => (
              <div key={h.pazartesi} className="takvim-satir">
                <span className="takvim-hafta-etiket sayisal">
                  {gunAyParcalari(h.pazartesi).tam}
                </span>
                {h.gunler.map(tarih => {
                  const gelecekMi = tarih > simdi
                  const doluMu = !gelecekMi && gunOzetleri.has(tarih)
                  const aktifMi = aktifTarih === tarih
                  const siniflar = [
                    'takvim-kabarcik',
                    gelecekMi
                      ? 'takvim-kabarcik--gelecek'
                      : doluMu
                        ? 'takvim-kabarcik--dolu'
                        : 'takvim-kabarcik--bos',
                    tarih === simdi ? 'takvim-kabarcik--bugun' : '',
                    aktifMi ? 'takvim-kabarcik--aktif' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')
                  return (
                    <span key={tarih} className="takvim-hucre">
                      <span className={siniflar} />
                    </span>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="takvim-dugmeler" role="group" aria-label="Günlük çalışma kabarcıkları">
            {haftalar.map(h => (
              <div key={h.pazartesi} className="takvim-satir">
                <span aria-hidden="true" />
                {h.gunler.map(tarih => {
                  const gelecekMi = tarih > simdi
                  const oz = gunOzetleri.get(tarih)
                  const etiket = gelecekMi
                    ? `${tarihGunAdi(tarih)}: gelecek gün`
                    : oz
                      ? `${tarihGunAdi(tarih)}: ${oz.soru} soru, ${sureBicimle(oz.dk)}`
                      : `${tarihGunAdi(tarih)}: kayıt yok`
                  return (
                    <button
                      key={tarih}
                      type="button"
                      className="takvim-dugme"
                      aria-label={etiket}
                      aria-pressed={seciliTarih === tarih}
                      onMouseEnter={() => setUzerindeTarih(tarih)}
                      onMouseLeave={() => setUzerindeTarih(null)}
                      onFocus={() => setUzerindeTarih(tarih)}
                      onBlur={() => setUzerindeTarih(null)}
                      onClick={() =>
                        setSeciliTarih(onceki => (onceki === tarih ? null : tarih))
                      }
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="grafik-bilgi sayisal" aria-live="polite">
        {bilgiMetni}
      </p>

      <details className="grafik-tablo-acilir">
        <summary className="grafik-tablo-acilir__baslik">Tablo olarak gör</summary>
        <div className="tablo-sarici">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Tarih</th>
                <th scope="col" className="tablo__sayi">
                  Soru
                </th>
                <th scope="col" className="tablo__sayi">
                  Süre
                </th>
              </tr>
            </thead>
            <tbody>
              {calisilanGunListesi.map(([tarih, oz]) => (
                <tr key={tarih}>
                  <td>{tarihGunAdi(tarih)}</td>
                  <td className="tablo__sayi sayisal">{oz.soru}</td>
                  <td className="tablo__sayi sayisal">{sureBicimle(oz.dk)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

interface DersDagilimiGrafikProps {
  kayitlar: readonly Kayit[]
  dersler: readonly Ders[]
}

function DersDagilimiGrafik({ kayitlar, dersler }: DersDagilimiGrafikProps) {
  const [seciliId, setSeciliId] = useState<number | null>(null)
  const [uzerindeId, setUzerindeId] = useState<number | null>(null)

  const dagilim = dersDagilimi(kayitlar, dersler)
  const enYuksekSoru = Math.max(0, ...dagilim.map(d => d.soru))

  if (enYuksekSoru === 0) {
    return (
      <section className="optik-kagit bolum-kutu grafik-kart">
        <h2 className="bolum-baslik">Ders dağılımı</h2>
        <p className="ikincil-yazi">Son 8 haftada soru kaydı yok.</p>
      </section>
    )
  }

  const cizgiler = yuvarlakEksen(enYuksekSoru)
  const ustSinir = cizgiler[cizgiler.length - 1] ?? 1
  const aktifId = uzerindeId ?? seciliId
  const aktifDers = aktifId !== null ? dagilim.find(d => d.ders.id === aktifId) ?? null : null

  const toplamSoru = dagilim.reduce((t, d) => t + d.soru, 0)
  const enCokDers = dagilim.reduce((en, d) => (d.soru > en.soru ? d : en), dagilim[0]!)
  const ozetEtiket = `Ders dağılımı: son 8 haftada toplam ${toplamSoru} soru. En çok ${enCokDers.ders.ad} (${enCokDers.soru} soru).`

  let bilgiMetni = 'Süre bilgisini görmek için bir derse dokun veya üzerine gel.'
  if (aktifDers) {
    const dogrulukMetin =
      aktifDers.soru > 0 ? `%${yuzde(aktifDers.dogru, aktifDers.soru)} doğru` : 'soru yok'
    bilgiMetni = `${aktifDers.ders.ad}: ${aktifDers.soru} soru, ${dogrulukMetin}, süre ${sureBicimle(aktifDers.dk)}`
  }

  return (
    <section className="optik-kagit bolum-kutu grafik-kart">
      <div className="grafik-kart__ust">
        <h2 className="bolum-baslik">Ders dağılımı</h2>
        <span className="ikincil-yazi sayisal">Son 8 hafta · {toplamSoru} soru</span>
      </div>

      <div className="yatay-grafik">
        <div className="yatay-grafik__katman">
          <div className="yatay-grafik__cizim" role="img" aria-label={ozetEtiket}>
            {dagilim.map(d => {
              const oran = ustSinir > 0 ? (d.soru / ustSinir) * 100 : 0
              const aktifMi = aktifId === d.ders.id
              return (
                <div
                  key={d.ders.id}
                  className={
                    aktifMi
                      ? 'yatay-grafik__satir yatay-grafik__satir--aktif'
                      : 'yatay-grafik__satir'
                  }
                >
                  <div className="yatay-grafik__baslik">
                    <span className="yatay-grafik__ders" title={d.ders.ad}>
                      {kisaDersAdi(d.ders)}
                    </span>
                    <span className="yatay-grafik__metin sayisal">
                      {d.soru > 0
                        ? `${d.soru} soru · %${yuzde(d.dogru, d.soru)} doğru`
                        : '0 soru'}
                    </span>
                  </div>
                  <div className="yatay-grafik__iz">
                    {cizgiler.map((c, idx) => (
                      <span
                        key={c}
                        className="yatay-grafik__cizgi"
                        style={{ left: `${(idx / (cizgiler.length - 1)) * 100}%` }}
                      />
                    ))}
                    {d.soru > 0 && (
                      <span
                        className="yatay-grafik__cubuk"
                        style={{ width: `${oran}%` }}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="yatay-grafik__dugmeler" role="group" aria-label="Derslere göre dağılım">
            {dagilim.map(d => {
              const dogrulukMetin =
                d.soru > 0 ? `%${yuzde(d.dogru, d.soru)} doğru` : 'soru yok'
              return (
                <button
                  key={d.ders.id}
                  type="button"
                  className="yatay-grafik__dugme"
                  aria-label={`${d.ders.ad}: ${d.soru} soru, ${dogrulukMetin}, süre ${sureBicimle(d.dk)}`}
                  aria-pressed={seciliId === d.ders.id}
                  onMouseEnter={() => setUzerindeId(d.ders.id)}
                  onMouseLeave={() => setUzerindeId(null)}
                  onFocus={() => setUzerindeId(d.ders.id)}
                  onBlur={() => setUzerindeId(null)}
                  onClick={() =>
                    setSeciliId(onceki => (onceki === d.ders.id ? null : d.ders.id))
                  }
                />
              )
            })}
          </div>
        </div>

        <div className="yatay-grafik__eksen sayisal" aria-hidden="true">
          {cizgiler.map((c, idx) => (
            <span
              key={c}
              className={
                idx === 0
                  ? 'yatay-grafik__eksen-etiket yatay-grafik__eksen-etiket--sol'
                  : idx === cizgiler.length - 1
                    ? 'yatay-grafik__eksen-etiket yatay-grafik__eksen-etiket--sag'
                    : 'yatay-grafik__eksen-etiket'
              }
              style={{ left: `${(idx / (cizgiler.length - 1)) * 100}%` }}
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      <p className="grafik-bilgi sayisal" aria-live="polite">
        {bilgiMetni}
      </p>

      <details className="grafik-tablo-acilir">
        <summary className="grafik-tablo-acilir__baslik">Tablo olarak gör</summary>
        <div className="tablo-sarici">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Ders</th>
                <th scope="col" className="tablo__sayi">
                  Soru
                </th>
                <th scope="col" className="tablo__sayi">
                  Doğru
                </th>
                <th scope="col" className="tablo__sayi">
                  Doğruluk
                </th>
                <th scope="col" className="tablo__sayi">
                  Süre
                </th>
              </tr>
            </thead>
            <tbody>
              {dagilim.map(d => (
                <tr key={d.ders.id}>
                  <td title={d.ders.ad}>{kisaDersAdi(d.ders)}</td>
                  <td className="tablo__sayi sayisal">{d.soru}</td>
                  <td className="tablo__sayi sayisal">{d.dogru}</td>
                  <td className="tablo__sayi sayisal">
                    {d.soru > 0 ? `%${yuzde(d.dogru, d.soru)}` : '-'}
                  </td>
                  <td className="tablo__sayi sayisal">
                    {d.dk > 0 ? sureBicimle(d.dk) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

interface DenemeNetleriGrafikProps {
  denemeler: readonly Deneme[]
  dersler: readonly Ders[]
}

function DenemeNetleriGrafik({ denemeler, dersler }: DenemeNetleriGrafikProps) {
  const [secili, setSecili] = useState<number | null>(null)
  const [uzerinde, setUzerinde] = useState<number | null>(null)
  const govdeRef = useRef<HTMLDivElement | null>(null)
  const [genislik, setGenislik] = useState(280)

  const genelDenemeler = denemeler.filter(d => agirlikliNet(d.sonuclar, dersler) !== null)
  const genelSayisi = genelDenemeler.length

  useEffect(() => {
    const el = govdeRef.current
    if (!el) return
    const olc = () => {
      if (el.clientWidth > 0) setGenislik(el.clientWidth)
    }
    olc()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(olc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [genelSayisi])

  if (genelSayisi === 0) {
    return (
      <section className="optik-kagit bolum-kutu grafik-kart">
        <h2 className="bolum-baslik">Deneme netleri</h2>
        <p className="ikincil-yazi">
          Henüz tüm derslerin girildiği genel deneme yok.
        </p>
      </section>
    )
  }

  // Grafik için eskiden yeniye, eğilim hesabı için yeniden eskiye sıralama.
  const eskidenYeniye = [...genelDenemeler].sort(
    (a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id,
  )
  const yenidenEskiye = [...eskidenYeniye].reverse()

  const egilim = denemeEgilimi(
    yenidenEskiye.map(d => ({
      tarih: d.tarih,
      dogru: d.sonuclar.reduce((t, x) => t + x.dogru, 0),
      yanlis: d.sonuclar.reduce((t, x) => t + x.yanlis, 0),
    })),
  )

  const sonGenel = yenidenEskiye[0]!
  const sonAgirlikli = agirlikliNet(sonGenel.sonuclar, dersler)

  const ustBosluk = 24
  const grafikBoy = 140
  const altBosluk = 10
  const toplamBoy = ustBosluk + grafikBoy + altBosluk
  const yanBosluk = 16
  const kullanilabilirGenislik = Math.max(40, genislik - yanBosluk * 2)

  const eksenDegerleri = [0, 30, 60, 90] as const
  const yKonum = (net: number) => {
    const sinirli = Math.max(0, Math.min(90, net))
    return ustBosluk + grafikBoy - (sinirli / 90) * grafikBoy
  }

  const noktalar = eskidenYeniye.map((d, i) => {
    const net = netHesapla(d.sonuclar)
    const x =
      eskidenYeniye.length === 1
        ? genislik / 2
        : yanBosluk + (i / (eskidenYeniye.length - 1)) * kullanilabilirGenislik
    const y = yKonum(net)
    const ag = agirlikliNet(d.sonuclar, dersler)
    return { deneme: d, net, x, y, ag }
  })

  const sonIndeks = noktalar.length - 1
  let enYuksekIndeks = 0
  for (let i = 1; i < noktalar.length; i++) {
    if (noktalar[i]!.net > noktalar[enYuksekIndeks]!.net) enYuksekIndeks = i
  }

  const aktifIndeks = uzerinde ?? secili
  const cizgiYolu = noktalar.map(n => `${n.x},${n.y}`).join(' ')

  const xEtiketIndeksleri: number[] = []
  if (noktalar.length <= 4) {
    for (let i = 0; i < noktalar.length; i++) xEtiketIndeksleri.push(i)
  } else {
    const enAzAralik = 56
    let sonX = -Infinity
    for (let i = 0; i < noktalar.length - 1; i++) {
      const n = noktalar[i]!
      if (n.x - sonX >= enAzAralik && noktalar[sonIndeks]!.x - n.x >= enAzAralik) {
        xEtiketIndeksleri.push(i)
        sonX = n.x
      }
    }
    xEtiketIndeksleri.push(sonIndeks)
  }

  const sonNokta = noktalar[sonIndeks]!
  const enYuksekNokta = noktalar[enYuksekIndeks]!
  const ozetEtiket = `Genel deneme netleri: ${noktalar.length} deneme. En yüksek ${netMetni(enYuksekNokta.net)} net, son deneme ${netMetni(sonNokta.net)} net.`

  let bilgiMetni = 'Ayrıntı için bir deneme noktasına dokun veya üzerine gel.'
  if (aktifIndeks !== null && noktalar[aktifIndeks]) {
    const n = noktalar[aktifIndeks]!
    bilgiMetni = `${n.deneme.ad} (${tarihKisaYil(n.deneme.tarih)}): ${netMetni(n.net)} net`
  }

  let egilimCumlesi = 'Karşılaştırma için 6 genel deneme gerekli.'
  if (egilim) {
    const yuvarlakFark = Math.round(egilim.fark * 100) / 100
    if (yuvarlakFark > 0) {
      egilimCumlesi = `Son 3 genel deneme ortalaması ${netMetni(egilim.son)} net; önceki 3 denemeye göre +${netMetni(yuvarlakFark)} net arttı.`
    } else if (yuvarlakFark < 0) {
      egilimCumlesi = `Son 3 genel deneme ortalaması ${netMetni(egilim.son)} net; önceki 3 denemeye göre ${netMetni(Math.abs(yuvarlakFark))} net düştü.`
    } else {
      egilimCumlesi = `Son 3 genel deneme ortalaması ${netMetni(egilim.son)} net; önceki 3 denemeyle aynı.`
    }
  }

  const etiketCakisiyor =
    enYuksekIndeks !== sonIndeks &&
    Math.abs(enYuksekNokta.x - sonNokta.x) < 48 &&
    Math.abs(enYuksekNokta.y - sonNokta.y) < 22

  return (
    <section className="optik-kagit bolum-kutu grafik-kart">
      <div className="grafik-kart__ust">
        <h2 className="bolum-baslik">Deneme netleri</h2>
        <span className="ikincil-yazi sayisal">{noktalar.length} genel deneme</span>
      </div>

      <div className="cizgi-grafik">
        <div
          className="cizgi-grafik__y sayisal"
          style={{ height: `${toplamBoy}px` }}
          aria-hidden="true"
        >
          {eksenDegerleri.map(v => (
            <span
              key={v}
              className="cizgi-grafik__y-etiket"
              style={{ top: `${yKonum(v)}px` }}
            >
              {v}
            </span>
          ))}
        </div>

        <div className="cizgi-grafik__sag">
          <div
            ref={govdeRef}
            className="cizgi-grafik__govde"
            style={{ height: `${toplamBoy}px` }}
          >
            <svg
              className="cizgi-grafik__svg"
              width={genislik}
              height={toplamBoy}
              role="img"
              aria-label={ozetEtiket}
            >
              {eksenDegerleri.map(v => {
                const y = yKonum(v)
                return (
                  <line
                    key={v}
                    x1={0}
                    x2={genislik}
                    y1={y}
                    y2={y}
                    stroke="var(--cizgi)"
                    strokeWidth={1}
                  />
                )
              })}

              {noktalar.length > 1 && (
                <polyline
                  points={cizgiYolu}
                  fill="none"
                  stroke="var(--gul)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {noktalar.map((n, i) => (
                <g key={n.deneme.id}>
                  {aktifIndeks === i && (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={9}
                      fill="none"
                      stroke="var(--kursun)"
                      strokeWidth={1.5}
                    />
                  )}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={5}
                    fill="var(--gul)"
                    stroke="var(--kagit)"
                    strokeWidth={2}
                  />
                </g>
              ))}
            </svg>

            <div className="cizgi-grafik__etiketler" aria-hidden="true">
              {noktalar.map((n, i) => {
                if (i !== enYuksekIndeks && i !== sonIndeks) return null
                const altaAl = etiketCakisiyor && i === sonIndeks
                const sinirliX = Math.max(22, Math.min(genislik - 22, n.x))
                const topPx = altaAl ? Math.min(toplamBoy - 14, n.y + 16) : Math.max(10, n.y - 16)
                return (
                  <span
                    key={n.deneme.id}
                    className="cizgi-grafik__deger sayisal"
                    style={{ left: `${sinirliX}px`, top: `${topPx}px` }}
                  >
                    {netMetni(n.net)}
                  </span>
                )
              })}
            </div>

            <div className="cizgi-grafik__dugmeler" role="group" aria-label="Genel deneme noktaları">
              {noktalar.map((n, i) => (
                <button
                  key={n.deneme.id}
                  type="button"
                  className="cizgi-grafik__dugme"
                  style={{ left: `${n.x}px`, top: `${n.y}px` }}
                  aria-label={`${n.deneme.ad}, ${tarihKisaYil(n.deneme.tarih)}: ${netMetni(n.net)} net`}
                  aria-pressed={secili === i}
                  onMouseEnter={() => setUzerinde(i)}
                  onMouseLeave={() => setUzerinde(null)}
                  onFocus={() => setUzerinde(i)}
                  onBlur={() => setUzerinde(null)}
                  onClick={() => setSecili(onceki => (onceki === i ? null : i))}
                />
              ))}
            </div>
          </div>

          <div className="cizgi-grafik__x sayisal" aria-hidden="true">
            {xEtiketIndeksleri.map(i => {
              const n = noktalar[i]!
              const sinirliX = Math.max(24, Math.min(genislik - 24, n.x))
              return (
                <span
                  key={n.deneme.id}
                  className="cizgi-grafik__x-etiket"
                  style={{ left: `${sinirliX}px` }}
                >
                  {gunAyParcalari(n.deneme.tarih).tam}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <p className="grafik-bilgi sayisal" aria-live="polite">
        {bilgiMetni}
      </p>

      <div className="deneme-ozet-notlar">
        <p className="deneme-ozet-notlar__egilim">{egilimCumlesi}</p>
        {sonAgirlikli && (
          <div className="deneme-ozet-notlar__agirlikli">
            <p className="deneme-ozet-notlar__deger sayisal">
              Ağırlıklı net {netMetni(sonAgirlikli.net)} / {sonAgirlikli.enCok}
            </p>
            <p className="ikincil-yazi">
              Türkçe, Matematik ve Fen 4, öteki dersler 1 katsayıyla. LGS puanı değildir.
            </p>
          </div>
        )}
      </div>

      <details className="grafik-tablo-acilir">
        <summary className="grafik-tablo-acilir__baslik">Tablo olarak gör</summary>
        <div className="tablo-sarici">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Tarih</th>
                <th scope="col">Deneme</th>
                <th scope="col" className="tablo__sayi">
                  Net
                </th>
                <th scope="col" className="tablo__sayi">
                  Ağırlıklı
                </th>
              </tr>
            </thead>
            <tbody>
              {noktalar.map(n => (
                <tr key={n.deneme.id}>
                  <td className="sayisal">{tarihKisaYil(n.deneme.tarih)}</td>
                  <td>{n.deneme.ad}</td>
                  <td className="tablo__sayi sayisal">{netMetni(n.net)}</td>
                  <td className="tablo__sayi sayisal">
                    {n.ag ? `${netMetni(n.ag.net)} / ${n.ag.enCok}` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}

interface KonuDogruluguBolumuProps {
  kayitlar: readonly Kayit[]
  dersler: readonly Ders[]
  konular: readonly Konu[]
}

function KonuDogruluguBolumu({ kayitlar, dersler, konular }: KonuDogruluguBolumuProps) {
  const [tumuAcik, setTumuAcik] = useState(false)

  const tablo = konuTablosu(kayitlar)
    // Az sorulu konunun yüzdesi yanıltır; yeterli sorusu olanlar önce gelir.
    .sort((a, b) => Number(b.soru >= ESIK.zayifKonuSoru) - Number(a.soru >= ESIK.zayifKonuSoru))
  if (tablo.length === 0) {
    return (
      <section className="optik-kagit bolum-kutu grafik-kart">
        <h2 className="bolum-baslik">Konu doğruluğu</h2>
        <p className="ikincil-yazi">Son 8 haftada soru çözülen konu yok.</p>
      </section>
    )
  }

  const dersMap = new Map(dersler.map(d => [d.id, d]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const gorunenler = tumuAcik ? tablo : tablo.slice(0, 10)

  return (
    <section className="optik-kagit bolum-kutu grafik-kart">
      <div className="grafik-kart__ust">
        <h2 className="bolum-baslik">Konu doğruluğu</h2>
        <span className="ikincil-yazi sayisal">{tablo.length} konu</span>
      </div>

      <div className="konu-tablo-sarici">
        <table className="tablo">
          <thead>
            <tr>
              <th scope="col">Konu</th>
              <th scope="col">Ders</th>
              <th scope="col" className="tablo__sayi">
                Soru
              </th>
              <th scope="col" className="tablo__sayi">
                Doğru
              </th>
              <th scope="col" className="tablo__sayi">
                Doğruluk
              </th>
            </tr>
          </thead>
          <tbody>
            {gorunenler.map(k => {
              const azSoru = k.soru < ESIK.zayifKonuSoru
              const ders = dersMap.get(k.ders_id)
              const dersAdi = ders ? kisaDersAdi(ders) : 'Ders'
              const konuAdi = konuMap.get(k.konu_id) ?? 'Konu'
              return (
                <tr key={k.konu_id} className={azSoru ? 'konu-satir--az' : undefined}>
                  <td>
                    <span className="konu-satir__ad">{konuAdi}</span>
                    {azSoru && <span className="rozet rozet--notr konu-satir__rozet">az soru</span>}
                  </td>
                  <td>{dersAdi}</td>
                  <td className="tablo__sayi sayisal">{k.soru}</td>
                  <td className="tablo__sayi sayisal">{k.dogru}</td>
                  <td className="tablo__sayi sayisal">%{yuzde(k.dogru, k.soru)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="konu-kart-listesi">
        {gorunenler.map(k => {
          const azSoru = k.soru < ESIK.zayifKonuSoru
          const ders = dersMap.get(k.ders_id)
          const dersAdi = ders ? kisaDersAdi(ders) : 'Ders'
          const konuAdi = konuMap.get(k.konu_id) ?? 'Konu'
          return (
            <div
              key={k.konu_id}
              className={azSoru ? 'konu-karti konu-karti--az' : 'konu-karti'}
            >
              <div className="konu-karti__ust">
                <span className="konu-karti__ad">{konuAdi}</span>
                <span className="konu-karti__oran sayisal">%{yuzde(k.dogru, k.soru)}</span>
              </div>
              <div className="konu-karti__alt">
                <span className="ikincil-yazi">{dersAdi}</span>
                <span className="ikincil-yazi sayisal">
                  {k.soru} soru · {k.dogru} doğru
                </span>
                {azSoru && <span className="rozet rozet--notr">az soru</span>}
              </div>
            </div>
          )
        })}
      </div>

      {tablo.length > 10 && (
        <div className="konu-tumu-sarici">
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={() => setTumuAcik(onceki => !onceki)}
          >
            {tumuAcik ? 'İlk 10 konuyu göster' : `Tümünü göster (${tablo.length})`}
          </button>
        </div>
      )}
    </section>
  )
}

export function Gelisim({ ogrenciId }: { ogrenciId: string }) {
  const { veri } = useOturum()

  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [denemeler, setDenemeler] = useState<Deneme[]>([])
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [hedef, setHedef] = useState<Hedef | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const simdi = bugun()
  const baslangic = gunEkle(haftaPazartesi(simdi), -49)

  // Öğrenci değişince geç gelen eski yanıt yeni öğrencinin üstüne yazmasın.
  const istekRef = useRef(0)
  const yukle = useCallback(async () => {
    const istek = ++istekRef.current
    setYukleniyor(true)
    setHata(null)
    try {
      const [ka, dn, d, k, hf] = await Promise.all([
        veri.kayitlar(ogrenciId, baslangic),
        veri.denemeler(ogrenciId),
        veri.dersler(),
        veri.konular(),
        veri.hedef(ogrenciId).catch(() => null),
      ])
      if (istek !== istekRef.current) return
      setKayitlar(ka)
      setDenemeler(dn)
      setDersler(d)
      setKonular(k)
      setHedef(hf)
    } catch (err) {
      if (istek === istekRef.current) {
        setHata(hataMetni(err, 'Gelişim verileri yüklenemedi.'))
      }
    } finally {
      if (istek === istekRef.current) setYukleniyor(false)
    }
  }, [veri, ogrenciId, baslangic])

  useEffect(() => {
    void yukle()
  }, [yukle])

  if (yukleniyor) return <Yukleniyor metin="Gelişim grafikleri hazırlanıyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  if (kayitlar.length === 0 && denemeler.length === 0) {
    return (
      <BosDurum
        baslik="Henüz grafik için yeterli veri yok."
        aciklama="Çalışma veya deneme kaydı eklendikçe son 8 haftalık gelişim burada görünecek."
      />
    )
  }

  const haftalar = haftalikToplam(kayitlar, simdi, 8)

  return (
    <div key={ogrenciId} className="sayfa-yigin">
      <YolculukHaritasi
        kayitlar={kayitlar}
        denemeler={denemeler}
        dersler={dersler}
        hedef={hedef}
        simdi={simdi}
      />

      <div className="gelisim-ikili-izgara">
        <HaftalikSutunGrafik
          baslik="Haftalık soru"
          haftalar={haftalar}
          degerAl={h => h.soru}
          degerBicimle={v => `${v} soru`}
          kisaDegerBicimle={v => String(v)}
          eksenAl={yuvarlakEksen}
          eksenBicimle={v => String(v)}
          bosMetin="Son 8 haftada soru kaydı yok."
          tabloSutunAdi="Soru"
        />
        <HaftalikSutunGrafik
          baslik="Haftalık süre"
          haftalar={haftalar}
          degerAl={h => h.dk}
          degerBicimle={v => sureBicimle(v)}
          kisaDegerBicimle={v => sureBicimle(v)}
          eksenAl={sureEkseni}
          eksenBicimle={v => (v === 0 ? '0' : sureBicimle(v))}
          bosMetin="Son 8 haftada çalışma süresi kaydı yok."
          tabloSutunAdi="Süre"
        />
      </div>

      <CalismaTakvimi kayitlar={kayitlar} simdi={simdi} />

      <DersDagilimiGrafik kayitlar={kayitlar} dersler={dersler} />

      <DenemeNetleriGrafik denemeler={denemeler} dersler={dersler} />

      <KonuHaritasi kayitlar={kayitlar} dersler={dersler} konular={konular} />

      <KonuDogruluguBolumu kayitlar={kayitlar} dersler={dersler} konular={konular} />
    </div>
  )
}
