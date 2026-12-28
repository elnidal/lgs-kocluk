import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { bugun } from '../tarih'
import type { Birim, Ders, Kaynak, KaynakBilgisi } from '../veri/arayuz'
import { hataMetni, kisaDersAdi, tarihKisaYil } from '../yardimcilar'
import { OnayCubugu } from './Durumlar'

interface KitapKartiProps {
  kaynak: Kaynak
  dersler: readonly Ders[]
  saltOkunur?: boolean
  onGuncelle?: (id: number, bilgi: KaynakBilgisi) => Promise<void>
  onSil?: (id: number) => Promise<void>
}

const BIRIM_SECENEKLERI: ReadonlyArray<{ deger: Birim; etiket: string }> = [
  { deger: 'test', etiket: 'Test' },
  { deger: 'sayfa', etiket: 'Sayfa' },
  { deger: 'deneme', etiket: 'Deneme' },
]

function kaldinSorusu(birim: Birim): string {
  if (birim === 'sayfa') return 'Kaçıncı sayfada kaldın?'
  if (birim === 'deneme') return 'Kaçıncı denemede kaldın?'
  return 'Kaçıncı testte kaldın?'
}

function ilerlemeMetni(kaynak: Kaynak): string {
  if (kaynak.toplam !== null) {
    return `${kaynak.biten} / ${kaynak.toplam} ${kaynak.birim}`
  }
  return `${kaynak.biten} ${kaynak.birim}`
}

