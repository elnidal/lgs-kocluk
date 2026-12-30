import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { GunlukRutin } from '../veri/arayuz'
import { hataMetni } from '../yardimcilar'

export function GunlukRutinKarti({
  tarih,
  mevcut,
  onKaydet,
}: {
  tarih: string
  mevcut: GunlukRutin | null
  onKaydet: (r: Omit<GunlukRutin, 'ogrenci_id'>) => Promise<void>
}) {
  const [acik, setAcik] = useState(false)
  const [kitapStr, setKitapStr] = useState('')
  const [ekranStr, setEkranStr] = useState('')
  const [uyku, setUyku] = useState('')
  const [zorlayan, setZorlayan] = useState('')
  const [kaydediyor, setKaydediyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)
  const [mesaj, setMesaj] = useState<string | null>(null)

  useEffect(() => {
    setKitapStr(mevcut && mevcut.kitap_dk > 0 ? String(mevcut.kitap_dk) : '')
    setEkranStr(mevcut && mevcut.ekran_dk > 0 ? String(mevcut.ekran_dk) : '')
    setUyku(mevcut?.uyku_saati ?? '')
    setZorlayan(mevcut?.zorlayan ?? '')
  }, [mevcut])

  async function gonder(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor) return
    setHata(null)
    setMesaj(null)

    const kitap_dk = kitapStr.trim() === '' ? 0 : Number(kitapStr)
    const ekran_dk = ekranStr.trim() === '' ? 0 : Number(ekranStr)
    if (!Number.isInteger(kitap_dk) || kitap_dk < 0 || kitap_dk > 600) {
      setHata('Kitap okuma süresi 0 ile 600 dakika arasında olmalı.')
      return
    }
    if (!Number.isInteger(ekran_dk) || ekran_dk < 0 || ekran_dk > 1440) {
      setHata('Ekran süresi 0 ile 1440 dakika arasında olmalı.')
      return
    }
    const temizUyku = uyku.trim() || null
    if (temizUyku && !/^\d{2}:\d{2}$/.test(temizUyku)) {
      setHata('Uyku saatini SS:DD şeklinde seç.')
      return
    }

    setKaydediyor(true)
    try {
      await onKaydet({
        tarih,
        kitap_dk,
        ekran_dk,
        uyku_saati: temizUyku,
        zorlayan: zorlayan.trim() || null,
      })
      setMesaj('Bugünkü rutinin kaydedildi.')
      setAcik(false)
    } catch (err) {
      setHata(hataMetni(err, 'Rutin kaydedilemedi.'))
    } finally {
      setKaydediyor(false)
    }
  }

  return (
    <section className="optik-kagit bolum-kutu rutin-karti" aria-label="Günlük rutinim">
      <div className="rutin-karti__ust">
        <div>
          <h2 className="bolum-baslik">Günlük Rutinim</h2>
          <p className="ikincil-yazi">
            {mevcut
              ? `Kitap: ${mevcut.kitap_dk} dk · Ekran: ${mevcut.ekran_dk} dk${mevcut.uyku_saati ? ` · Uyku: ${mevcut.uyku_saati}` : ''}`
              : 'Kitap okuma, ekran süresi ve uyku saatini 5 saniyede işaretle.'}
          </p>
        </div>
        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          aria-expanded={acik}
          onClick={() => {
            setAcik(v => !v)
            setHata(null)
            setMesaj(null)
          }}
        >
          {acik ? 'Kapat' : mevcut ? 'Güncelle' : 'Rutin gir'}
        </button>
      </div>

      {mesaj && !acik && (
        <p className="bilgi-kutusu" role="status">
          {mesaj}
        </p>
      )}

      {acik && (
        <form onSubmit={gonder} className="form-yigin rutin-form" noValidate>
          <div className="rutin-uc-sutun">
            <div className="alan">
              <label htmlFor="rutin-kitap" className="alan__alt-etiket">
                Kitap okuma (dk)
              </label>
              <input
                id="rutin-kitap"
                type="number"
                inputMode="numeric"
                min={0}
                max={600}
                className="girdi sayisal"
                value={kitapStr}
                onChange={e => setKitapStr(e.target.value)}
                placeholder="Örn. 30"
                disabled={kaydediyor}
              />
            </div>

            <div className="alan">
              <label htmlFor="rutin-ekran" className="alan__alt-etiket">
                Ekran / telefon (dk)
              </label>
              <input
                id="rutin-ekran"
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                className="girdi sayisal"
                value={ekranStr}
                onChange={e => setEkranStr(e.target.value)}
                placeholder="Örn. 60"
                disabled={kaydediyor}
              />
            </div>

            <div className="alan">
              <label htmlFor="rutin-uyku" className="alan__alt-etiket">
                Uyku saati
              </label>
              <input
                id="rutin-uyku"
                type="time"
                className="girdi sayisal"
                value={uyku}
                onChange={e => setUyku(e.target.value)}
                disabled={kaydediyor}
              />
            </div>
          </div>

          <div className="alan">
            <label htmlFor="rutin-zorlayan" className="alan__alt-etiket">
              Bugün beni en çok zorlayan şey (isteğe bağlı)
            </label>
            <input
              id="rutin-zorlayan"
              type="text"
              className="girdi"
              maxLength={200}
              value={zorlayan}
              onChange={e => setZorlayan(e.target.value)}
              placeholder="Örn. Yeni nesil matematik soruları / dikkat dağınıklığı"
              disabled={kaydediyor}
            />
          </div>

          <p className="ikincil-yazi">
            Hatırlatma: Yatarken telefonu yataktan uzakta bırak.
          </p>

          {hata && (
            <p className="metin-hata" role="alert">
              {hata}
            </p>
          )}

          <div className="satir-dugmeler">
            <button type="submit" className="dugme dugme--ana dugme--kucuk" disabled={kaydediyor}>
              {kaydediyor ? 'Kaydediliyor...' : 'Rutini kaydet'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
