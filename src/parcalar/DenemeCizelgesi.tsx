import { Fragment, useState } from 'react'
import type { Deneme, DenemeSonucu, Ders } from '../veri/arayuz'
import { hataMetni, kisaDersAdi, netHesapla, netMetni, tarihKisaYil } from '../yardimcilar'
import { BosDurum, OnayCubugu } from './Durumlar'

interface DenemeCizelgesiProps {
  denemeler: readonly Deneme[]
  dersler: readonly Ders[]
  saltOkunur?: boolean
  bosAciklama?: string
  onDuzenle?: (deneme: Deneme) => void
  onSil?: (id: number) => Promise<void>
}

function tabloDersAdi(ders: Ders): string {
  if (ders.id === 1) return 'Türkçe'
  if (ders.id === 2) return 'Mat'
  if (ders.id === 3) return 'Fen'
  if (ders.id === 4) return 'İnkılap'
  if (ders.id === 5) return 'Din'
  if (ders.id === 6) return 'İng'
  return kisaDersAdi(ders)
}

function dersKumesiAnahtari(deneme: Deneme): string {
  return [...deneme.sonuclar]
    .map(s => s.ders_id)
    .sort((a, b) => a - b)
    .join(',')
}

function farkMetni(fark: number): string {
  const yuvarlak = Math.round(fark * 100) / 100
  if (yuvarlak > 0) return `+${netMetni(yuvarlak)} net`
  if (yuvarlak < 0) return `-${netMetni(Math.abs(yuvarlak))} net`
  return '0 net'
}

