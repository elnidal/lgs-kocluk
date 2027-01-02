import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { OZET_EN_AZ_GUN } from '../haftaOzeti'
import type { HaftaOzeti } from '../haftaOzeti'
import { sureBicimle } from '../yardimcilar'
import './hafta-hikayesi.css'

const EKRAN_MS = 7000
const CIZIM_MS = 2400
const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

const olcer = () => document.createElementNS('http://www.w3.org/2000/svg', 'path')
function yolOlc(d: string) {
  const p = olcer()
  p.setAttribute('d', d)
  return p
}
const uzunluk = (d: string) => yolOlc(d).getTotalLength()
const sinirla = (x: number) => Math.min(1, Math.max(0, x))

/** Ucu (0,0) noktasında duran kurşun kalem. */
function Kalem({ x, y, aci = -52 }: { x: number; y: number; aci?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${aci})`} className="hh-kalem">
      <path d="M0 0 22-11H110a5 5 0 0 1 5 5V6a5 5 0 0 1-5 5H22Z" fill="#FFC933" />
      <path d="M0 0 22-11V11Z" fill="#F6DDB5" />
      <path d="M0 0 8-4V4Z" fill="#17251D" />
      <path d="M22-3.5H92" className="hh-kalem__cizgi" />
      <path d="M92-11h8v22h-8Z" fill="#CBD5D0" />
      <path d="M100-11h10a5 5 0 0 1 5 5V6a5 5 0 0 1-5 5h-10Z" fill="#F58A8A" />
      <path d="M0 0 22-11H110a5 5 0 0 1 5 5V6a5 5 0 0 1-5 5H22ZM22-11V11M92-11V11M100-11V11" className="hh-kalem__dis" />
    </g>
  )
}

/** Ekranları birbirine bağlayan kurşun kalem izi; t ilerledikçe uzar, kalem ucunu izler. */
function Iz({ d, t, children }: { d: string; t: number; children?: ReactNode }) {
  const p = useMemo(() => yolOlc(d), [d])
  const boy = p.getTotalLength()
  const uc = p.getPointAtLength(boy * t)
  return (
    <>
      <path d={d} className="hh-iz" strokeDasharray={`${boy * t} ${boy + 1}`} />
      {children}
      <Kalem x={uc.x} y={uc.y} />
    </>
  )
}

function Kabarcik({ x, y, r, dolu }: { x: number; y: number; r: number; dolu: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} className="hh-kabarcik" />
      {dolu > 0 && <circle cx={x} cy={y} r={r * dolu} className="hh-kabarcik hh-kabarcik--dolu" />}
    </>
  )
}

function SoruCizimi({ soru, birim, t }: { soru: number; birim: number; t: number }) {
  const adet = Math.max(1, Math.floor(soru / birim))
  const { d, noktalar } = useMemo(() => {
    let yol = 'M-20 40H40'
    const n: { x: number; y: number; oran: number }[] = []
    for (let i = 0; i < adet; i++) {
      const satir = Math.floor(i / 8)
      const sira = i % 8
      const sagaMi = satir % 2 === 0
      const x = sagaMi ? 40 + sira * 40 : 320 - sira * 40
      const y = 40 + satir * 58
      if (i > 0) yol += sira === 0 ? `a29 29 0 0 ${sagaMi ? 0 : 1} 0 58` : `H${x}`
      n.push({ x, y, oran: uzunluk(yol) })
    }
    const toplam = n.at(-1)!.oran
    return { d: yol, noktalar: n.map(p => ({ ...p, oran: p.oran / toplam })) }
  }, [adet])
  const yukseklik = 40 + Math.floor((adet - 1) / 8) * 58 + 40
  return (
    <svg viewBox={`0 0 360 ${Math.max(200, yukseklik)}`} className="hh-cizim" aria-hidden="true">
      <Iz d={d} t={t}>
        {noktalar.map((p, i) => (
          <Kabarcik key={i} x={p.x} y={p.y} r={15} dolu={sinirla((t - p.oran) * 25 + (t === 1 ? 1 : 0))} />
        ))}
      </Iz>
    </svg>
  )
}

function GunCizimi({ hafta, t }: { hafta: HaftaOzeti; t: number }) {
  const { d, noktalar } = useMemo(() => {
    // Yükseklik o günün soru sayısını gösterir; boş gün en altta kalır.
    const enCok = Math.max(...hafta.gunler.map(g => g ?? 0), 1)
    const yler = hafta.gunler.map(g => 262 - ((g ?? 0) / enCok) * 200)
    let yol = 'M-20 262'
    let onceki = { x: -20, y: 262 }
    const n = yler.map((y, i) => {
      const x = 38 + i * 47.3
      const orta = (onceki.x + x) / 2
      yol += `C${orta} ${onceki.y} ${orta} ${y} ${x} ${y}`
      onceki = { x, y }
      return { x, y, oran: uzunluk(yol) }
    })
    // Kalem pazardan sonra kenardan çıkar, günün sayısını kapatmaz.
    yol += `C345 ${onceki.y} 365 ${onceki.y - 20} 390 ${onceki.y - 30}`
    const toplam = uzunluk(yol)
    return { d: yol, noktalar: n.map(p => ({ ...p, oran: p.oran / toplam })) }
  }, [hafta])
  return (
    <svg viewBox="0 0 360 320" className="hh-cizim" aria-hidden="true">
      <Iz d={d} t={t}>
        {noktalar.map((p, i) => (
          <g key={i}>
            <Kabarcik x={p.x} y={p.y} r={21} dolu={hafta.gunler[i] !== null ? sinirla((t - p.oran) * 20 + (t === 1 ? 1 : 0)) : 0} />
            <text x={p.x} y={308} className="hh-yazi hh-yazi--orta">{GUNLER[i]}</text>
            {(hafta.gunler[i] ?? 0) > 0 && t >= p.oran && (
              <text x={p.x} y={p.y + 5} className="hh-yazi hh-yazi--orta hh-yazi--ic">{hafta.gunler[i]}</text>
            )}
          </g>
        ))}
      </Iz>
    </svg>
  )
}

function CubukCizimi({ satirlar, t }: { satirlar: readonly { ad: string; soru: number; ana: boolean }[]; t: number }) {
  const EN = 262
  const buyuk = satirlar.length < 3
  const kalin = buyuk ? 52 : 30
  const aralik = buyuk ? 124 : 82
  const enCok = Math.max(...satirlar.map(s => s.soru), 1)
  const ana = satirlar.findIndex(s => s.ana)
  const en = (soru: number) => Math.max(kalin, (EN * soru) / enCok)
  const y = (i: number) => (buyuk ? 48 : 40) + i * aralik
  return (
    <svg viewBox={`0 0 360 ${satirlar.length * aralik + 10}`} className="hh-cizim" aria-hidden="true">
      {satirlar.map((s, i) => {
        const w = Math.max(kalin, en(s.soru) * (s.ana ? t : 1))
        return (
          <g key={s.ad}>
            <text x={24} y={y(i) - 12} className={buyuk ? 'hh-yazi hh-yazi--buyuk' : 'hh-yazi'}>
              {s.ad} <tspan className="hh-yazi--sayi">{s.soru} soru</tspan>
            </text>
            {s.ana && s.soru < enCok && <path d={`M${24 + en(s.soru)} ${y(i) + kalin / 2}H${24 + EN}`} className="hh-eksik" />}
            <rect x={24} y={y(i)} width={w} height={kalin} rx={kalin / 2} className={s.ana ? 'hh-cubuk hh-cubuk--ana' : 'hh-cubuk'} />
          </g>
        )
      })}
      {ana >= 0 && <Kalem x={24 + Math.max(kalin, en(satirlar[ana]!.soru) * t) - 3} y={y(ana) + kalin / 2} aci={-40} />}
    </svg>
  )
}

interface Ekran { zemin: 'acik' | 'beyaz' | 'yesil'; baslik: string; alt?: string; cizim: (t: number) => ReactNode }

function ekranlariKur(h: HaftaOzeti, bastan: () => void, kapat: () => void): Ekran[] {
  const soru = h.gunler.reduce<number>((n, s) => n + (s ?? 0), 0)
  const gun = h.gunler.filter(s => s !== null).length
  const suruyor = h.durum === 'suruyor'
  const donem = h.durum === 'gecmis' ? 'O hafta' : 'Bu hafta'
  if (gun < OZET_EN_AZ_GUN) {
    return [{
      zemin: 'acik',
      baslik: suruyor ? 'Haftan yeni başlıyor.' : 'Yeni hafta, yeni başlangıç.',
      alt: `${gun > 0 ? `${donem} ${gun} gün çalışma girdin. ` : ''}Bir haftada ${OZET_EN_AZ_GUN} gün girince kartların burada açılır.`,
      cizim: t => (
        <>
          <svg viewBox="0 0 360 200" className="hh-cizim" aria-hidden="true">
            <path d="M84 120H276" className="hh-eksik" />
            <Iz d={`M-20 120H${84 + gun * 96}`} t={t}>
              {[84, 180, 276].map((x, i) => <Kabarcik key={x} x={x} y={120} r={30} dolu={i < gun ? t : 0} />)}
            </Iz>
          </svg>
          <div className="hh-dugmeler"><button type="button" className="hh-dugme hh-dugme--koyu" onClick={kapat}>Tamam</button></div>
        </>
      ),
    }]
  }
  const birim = soru <= 480 ? 10 : soru <= 960 ? 20 : soru <= 2400 ? 50 : 100
  const ilk = h.dersler[0]
  // İki ders başa baş ise "en çok" denmez.
  const enCokDers = ilk && ilk.soru !== h.dersler[1]?.soru ? ilk : null
  const liste: Ekran[] = []
  if (soru > 0) {
    liste.push({
      zemin: 'acik',
      baslik: `${donem} ${soru} soru çözdün.`,
      alt: `${sureBicimle(h.dk)} çalıştın. Her kabarcık ${birim} soru.`,
      cizim: t => <SoruCizimi soru={soru} birim={birim} t={t} />,
    })
  }
  liste.push({
    zemin: 'beyaz',
    baslik: gun === 7 ? 'Her gün masaya oturdun.' : `${gun} gün masaya oturdun.`,
    alt: gun === 7 ? 'Yedi günün yedisi de dolu.' : suruyor ? 'Hafta daha bitmedi.' : 'Boş kalan günler de dinlenme hakkın.',
    cizim: t => <GunCizimi hafta={h} t={t} />,
  })
  if (ilk) {
    liste.push({
      zemin: 'acik',
      baslik: enCokDers ? `En çok ${enCokDers.ad} çalıştın.` : 'Derslere göre soruların.',
      cizim: t => <CubukCizimi satirlar={h.dersler.slice(0, 4).map((d, i) => ({ ...d, ana: i === 0 }))} t={t} />,
    })
  }
  const fark = h.oncekiSoru === null ? null : soru - h.oncekiSoru
  // Yarım hafta, tam haftayla karşılaştırılıp eksik gösterilmez.
  if (h.oncekiSoru !== null && fark !== null && soru > 0 && !(suruyor && fark <= 0)) {
    const oncekiSoru = h.oncekiSoru
    liste.push({
      zemin: 'beyaz',
      baslik: fark > 0 ? `Önceki haftadan ${fark} soru fazla.` : fark === 0 ? 'Önceki haftayla aynı tempodasın.' : `${donem} daha sakin geçti.`,
      alt: fark > 0 ? 'Yalnız kendi önceki haftanla yarışıyorsun.' : fark === 0 ? 'İstikrar en zor iş, sen yapıyorsun.' : 'Her hafta aynı olmaz. Önemli olan yolda kalman.',
      cizim: t => (
        <CubukCizimi t={t} satirlar={[{ ad: 'Önceki hafta', soru: oncekiSoru, ana: false }, { ad: donem, soru, ana: true }]} />
      ),
    })
  }
  liste.push({
    zemin: 'yesil',
    baslik: suruyor ? 'Şimdilik haftan böyle.' : 'Haftanın özeti.',
    cizim: t => (
      <>
        <article className="hh-kart">
          <h3>{h.ad}</h3>
          <p>{h.aralik}</p>
          <div className="hh-kart__buyuk">
            {soru > 0 ? <><strong>{soru}</strong> soru</> : <><strong>{gun}</strong> gün</>}
            <svg viewBox="0 0 280 36" aria-hidden="true">
              <Iz d="M4 14C70 6 150 8 214 12S260 18 226 21 120 22 130 29 190 28 226 28" t={t} />
            </svg>
          </div>
          <dl>
            <div><dt>süre</dt><dd>{sureBicimle(h.dk)}</dd></div>
            {soru > 0 && <div><dt>çalıştığın gün</dt><dd>{gun} gün</dd></div>}
            {enCokDers && <div><dt>en çok</dt><dd>{enCokDers.ad}</dd></div>}
            {h.gorev.toplam > 0 && <div><dt>biten görev</dt><dd>{h.gorev.biten} / {h.gorev.toplam}</dd></div>}
          </dl>
          {h.kocNotu && (
            <blockquote>
              <p>{h.kocNotu.metin}</p>
              <footer>{h.kocNotu.yazan ?? 'Öğretmenin'}</footer>
            </blockquote>
          )}
        </article>
        <div className="hh-dugmeler">
          <button type="button" className="hh-dugme hh-dugme--koyu" onClick={kapat}>Tamam</button>
          <button type="button" className="hh-dugme" onClick={bastan}>Baştan izle</button>
        </div>
      </>
    ),
  })
  return liste
}

const IKON = {
  geri: 'M14.5 5.5 8 12l6.5 6.5',
  ileri: 'M9.5 5.5 16 12l-6.5 6.5',
  duraklat: 'M8.5 6v12M15.5 6v12',
  oynat: 'M8 5.5v13L18.5 12Z',
  kapat: 'M5 5l14 14M19 5 5 19',
}
const Ikon = ({ ad }: { ad: keyof typeof IKON }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={IKON[ad]} /></svg>
)

/** Haftanın tam ekran, kendi ilerleyen özeti. Geri, duraklat, ileri düğmeleri ve ok tuşlarıyla gezilir. */
export function HaftaHikayesi({ hafta, onKapat }: { hafta: HaftaOzeti; onKapat: () => void }) {
  const pencere = useRef<HTMLDialogElement>(null)
  const sakin = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [durum, setDurum] = useState({ sira: 0, gecen: 0 })
  const [duruyor, setDuruyor] = useState(sakin)

  // Duraklatılmışken gezilen ekran çizimi bitmiş halde gelir, boş kalmaz.
  const git = (sira: number) => setDurum({ sira, gecen: duruyor ? CIZIM_MS : 0 })
  const ekranlar = ekranlariKur(
    hafta,
    () => { setDurum({ sira: 0, gecen: 0 }); setDuruyor(sakin) },
    () => pencere.current?.close(),
  )
  const son = ekranlar.length - 1

  useEffect(() => {
    const p = pencere.current
    if (p && !p.open) p.showModal()
  }, [])

  useEffect(() => {
    if (duruyor) return
    let no = 0
    let onceki = performance.now()
    const adim = (an: number) => {
      const fark = Math.min(100, Math.max(0, an - onceki))
      onceki = an
      setDurum(d => {
        if (d.sira === son && d.gecen >= CIZIM_MS) return d
        const gecen = d.gecen + fark
        return gecen >= EKRAN_MS && d.sira < son ? { sira: d.sira + 1, gecen: 0 } : { ...d, gecen }
      })
      no = requestAnimationFrame(adim)
    }
    no = requestAnimationFrame(adim)
    return () => cancelAnimationFrame(no)
  }, [duruyor, son])

  const ekran = ekranlar[durum.sira]!
  const ham = sakin ? 1 : sinirla(durum.gecen / CIZIM_MS)
  const t = 1 - (1 - ham) ** 2

  return (
    <dialog
      ref={pencere}
      className={`hh hh--${ekran.zemin}`}
      aria-label="Haftanın özeti"
      onClose={onKapat}
      onKeyDown={e => {
        if (e.key === 'ArrowRight' && durum.sira < son) git(durum.sira + 1)
        if (e.key === 'ArrowLeft' && durum.sira > 0) git(durum.sira - 1)
      }}
    >
      <div className="hh-sayfa">
        <div className="hh-ust">
          <div className="hh-ilerleme" role="img" aria-label={`${ekranlar.length} ekrandan ${durum.sira + 1}. ekran`}>
            {ekranlar.map((_, i) => (
              <span key={i}>
                <i style={{ width: `${i < durum.sira || (i === son && i === durum.sira) ? 100 : i === durum.sira ? sinirla(durum.gecen / EKRAN_MS) * 100 : 0}%` }} />
              </span>
            ))}
          </div>
          <button type="button" className="hh-kapat" aria-label="Kapat" onClick={() => pencere.current?.close()}><Ikon ad="kapat" /></button>
        </div>

        <div className="hh-govde" key={durum.sira}>
          <h2 aria-live="polite">{ekran.baslik}</h2>
          {ekran.alt && <p className="hh-alt">{ekran.alt}</p>}
          <div className="hh-sahne">{ekran.cizim(t)}</div>
        </div>

        {durum.sira < son && (
          <div className="hh-gezinme">
            <button type="button" aria-label="Önceki ekran" disabled={durum.sira === 0} onClick={() => git(durum.sira - 1)}><Ikon ad="geri" /></button>
            <button type="button" aria-label={duruyor ? 'Oynat' : 'Duraklat'} onClick={() => setDuruyor(d => !d)}><Ikon ad={duruyor ? 'oynat' : 'duraklat'} /></button>
            <button type="button" aria-label="Sonraki ekran" onClick={() => git(durum.sira + 1)}><Ikon ad="ileri" /></button>
          </div>
        )}
      </div>
    </dialog>
  )
}
