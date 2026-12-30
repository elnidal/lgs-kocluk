import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { KaynakRehberi } from '../parcalar/KaynakRehberi'
import { KitapKarti } from '../parcalar/KitapKarti'
import type { Birim, Ders, Kaynak, KaynakBilgisi } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni } from '../yardimcilar'

const BIRIM_SECENEKLERI: ReadonlyArray<{ deger: Birim; etiket: string }> = [
  { deger: 'test', etiket: 'Test' },
  { deger: 'sayfa', etiket: 'Sayfa' },
  { deger: 'deneme', etiket: 'Deneme' },
]

export function OgrenciKitaplar() {
  const { veri, profil } = useOturum()

  const [dersler, setDersler] = useState<Ders[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const [rehberAcik, setRehberAcik] = useState(false)
  const [ekleAcik, setEkleAcik] = useState(false)
  const [ad, setAd] = useState('')
  const [dersIdStr, setDersIdStr] = useState('')
  const [birim, setBirim] = useState<Birim>('test')
  const [toplamStr, setToplamStr] = useState('')
  const [ekleniyor, setEkleniyor] = useState(false)
  // Aynı anda iki basış iki kitap eklemesin.
  const kilitRef = useRef(false)
  const [formHatasi, setFormHatasi] = useState<string | null>(null)
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setHata(null)
    try {
      const [d, ky] = await Promise.all([
        veri.dersler(),
        veri.kaynaklar(profil.id),
      ])
      setDersler(d)
      setKaynaklar(ky)
    } catch (err) {
      setHata(hataMetni(err, 'Kitapların yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil])

  useEffect(() => {
    void yukle()
  }, [yukle])

  function eklemeAc() {
    setAd('')
    setDersIdStr('')
    setBirim('test')
    setToplamStr('')
    setFormHatasi(null)
    setBilgiMesaji(null)
    setEkleAcik(true)
  }

  async function kitapEkle(e: FormEvent) {
    e.preventDefault()
    if (kilitRef.current) return

    setFormHatasi(null)
    const temizAd = ad.trim()
    if (temizAd.length < 2 || temizAd.length > 100) {
      setFormHatasi('Kitap adı 2 ile 100 karakter arasında olmalı.')
      return
    }

    const temizToplam = toplamStr.trim()
    let toplam: number | null = null
    if (temizToplam !== '') {
      if (!/^\d+$/.test(temizToplam)) {
        setFormHatasi('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
        return
      }
      toplam = Number(temizToplam)
      if (!Number.isInteger(toplam) || toplam < 1 || toplam > 5000) {
        setFormHatasi('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
        return
      }
    }

    const dersId = dersIdStr !== '' ? Number(dersIdStr) : null

    kilitRef.current = true
    setEkleniyor(true)
    try {
      const eklenen = await veri.kaynakEkle(temizAd, dersId, { birim, toplam })
      setKaynaklar(onceki =>
        [...onceki, eklenen].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
      )
      setEkleAcik(false)
      setBilgiMesaji('Kitap eklendi.')
    } catch (err) {
      setFormHatasi(hataMetni(err, 'Kitap eklenemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      kilitRef.current = false
      setEkleniyor(false)
    }
  }

  async function kitapGuncelle(id: number, bilgi: KaynakBilgisi) {
    await veri.kaynakGuncelle(id, bilgi)
    setKaynaklar(onceki =>
      onceki
        .map(k => (k.id === id ? { ...k, ...bilgi } : k))
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    )
    setBilgiMesaji(null)
  }

  async function kitapSil(id: number) {
    await veri.kaynakSil(id)
    setKaynaklar(onceki => onceki.filter(k => k.id !== id))
    setBilgiMesaji('Kitap silindi.')
  }

  if (yukleniyor) return <Yukleniyor metin="Kitapların yükleniyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  const devamEdenler = kaynaklar.filter(k => k.bitis === null)
  const bitenler = kaynaklar
    .filter(k => k.bitis !== null)
    .sort((a, b) => (b.bitis ?? '').localeCompare(a.bitis ?? '') || a.ad.localeCompare(b.ad, 'tr'))

  async function rehberdenEkle(kitapAdi: string, kitapDersId: number, kitapBirim: Birim) {
    const yeni = await veri.kaynakEkle(kitapAdi, kitapDersId, { birim: kitapBirim, toplam: null })
    setKaynaklar(onceki =>
      [...onceki, yeni].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    )
    setBilgiMesaji(`"${kitapAdi}" kitaplarına eklendi.`)
  }

  const mevcutAdlar = new Set(kaynaklar.map(k => k.ad.trim().toLocaleLowerCase('tr')))

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Kitaplar</h1>
          <p className="ikincil-yazi">Çözdüğün soru bankalarını ve ilerlemeni takip et.</p>
        </div>
        <div className="satir-dugmeler">
          <button
            type="button"
            className="dugme dugme--ikincil"
            aria-expanded={rehberAcik}
            onClick={() => setRehberAcik(v => !v)}
          >
            {rehberAcik ? 'Rehberi gizle' : 'Önerilen kaynaklar'}
          </button>
          {!ekleAcik && (
            <button
              type="button"
              className="dugme dugme--ana"
              onClick={eklemeAc}
            >
              + Kitap ekle
            </button>
          )}
        </div>
      </section>

      {rehberAcik && (
        <KaynakRehberi mevcutAdlar={mevcutAdlar} onKitapEkle={rehberdenEkle} />
      )}

      {bilgiMesaji && !ekleAcik && (
        <p className="bilgi-kutusu" role="status">
          {bilgiMesaji}
        </p>
      )}

      {ekleAcik && (
        <form onSubmit={kitapEkle} className="optik-kagit bolum-kutu form-yigin" noValidate>
          <h2 className="bolum-baslik">Yeni kitap ekle</h2>

          <div className="iki-sutun">
            <div className="alan">
              <div className="alan-ust-satir">
                <label htmlFor="kitap-ad" className="alan__etiket">
                  Kitap adı
                </label>
                <span className="ikincil-yazi sayisal">{ad.length} / 100</span>
              </div>
              <input
                id="kitap-ad"
                type="text"
                className="girdi"
                maxLength={100}
                value={ad}
                onChange={e => {
                  setAd(e.target.value)
                  setFormHatasi(null)
                }}
                placeholder="Örnek: Matematik Soru Bankası"
                disabled={ekleniyor}
              />
            </div>

            <div className="alan">
              <label htmlFor="kitap-ders" className="alan__etiket">
                Ders
              </label>
              <select
                id="kitap-ders"
                className="girdi"
                value={dersIdStr}
                onChange={e => setDersIdStr(e.target.value)}
                disabled={ekleniyor}
              >
                <option value="">Genel (tüm dersler)</option>
                {dersler.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.ad}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="kitap-birim" className="alan__etiket">
                Birim
              </label>
              <select
                id="kitap-birim"
                className="girdi"
                value={birim}
                onChange={e => setBirim(e.target.value as Birim)}
                disabled={ekleniyor}
              >
                {BIRIM_SECENEKLERI.map(b => (
                  <option key={b.deger} value={b.deger}>
                    {b.etiket}
                  </option>
                ))}
              </select>
            </div>

            <div className="alan">
              <label htmlFor="kitap-toplam" className="alan__etiket">
                Toplam {birim} sayısı (isteğe bağlı)
              </label>
              <input
                id="kitap-toplam"
                type="number"
                inputMode="numeric"
                min={1}
                max={5000}
                className="girdi sayisal"
                value={toplamStr}
                onChange={e => {
                  setToplamStr(e.target.value)
                  setFormHatasi(null)
                }}
                placeholder="Bilinmiyorsa boş bırak"
                disabled={ekleniyor}
              />
            </div>
          </div>

          <div className="form-islem-satiri">
            <div className="satir-dugmeler satir-dugmeler--hizali">
              <button
                type="submit"
                className="dugme dugme--ana dugme--buyuk"
                disabled={ekleniyor}
              >
                {ekleniyor ? 'Ekleniyor...' : 'Kitabı ekle'}
              </button>
              <button
                type="button"
                className="dugme dugme--ikincil dugme--buyuk"
                disabled={ekleniyor}
                onClick={() => {
                  setEkleAcik(false)
                  setFormHatasi(null)
                }}
              >
                Vazgeç
              </button>
            </div>
            {formHatasi && (
              <p className="metin-hata" role="alert">
                {formHatasi}
              </p>
            )}
          </div>
        </form>
      )}

      {kaynaklar.length === 0 ? (
        <BosDurum
          baslik="Henüz kitap eklemedin."
          aciklama="Çözdüğün soru bankalarını ekleyip kaçıncı testte kaldığını takip edebilirsin."
          eylem={
            !ekleAcik ? (
              <button
                type="button"
                className="dugme dugme--ana"
                onClick={eklemeAc}
              >
                + Kitap ekle
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <section className="bolum" aria-labelledby="devam-eden-kitaplar-baslik">
            <div className="bolum-ust">
              <h2 id="devam-eden-kitaplar-baslik" className="bolum-baslik">
                Devam edenler
              </h2>
              <span className="ikincil-yazi sayisal">{devamEdenler.length} kitap</span>
            </div>

            {devamEdenler.length === 0 ? (
              <div className="gorev-bos-satir">
                <p className="ikincil-yazi">Şu an devam eden kitap yok.</p>
              </div>
            ) : (
              <div className="kitap-listesi">
                {devamEdenler.map(k => (
                  <KitapKarti
                    key={k.id}
                    kaynak={k}
                    dersler={dersler}
                    onGuncelle={kitapGuncelle}
                    onSil={kitapSil}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="bolum" aria-labelledby="biten-kitaplar-baslik">
            <div className="bolum-ust">
              <h2 id="biten-kitaplar-baslik" className="bolum-baslik">
                Bitenler
              </h2>
              <span className="ikincil-yazi sayisal">{bitenler.length} kitap</span>
            </div>

            {bitenler.length === 0 ? (
              <div className="gorev-bos-satir">
                <p className="ikincil-yazi">Henüz bitirdiğin kitap yok.</p>
              </div>
            ) : (
              <div className="kitap-listesi">
                {bitenler.map(k => (
                  <KitapKarti
                    key={k.id}
                    kaynak={k}
                    dersler={dersler}
                    onGuncelle={kitapGuncelle}
                    onSil={kitapSil}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