export function KitapKarti({
  kaynak,
  dersler,
  saltOkunur = false,
  onGuncelle,
  onSil,
}: KitapKartiProps) {
  const [bitenStr, setBitenStr] = useState(String(kaynak.biten))
  const [hizliKaydediyor, setHizliKaydediyor] = useState(false)
  const [hizliHata, setHizliHata] = useState<string | null>(null)
  const [hizliBilgi, setHizliBilgi] = useState<string | null>(null)

  const [durumDegisiyor, setDurumDegisiyor] = useState(false)
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  const [silOnayAcik, setSilOnayAcik] = useState(false)
  const [siliniyor, setSiliniyor] = useState(false)

  const [duzenliyor, setDuzenliyor] = useState(false)
  const [ad, setAd] = useState(kaynak.ad)
  const [dersIdStr, setDersIdStr] = useState(kaynak.ders_id !== null ? String(kaynak.ders_id) : '')
  const [birim, setBirim] = useState<Birim>(kaynak.birim)
  const [toplamStr, setToplamStr] = useState(kaynak.toplam !== null ? String(kaynak.toplam) : '')
  const [duzenBitenStr, setDuzenBitenStr] = useState(String(kaynak.biten))
  const [bitisStr, setBitisStr] = useState(kaynak.bitis ?? '')
  const [duzenKaydediyor, setDuzenKaydediyor] = useState(false)
  const [duzenHatasi, setDuzenHatasi] = useState<string | null>(null)

  useEffect(() => {
    setBitenStr(String(kaynak.biten))
  }, [kaynak.biten])

  const ders = kaynak.ders_id !== null ? dersler.find(d => d.id === kaynak.ders_id) ?? null : null
  const dersAdi = ders ? kisaDersAdi(ders) : 'Genel'
  const bittiMi = kaynak.bitis !== null
  const yuzde =
    kaynak.toplam !== null && kaynak.toplam > 0
      ? Math.min(100, Math.max(0, Math.round((kaynak.biten / kaynak.toplam) * 100)))
      : null

  const mesgul = hizliKaydediyor || durumDegisiyor || siliniyor || duzenKaydediyor
  const simdi = bugun()

  function duzenlemeyiAc() {
    setAd(kaynak.ad)
    setDersIdStr(kaynak.ders_id !== null ? String(kaynak.ders_id) : '')
    setBirim(kaynak.birim)
    setToplamStr(kaynak.toplam !== null ? String(kaynak.toplam) : '')
    setDuzenBitenStr(String(kaynak.biten))
    setBitisStr(kaynak.bitis ?? '')
    setDuzenHatasi(null)
    setIslemHatasi(null)
    setSilOnayAcik(false)
    setDuzenliyor(true)
  }

  async function hizliKaydet(e: FormEvent) {
    e.preventDefault()
    if (!onGuncelle || mesgul) return

    setHizliHata(null)
    setHizliBilgi(null)
    setIslemHatasi(null)

    const temiz = bitenStr.trim()
    if (temiz === '' || !/^\d+$/.test(temiz)) {
      setHizliHata('0 ile 5000 arasında bir sayı yaz.')
      return
    }
    const yeniBiten = Number(temiz)
    if (!Number.isInteger(yeniBiten) || yeniBiten < 0 || yeniBiten > 5000) {
      setHizliHata('0 ile 5000 arasında bir sayı yaz.')
      return
    }
    if (kaynak.toplam !== null && yeniBiten > kaynak.toplam) {
      setHizliHata(`En çok ${kaynak.toplam} olabilir.`)
      return
    }

    setHizliKaydediyor(true)
    try {
      await onGuncelle(kaynak.id, {
        ad: kaynak.ad,
        ders_id: kaynak.ders_id,
        birim: kaynak.birim,
        toplam: kaynak.toplam,
        biten: yeniBiten,
        bitis: kaynak.bitis,
      })
      setHizliBilgi('Kaydedildi.')
    } catch (err) {
      setHizliHata(hataMetni(err, 'İlerleme kaydedilemedi.'))
    } finally {
      setHizliKaydediyor(false)
    }
  }

  async function bitirdimYap() {
    if (!onGuncelle || mesgul) return
    setDurumDegisiyor(true)
    setIslemHatasi(null)
    setHizliHata(null)
    setHizliBilgi(null)
    try {
      await onGuncelle(kaynak.id, {
        ad: kaynak.ad,
        ders_id: kaynak.ders_id,
        birim: kaynak.birim,
        toplam: kaynak.toplam,
        biten: kaynak.toplam !== null ? kaynak.toplam : kaynak.biten,
        bitis: bugun(),
      })
    } catch (err) {
      setIslemHatasi(hataMetni(err, 'Kitap bitirildi olarak işaretlenemedi.'))
    } finally {
      setDurumDegisiyor(false)
    }
  }

  async function devamEdiyorumYap() {
    if (!onGuncelle || mesgul) return
    setDurumDegisiyor(true)
    setIslemHatasi(null)
    try {
      await onGuncelle(kaynak.id, {
        ad: kaynak.ad,
        ders_id: kaynak.ders_id,
        birim: kaynak.birim,
        toplam: kaynak.toplam,
        biten: kaynak.biten,
        bitis: null,
      })
    } catch (err) {
      setIslemHatasi(hataMetni(err, 'Kitap devam ediyor olarak güncellenemedi.'))
    } finally {
      setDurumDegisiyor(false)
    }
  }

  async function duzenlemeyiKaydet(e: FormEvent) {
    e.preventDefault()
    if (!onGuncelle || duzenKaydediyor) return

    setDuzenHatasi(null)
    const temizAd = ad.trim()
    if (temizAd.length < 2 || temizAd.length > 100) {
      setDuzenHatasi('Kitap adı 2 ile 100 karakter arasında olmalı.')
      return
    }

    const temizToplam = toplamStr.trim()
    let toplam: number | null = null
    if (temizToplam !== '') {
      if (!/^\d+$/.test(temizToplam)) {
        setDuzenHatasi('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
        return
      }
      toplam = Number(temizToplam)
      if (!Number.isInteger(toplam) || toplam < 1 || toplam > 5000) {
        setDuzenHatasi('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
        return
      }
    }

    const temizBiten = duzenBitenStr.trim()
    if (temizBiten === '' || !/^\d+$/.test(temizBiten)) {
      setDuzenHatasi('Biten sayı 0 ile 5000 arasında bir tam sayı olmalı.')
      return
    }
    const biten = Number(temizBiten)
    if (!Number.isInteger(biten) || biten < 0 || biten > 5000) {
      setDuzenHatasi('Biten sayı 0 ile 5000 arasında bir tam sayı olmalı.')
      return
    }
    if (toplam !== null && biten > toplam) {
      setDuzenHatasi(`Biten sayı toplamı (${toplam}) aşamaz.`)
      return
    }

    const temizBitis = bitisStr.trim()
    let bitis: string | null = null
    if (temizBitis !== '') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(temizBitis) || temizBitis > bugun()) {
        setDuzenHatasi('Bitiş tarihi bugünden ileri olamaz.')
        return
      }
      bitis = temizBitis
    }

    setDuzenKaydediyor(true)
    try {
      await onGuncelle(kaynak.id, {
        ad: temizAd,
        ders_id: dersIdStr !== '' ? Number(dersIdStr) : null,
        birim,
        toplam,
        biten,
        bitis,
      })
      setDuzenliyor(false)
    } catch (err) {
      setDuzenHatasi(hataMetni(err, 'Değişiklikler kaydedilemedi.'))
    } finally {
      setDuzenKaydediyor(false)
    }
  }

  async function silmeyiOnayla() {
    if (!onSil || siliniyor) return
    setSiliniyor(true)
    setIslemHatasi(null)
    try {
      await onSil(kaynak.id)
      setSilOnayAcik(false)
    } catch (err) {
      setSilOnayAcik(false)
      setIslemHatasi(hataMetni(err, 'Kitap silinemedi.'))
    } finally {
      setSiliniyor(false)
    }
  }

  const hizliInputId = `kitap-biten-${kaynak.id}`

  return (
    <article className={bittiMi ? 'kitap-karti kitap-karti--bitti' : 'kitap-karti'}>
      <div className="kitap-karti__ust">
        <div className="kitap-karti__kimlik">
          <span className="ders-etiketi" title={ders?.ad ?? 'Genel'}>
            {dersAdi}
          </span>
          <h3 className="kitap-karti__ad">{kaynak.ad}</h3>
        </div>
        {kaynak.bitis && (
          <span className="rozet rozet--notr sayisal">
            Bitiş: {tarihKisaYil(kaynak.bitis)}
          </span>
        )}
      </div>

      <div className="kitap-ilerleme">
        <div className="kitap-ilerleme__metin">
          <span className="kitap-ilerleme__deger sayisal">{ilerlemeMetni(kaynak)}</span>
          {yuzde !== null && (
            <span className="ikincil-yazi sayisal">%{yuzde}</span>
          )}
        </div>
        {yuzde !== null && kaynak.toplam !== null && (
          <div
            className="ilerleme-cubugu"
            role="progressbar"
            aria-valuenow={kaynak.biten}
            aria-valuemin={0}
            aria-valuemax={kaynak.toplam}
            aria-label={`${kaynak.ad} ilerleme`}
          >
            <div
              className={
                bittiMi
                  ? 'ilerleme-cubugu__dolgu ilerleme-cubugu__dolgu--bitti'
                  : 'ilerleme-cubugu__dolgu'
              }
              style={{ width: `${yuzde}%` }}
            />
          </div>
        )}
      </div>

      {!saltOkunur && !duzenliyor && (
        <>
          {!bittiMi && (
            <form onSubmit={hizliKaydet} className="kitap-hizli-form" noValidate>
              <label htmlFor={hizliInputId} className="alan__alt-etiket">
                {kaldinSorusu(kaynak.birim)}
              </label>
              <div className="kitap-hizli-satir">
                <input
                  id={hizliInputId}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={kaynak.toplam ?? 5000}
                  className="girdi sayisal kitap-hizli-girdi"
                  value={bitenStr}
                  onChange={e => {
                    setBitenStr(e.target.value)
                    setHizliHata(null)
                    setHizliBilgi(null)
                  }}
                  disabled={mesgul}
                />
                <button
                  type="submit"
                  className="dugme dugme--ana dugme--kucuk"
                  disabled={mesgul}
                >
                  {hizliKaydediyor ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
              {hizliHata && (
                <p className="metin-hata" role="alert">
                  {hizliHata}
                </p>
              )}
              {hizliBilgi && (
                <p className="ikincil-yazi" role="status">
                  {hizliBilgi}
                </p>
              )}
            </form>
          )}

          <div className="kitap-karti__eylemler">
            {!bittiMi ? (
              <button
                type="button"
                className="dugme dugme--ikincil dugme--kucuk"
                disabled={mesgul}
                onClick={() => void bitirdimYap()}
              >
                {durumDegisiyor ? 'İşleniyor...' : 'Bitirdim'}
              </button>
            ) : (
              <button
                type="button"
                className="dugme dugme--ikincil dugme--kucuk"
                disabled={mesgul}
                onClick={() => void devamEdiyorumYap()}
              >
                {durumDegisiyor ? 'İşleniyor...' : 'Devam ediyorum'}
              </button>
            )}
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              disabled={mesgul}
              onClick={duzenlemeyiAc}
            >
              Düzenle
            </button>
            <button
              type="button"
              className="dugme dugme--metin-tehlike dugme--kucuk"
              disabled={mesgul}
              onClick={() => {
                setSilOnayAcik(true)
                setIslemHatasi(null)
              }}
            >
              Sil
            </button>
          </div>

          {islemHatasi && (
            <p className="metin-hata" role="alert">
              {islemHatasi}
            </p>
          )}

          {silOnayAcik && (
            <OnayCubugu
              soru="Bu kitabı silmek istediğine emin misin?"
              onayMetni="Evet, sil"
              bekliyor={siliniyor}
              onayla={() => void silmeyiOnayla()}
              vazgec={() => setSilOnayAcik(false)}
            />
          )}
        </>
      )}

      {!saltOkunur && duzenliyor && (
        <form onSubmit={duzenlemeyiKaydet} className="ic-panel" noValidate>
          <p className="bolum-baslik">Kitabı düzenle</p>
          <div className="alan">
            <label htmlFor={`duzen-ad-${kaynak.id}`} className="alan__alt-etiket">
              Kitap adı
            </label>
            <input
              id={`duzen-ad-${kaynak.id}`}
              type="text"
              className="girdi"
              maxLength={100}
              value={ad}
              onChange={e => setAd(e.target.value)}
              disabled={duzenKaydediyor}
            />
          </div>

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor={`duzen-ders-${kaynak.id}`} className="alan__alt-etiket">
                Ders
              </label>
              <select
                id={`duzen-ders-${kaynak.id}`}
                className="girdi"
                value={dersIdStr}
                onChange={e => setDersIdStr(e.target.value)}
                disabled={duzenKaydediyor}
              >
                <option value="">Genel (tüm dersler)</option>
                {dersler.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.ad}
                  </option>
                ))}
              </select>
            </div>

            <div className="alan">
              <label htmlFor={`duzen-birim-${kaynak.id}`} className="alan__alt-etiket">
                Birim
              </label>
              <select
                id={`duzen-birim-${kaynak.id}`}
                className="girdi"
                value={birim}
                onChange={e => setBirim(e.target.value as Birim)}
                disabled={duzenKaydediyor}
              >
                {BIRIM_SECENEKLERI.map(b => (
                  <option key={b.deger} value={b.deger}>
                    {b.etiket}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor={`duzen-biten-${kaynak.id}`} className="alan__alt-etiket">
                Biten ({birim})
              </label>
              <input
                id={`duzen-biten-${kaynak.id}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={5000}
                className="girdi sayisal"
                value={duzenBitenStr}
                onChange={e => setDuzenBitenStr(e.target.value)}
                disabled={duzenKaydediyor}
              />
            </div>

            <div className="alan">
              <label htmlFor={`duzen-toplam-${kaynak.id}`} className="alan__alt-etiket">
                Toplam (isteğe bağlı)
              </label>
              <input
                id={`duzen-toplam-${kaynak.id}`}
                type="number"
                inputMode="numeric"
                min={1}
                max={5000}
                className="girdi sayisal"
                value={toplamStr}
                onChange={e => setToplamStr(e.target.value)}
                placeholder="Bilinmiyorsa boş bırak"
                disabled={duzenKaydediyor}
              />
            </div>
          </div>

          <div className="alan">
            <label htmlFor={`duzen-bitis-${kaynak.id}`} className="alan__alt-etiket">
              Bitiş tarihi (isteğe bağlı)
            </label>
            <input
              id={`duzen-bitis-${kaynak.id}`}
              type="date"
              className="girdi sayisal"
              max={simdi}
              value={bitisStr}
              onChange={e => setBitisStr(e.target.value)}
              disabled={duzenKaydediyor}
            />
            <p className="alan__yardim">Devam ediyorsa boş bırak; ileri tarih girilemez.</p>
          </div>

          <div className="form-islem-satiri">
            <div className="satir-dugmeler">
              <button
                type="submit"
                className="dugme dugme--ana"
                disabled={duzenKaydediyor}
              >
                {duzenKaydediyor ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
              <button
                type="button"
                className="dugme dugme--ikincil"
                disabled={duzenKaydediyor}
                onClick={() => {
                  setDuzenliyor(false)
                  setDuzenHatasi(null)
                }}
              >
                Vazgeç
              </button>
            </div>
            {duzenHatasi && (
              <p className="metin-hata" role="alert">
                {duzenHatasi}
              </p>
            )}
          </div>
        </form>
      )}
    </article>
  )
}
