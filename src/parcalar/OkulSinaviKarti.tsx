import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Ders, Konu, YeniKayit } from '../veri/arayuz'
import { hataMetni, kisaDersAdi } from '../yardimcilar'

const SURELER = [20, 30, 45, 60, 90] as const

export function OkulSinaviKarti({
  tarih,
  dersler,
  konular,
  onKaydet,
  onKapat,
}: {
  tarih: string
  dersler: readonly Ders[]
  konular: readonly Konu[]
  onKaydet: (k: YeniKayit) => Promise<void>
  onKapat: () => void
}) {
  const [dersId, setDersId] = useState<number>(() => dersler[0]?.id ?? 1)
  const [sureStr, setSureStr] = useState('45')
  const [notMetni, setNotMetni] = useState('')
  const [kaydediyor, setKaydediyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)

  async function gonder(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor) return
    setHata(null)

    const sure = Number(sureStr)
    if (!Number.isInteger(sure) || sure < 1 || sure > 720) {
      setHata('Süre 1 ile 720 dakika arasında olmalı.')
      return
    }
    const konu = konular.find(k => k.ders_id === dersId)
    if (!konu) {
      setHata('Seçili ders için konu bulunamadı.')
      return
    }
    const temizNot = notMetni.trim()
    const aciklama = temizNot ? `Okul sınavı: ${temizNot}` : 'Okul sınavına çalışıldı'

    setKaydediyor(true)
    try {
      await onKaydet({
        tarih,
        ders_id: dersId,
        konu_id: konu.id,
        kaynak_id: null,
        sure_dk: sure,
        dogru: 0,
        yanlis: 0,
        bos: 0,
        aciklama: aciklama.slice(0, 500),
      })
      onKapat()
    } catch (err) {
      setHata(hataMetni(err, 'Okul sınavı çalışması kaydedilemedi.'))
    } finally {
      setKaydediyor(false)
    }
  }

  return (
    <form onSubmit={gonder} className="optik-kagit bolum-kutu form-yigin toplu-gorev-form" noValidate>
      <div className="toplu-gorev__ust">
        <div>
          <h2 className="bolum-baslik">Okul sınavına çalıştım</h2>
          <p className="ikincil-yazi">
            Yazılı çalışman günlüğüne ve serilerine eklenir, LGS soru oranlarını bozmaz.
          </p>
        </div>
        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          disabled={kaydediyor}
          onClick={onKapat}
        >
          Kapat
        </button>
      </div>

      <div className="alan">
        <span className="alan__alt-etiket">Hangi dersin sınavı?</span>
        <div className="ders-secici-satir">
          {dersler.map(d => (
            <button
              key={d.id}
              type="button"
              aria-pressed={d.id === dersId}
              className={d.id === dersId ? 'ders-hap ders-hap--secili' : 'ders-hap'}
              disabled={kaydediyor}
              onClick={() => setDersId(d.id)}
            >
              {kisaDersAdi(d)}
            </button>
          ))}
        </div>
      </div>

      <div className="alan">
        <span className="alan__alt-etiket">Ne kadar çalıştın? (dakika)</span>
        <div className="ders-secici-satir">
          {SURELER.map(dk => (
            <button
              key={dk}
              type="button"
              aria-pressed={sureStr === String(dk)}
              className={sureStr === String(dk) ? 'ders-hap ders-hap--secili' : 'ders-hap'}
              disabled={kaydediyor}
              onClick={() => setSureStr(String(dk))}
            >
              {dk} dk
            </button>
          ))}
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={720}
            className="girdi girdi--kucuk sayisal"
            aria-label="Özel süre (dakika)"
            value={sureStr}
            onChange={e => setSureStr(e.target.value)}
            disabled={kaydediyor}
          />
        </div>
      </div>

      <div className="alan">
        <label htmlFor="okul-sinav-not" className="alan__alt-etiket">
          Kısa not (isteğe bağlı)
        </label>
        <input
          id="okul-sinav-not"
          type="text"
          className="girdi"
          maxLength={200}
          value={notMetni}
          onChange={e => setNotMetni(e.target.value)}
          placeholder="Örn. 1. dönem 2. yazılı konu tekrarı"
          disabled={kaydediyor}
        />
      </div>

      {hata && (
        <p className="metin-hata" role="alert">
          {hata}
        </p>
      )}

      <div className="satir-dugmeler">
        <button type="submit" className="dugme dugme--ana" disabled={kaydediyor}>
          {kaydediyor ? 'Kaydediliyor...' : 'Okul sınavı çalışmasını kaydet'}
        </button>
      </div>
    </form>
  )
}
