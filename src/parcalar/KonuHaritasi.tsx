import { useState } from 'react'
import { ESIK, konuTablosu, yuzde } from '../analiz'
import { KONU_TAKVIMI, tarihAyNo } from '../konuTakvimi'
import { bugun } from '../tarih'
import type { Ders, Kayit, Konu } from '../veri/arayuz'
import { kisaDersAdi } from '../yardimcilar'

type KonuDurum = 'saglam' | 'tekrar' | 'suruyor' | 'bos'

const DURUM_ETIKET: Record<KonuDurum, string> = {
  saglam: 'Sağlam',
  tekrar: 'Tekrar durağı',
  suruyor: 'Sürüyor',
  bos: 'Başlanmadı',
}

export function KonuHaritasi({
  kayitlar,
  dersler,
  konular,
}: {
  kayitlar: readonly Kayit[]
  dersler: readonly Ders[]
  konular: readonly Konu[]
}) {
  const siraliDersler = [...dersler].sort((a, b) => a.sira - b.sira)
  const [seciliDersId, setSeciliDersId] = useState<number>(() => siraliDersler[0]?.id ?? 1)
  const [takvimAcik, setTakvimAcik] = useState(false)
  const buAy = tarihAyNo(bugun())

  if (siraliDersler.length === 0) return null

  const aktifDersId = siraliDersler.some(d => d.id === seciliDersId)
    ? seciliDersId
    : siraliDersler[0]!.id

  const tabloMap = new Map(konuTablosu(kayitlar).map(k => [k.konu_id, k]))
  const dersKonulari = konular
    .filter(k => k.ders_id === aktifDersId)
    .sort((a, b) => a.sira - b.sira)

  const kartlar = dersKonulari.map(konu => {
    const veri = tabloMap.get(konu.id)
    const soru = veri?.soru ?? 0
    const dogru = veri?.dogru ?? 0
    const oran = soru > 0 ? yuzde(dogru, soru) : 0
    let durum: KonuDurum = 'bos'
    if (soru > 0) {
      if (soru >= ESIK.zayifKonuSoru && oran >= 75) durum = 'saglam'
      else if (soru >= 15 && oran < ESIK.zayifKonuYuzde) durum = 'tekrar'
      else durum = 'suruyor'
    }
    return { konu, soru, dogru, oran, durum }
  })

  const saglamSayisi = kartlar.filter(x => x.durum === 'saglam').length
  const tekrarSayisi = kartlar.filter(x => x.durum === 'tekrar').length
  const baslananSayisi = kartlar.filter(x => x.durum !== 'bos').length

  const dersTakvimi = KONU_TAKVIMI.filter(t => t.dersId === aktifDersId)
  const buAyKonusu = dersTakvimi.find(t => t.aylar.includes(buAy))

  return (
    <section className="optik-kagit bolum-kutu grafik-kart" aria-label="Konu haritası">
      <div className="grafik-baslik-satir">
        <div>
          <h2 className="bolum-baslik">Konu Haritası</h2>
          <p className="ikincil-yazi sayisal">
            {saglamSayisi} sağlam · {baslananSayisi}/{kartlar.length} çalışıldı
            {tekrarSayisi > 0 ? ` · ${tekrarSayisi} tekrar durağı` : ''}
          </p>
        </div>
        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          aria-expanded={takvimAcik}
          onClick={() => setTakvimAcik(v => !v)}
        >
          {takvimAcik ? 'Takvimi gizle' : 'Aylık konu takvimi'}
        </button>
      </div>

      {buAyKonusu && (
        <div className="aylik-odak-serit">
          <span className="ders-etiketi">Bu ay ({buAyKonusu.ayEtiketi})</span>
          <span>{buAyKonusu.konu}</span>
        </div>
      )}

      {takvimAcik && (
        <div className="aylik-takvim-kutu" aria-label="Aylara göre konu işleniş takvimi">
          {dersTakvimi.map(t => {
            const simdi = t.aylar.includes(buAy)
            return (
              <div
                key={`${t.dersId}-${t.ayEtiketi}`}
                className={simdi ? 'aylik-takvim-satir aylik-takvim-satir--aktif' : 'aylik-takvim-satir'}
              >
                <span className="aylik-takvim-satir__ay">{t.ayEtiketi}</span>
                <span>{t.konu}</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="ders-secici-satir" role="tablist" aria-label="Ders seçimi">
        {siraliDersler.map(d => {
          const secili = d.id === aktifDersId
          return (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={secili}
              className={secili ? 'ders-hap ders-hap--secili' : 'ders-hap'}
              onClick={() => setSeciliDersId(d.id)}
            >
              {kisaDersAdi(d)}
            </button>
          )
        })}
      </div>

      <div className="konu-harita-izgara">
        {kartlar.map(({ konu, soru, dogru, oran, durum }) => (
          <article key={konu.id} className={`kh-kart kh-kart--${durum}`}>
            <div className="kh-kart__ust">
              <span className="kh-kart__kabarcik" aria-hidden="true">
                {durum === 'saglam' ? '✓' : durum === 'tekrar' ? '!' : durum === 'suruyor' ? '◐' : ''}
              </span>
              <span className="kh-kart__durum">{DURUM_ETIKET[durum]}</span>
            </div>
            <h3 className="kh-kart__ad">{konu.ad}</h3>
            <div className="kh-kart__alt sayisal">
              {soru > 0 ? (
                <>
                  <span>%{oran} doğru</span>
                  <span className="ikincil-yazi">
                    {dogru}/{soru} soru
                  </span>
                </>
              ) : (
                <span className="ikincil-yazi">Henüz soru yok</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
