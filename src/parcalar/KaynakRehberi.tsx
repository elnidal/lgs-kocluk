import { useState } from 'react'
import { KAYNAK_REHBERI } from '../kaynakRehberi'
import type { Birim } from '../veri/arayuz'

export function KaynakRehberi({
  mevcutAdlar,
  onKitapEkle,
}: {
  mevcutAdlar?: ReadonlySet<string>
  onKitapEkle?: (ad: string, dersId: number, birim: Birim) => Promise<void>
}) {
  const [dersId, setDersId] = useState<number>(1)
  const [eklenen, setEklenen] = useState<string | null>(null)
  const [hata, setHata] = useState<string | null>(null)

  const rehber = KAYNAK_REHBERI.find(d => d.dersId === dersId) ?? KAYNAK_REHBERI[0]!

  async function ekle(ad: string, tur: 'kitap' | 'deneme') {
    if (!onKitapEkle || eklenen) return
    setEklenen(ad)
    setHata(null)
    try {
      await onKitapEkle(ad, rehber.dersId, tur === 'deneme' ? 'deneme' : 'test')
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kitap eklenemedi.')
    } finally {
      setEklenen(null)
    }
  }

  return (
    <section className="optik-kagit bolum-kutu rehber-kutu" aria-label="Önerilen LGS kaynakları">
      <div className="grafik-baslik-satir">
        <div>
          <h2 className="bolum-baslik">Önerilen LGS Kaynakları &amp; YouTube Kanalları</h2>
          <p className="ikincil-yazi">
            Seviyene göre seç; beğendiğini tek tıkla kitaplarına ekleyebilirsin.
          </p>
        </div>
      </div>

      <div className="ders-secici-satir" role="tablist" aria-label="Rehber ders seçimi">
        {KAYNAK_REHBERI.map(d => (
          <button
            key={d.dersId}
            type="button"
            role="tab"
            aria-selected={d.dersId === dersId}
            className={d.dersId === dersId ? 'ders-hap ders-hap--secili' : 'ders-hap'}
            onClick={() => setDersId(d.dersId)}
          >
            {d.dersAdi}
          </button>
        ))}
      </div>

      {hata && (
        <p className="metin-hata" role="alert">
          {hata}
        </p>
      )}

      <div className="rehber-gruplar">
        {rehber.gruplar.map(grup => (
          <div key={grup.seviye} className="rehber-grup">
            <h3 className="rehber-grup__baslik">{grup.seviye}</h3>
            <ul className="rehber-liste">
              {grup.ogeler.map(oge => {
                const zatenVar = mevcutAdlar?.has(oge.toLocaleLowerCase('tr')) ?? false
                const yukleniyor = eklenen === oge
                return (
                  <li key={oge} className="rehber-satir">
                    <span>{oge}</span>
                    {onKitapEkle && grup.tur !== 'youtube' && (
                      zatenVar ? (
                        <span className="rozet rozet--tamam">Rafında</span>
                      ) : (
                        <button
                          type="button"
                          className="dugme dugme--ikincil dugme--kucuk"
                          disabled={eklenen !== null}
                          onClick={() => void ekle(oge, grup.tur === 'deneme' ? 'deneme' : 'kitap')}
                        >
                          {yukleniyor ? 'Ekleniyor...' : '+ Ekle'}
                        </button>
                      )
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