export function DenemeCizelgesi({
  denemeler,
  dersler,
  saltOkunur = false,
  bosAciklama,
  onDuzenle,
  onSil,
}: DenemeCizelgesiProps) {
  const [acikId, setAcikId] = useState<number | null>(null)
  const [silOnayId, setSilOnayId] = useState<number | null>(null)
  const [siliniyorId, setSiliniyorId] = useState<number | null>(null)
  const [silHatasi, setSilHatasi] = useState<{ id: number; ileti: string } | null>(null)

  const siraliDersler = [...dersler]
    .filter(d => d.deneme_soru !== null)
    .sort((a, b) => a.sira - b.sira)

  if (denemeler.length === 0) {
    return (
      <BosDurum
        baslik="Henüz deneme kaydı yok."
        aciklama={bosAciklama}
      />
    )
  }

  const sonDeneme = denemeler[0]!
  const sonNet = netHesapla(sonDeneme.sonuclar)
  const sonKume = dersKumesiAnahtari(sonDeneme)
  const oncekiBenzer = denemeler
    .slice(1)
    .find(d => dersKumesiAnahtari(d) === sonKume)
  const netFarki = oncekiBenzer ? sonNet - netHesapla(oncekiBenzer.sonuclar) : null

  function satirAcKapa(id: number) {
    setAcikId(onceki => {
      const yeni = onceki === id ? null : id
      if (yeni !== silOnayId) setSilOnayId(null)
      return yeni
    })
    setSilHatasi(null)
  }

  async function silmeyiOnayla(id: number) {
    if (!onSil || siliniyorId !== null) return
    setSiliniyorId(id)
    setSilHatasi(null)
    try {
      await onSil(id)
      setSilOnayId(null)
      if (acikId === id) setAcikId(null)
    } catch (err) {
      setSilHatasi({ id, ileti: hataMetni(err, 'Deneme silinemedi.') })
    } finally {
      setSiliniyorId(null)
    }
  }

  function detayIcerigi(deneme: Deneme) {
    const sonucMap = new Map<number, DenemeSonucu>(
      deneme.sonuclar.map(s => [s.ders_id, s]),
    )
    const girilenDersler = siraliDersler.filter(d => sonucMap.has(d.id))

    return (
      <div className="deneme-detay">
        <div className="deneme-detay__liste">
          {girilenDersler.map(ders => {
            const s = sonucMap.get(ders.id)!
            const net = netHesapla([s])
            return (
              <div key={ders.id} className="deneme-detay__satir">
                <span className="deneme-detay__ders" title={ders.ad}>
                  {kisaDersAdi(ders)}
                </span>
                <span className="deneme-detay__dyb sayisal">
                  {s.dogru} D · {s.yanlis} Y · {s.bos} B
                </span>
                <span className="deneme-detay__net sayisal">
                  {netMetni(net)} net
                </span>
              </div>
            )
          })}
        </div>

        {deneme.aciklama && (
          <p className="deneme-detay__not">{deneme.aciklama}</p>
        )}

        {!saltOkunur && (
          <div className="deneme-detay__alt">
            <div className="satir-dugmeler">
              {onDuzenle && (
                <button
                  type="button"
                  className="dugme dugme--ikincil dugme--kucuk"
                  onClick={() => onDuzenle(deneme)}
                >
                  Düzenle
                </button>
              )}
              {onSil && (
                <button
                  type="button"
                  className="dugme dugme--metin-tehlike dugme--kucuk"
                  onClick={() => {
                    setSilOnayId(deneme.id)
                    setSilHatasi(null)
                  }}
                >
                  Sil
                </button>
              )}
            </div>

            {silHatasi && silHatasi.id === deneme.id && (
              <p className="metin-hata" role="alert">
                {silHatasi.ileti}
              </p>
            )}

            {silOnayId === deneme.id && (
              <OnayCubugu
                soru="Bu denemeyi silmek istediğine emin misin?"
                onayMetni="Evet, sil"
                bekliyor={siliniyorId === deneme.id}
                onayla={() => void silmeyiOnayla(deneme.id)}
                vazgec={() => setSilOnayId(null)}
              />
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="sayfa-yigin">
      <section className="optik-kagit bolum-kutu son-deneme" aria-label="Son deneme özeti">
        <div className="son-deneme__ust">
          <div className="son-deneme__kimlik">
            <span className="hedef-etiket">Son deneme</span>
            <h2 className="son-deneme__ad">{sonDeneme.ad}</h2>
            <p className="ikincil-yazi sayisal">
              {tarihKisaYil(sonDeneme.tarih)}
              {sonDeneme.sonuclar.length < siraliDersler.length
                ? ` · ${sonDeneme.sonuclar.length} ders`
                : ''}
            </p>
          </div>
          <div className="son-deneme__net-kutu">
            <span className="son-deneme__net sayisal">{netMetni(sonNet)} net</span>
            {netFarki !== null && (
              <span className="rozet rozet--notr sayisal">{farkMetni(netFarki)}</span>
            )}
          </div>
        </div>
        {oncekiBenzer && (
          <p className="ikincil-yazi son-deneme__aciklama">
            Önceki benzer denemeye göre ({oncekiBenzer.ad}, {tarihKisaYil(oncekiBenzer.tarih)})
          </p>
        )}
      </section>

      <section className="bolum" aria-label="Deneme çizelgesi">
        <div className="bolum-ust">
          <h2 className="bolum-baslik">Deneme çizelgesi</h2>
          <span className="ikincil-yazi sayisal">{denemeler.length} deneme</span>
        </div>

        <div className="optik-kagit deneme-tablo-sarici">
          <table className="tablo deneme-tablo">
            <thead>
              <tr>
                <th scope="col">Tarih</th>
                <th scope="col">Deneme</th>
                {siraliDersler.map(ders => (
                  <th
                    key={ders.id}
                    scope="col"
                    className="tablo__sayi"
                    title={ders.ad}
                    aria-label={ders.ad}
                  >
                    {tabloDersAdi(ders)}
                  </th>
                ))}
                <th scope="col" className="tablo__sayi">
                  Toplam
                </th>
              </tr>
            </thead>
            <tbody>
              {denemeler.map(deneme => {
                const acik = acikId === deneme.id
                const sonucMap = new Map<number, DenemeSonucu>(
                  deneme.sonuclar.map(s => [s.ders_id, s]),
                )
                const toplamNet = netHesapla(deneme.sonuclar)

                return (
                  <Fragment key={deneme.id}>
                    <tr
                      className={
                        acik
                          ? 'deneme-tablo__satir deneme-tablo__satir--acik'
                          : 'deneme-tablo__satir'
                      }
                    >
                      <td className="deneme-tablo__tarih sayisal">
                        {tarihKisaYil(deneme.tarih)}
                      </td>
                      <td className="deneme-tablo__ad">
                        <button
                          type="button"
                          className="deneme-satir-dugme"
                          aria-expanded={acik}
                          onClick={() => satirAcKapa(deneme.id)}
                        >
                          <span className="deneme-satir-dugme__ad">{deneme.ad}</span>
                          <span className="deneme-satir-dugme__ok" aria-hidden="true">
                            {acik ? '▴' : '▾'}
                          </span>
                        </button>
                      </td>
                      {siraliDersler.map(ders => {
                        const s = sonucMap.get(ders.id)
                        return (
                          <td key={ders.id} className="tablo__sayi sayisal">
                            {s ? netMetni(netHesapla([s])) : '–'}
                          </td>
                        )
                      })}
                      <td className="tablo__sayi deneme-tablo__toplam sayisal">
                        {netMetni(toplamNet)}
                      </td>
                    </tr>
                    {acik && (
                      <tr className="deneme-tablo__detay-satir">
                        <td colSpan={siraliDersler.length + 3}>
                          {detayIcerigi(deneme)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="deneme-kart-listesi">
          {denemeler.map(deneme => {
            const acik = acikId === deneme.id
            const sonucMap = new Map<number, DenemeSonucu>(
              deneme.sonuclar.map(s => [s.ders_id, s]),
            )
            const toplamNet = netHesapla(deneme.sonuclar)

            return (
              <article key={deneme.id} className="deneme-kart">
                <button
                  type="button"
                  className="deneme-kart__baslik"
                  aria-expanded={acik}
                  onClick={() => satirAcKapa(deneme.id)}
                >
                  <span className="deneme-kart__kimlik">
                    <span className="deneme-kart__ad">{deneme.ad}</span>
                    <span className="ikincil-yazi sayisal">
                      {tarihKisaYil(deneme.tarih)}
                    </span>
                  </span>
                  <span className="deneme-kart__sag">
                    <span className="deneme-kart__toplam sayisal">
                      {netMetni(toplamNet)} net
                    </span>
                    <span className="deneme-satir-dugme__ok" aria-hidden="true">
                      {acik ? '▴' : '▾'}
                    </span>
                  </span>
                </button>

                <div className="deneme-ders-izgara">
                  {siraliDersler.map(ders => {
                    const s = sonucMap.get(ders.id)
                    return (
                      <div key={ders.id} className="deneme-ders-kutu" title={ders.ad}>
                        <span className="deneme-ders-kutu__ad">{tabloDersAdi(ders)}</span>
                        <span className="deneme-ders-kutu__net sayisal">
                          {s ? netMetni(netHesapla([s])) : '–'}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {acik && (
                  <div className="deneme-kart__detay">
                    {detayIcerigi(deneme)}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
