import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { gununSozu } from '../sozler'
import { bugun } from '../tarih'
import type { Hedef } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  hataMetni,
  hedefBosMu,
  lgsKalanGun,
  puanBicimle,
  puanCozumle,
} from '../yardimcilar'

export function Hedefim() {
  const { veri, profil } = useOturum()

  const [hedef, setHedef] = useState<Hedef | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [yuklemeHatasi, setYuklemeHatasi] = useState<string | null>(null)

  const [duzenliyor, setDuzenliyor] = useState(false)
  const [hayal, setHayal] = useState('')
  const [lise, setLise] = useState('')
  const [puanStr, setPuanStr] = useState('')
  const [soz, setSoz] = useState('')
  const [kaydediyor, setKaydediyor] = useState(false)
  const [formHatasi, setFormHatasi] = useState<string | null>(null)
  const [kayitMesaji, setKayitMesaji] = useState<string | null>(null)

  const simdi = bugun()
  const kalanGun = lgsKalanGun(simdi)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setYuklemeHatasi(null)
    try {
      const sonuc = await veri.hedef(profil.id)
      setHedef(sonuc)
    } catch (err) {
      setYuklemeHatasi(hataMetni(err, 'Hedef bilgilerin yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil])

  useEffect(() => {
    void yukle()
  }, [yukle])

  function duzenlemeyiAc() {
    setHayal(hedef?.hayal ?? '')
    setLise(hedef?.lise ?? '')
    setPuanStr(hedef?.puan !== null && hedef?.puan !== undefined ? puanBicimle(hedef.puan) : '')
    setSoz(hedef?.soz ?? '')
    setFormHatasi(null)
    setKayitMesaji(null)
    setDuzenliyor(true)
  }

  function duzenlemedenCik() {
    if (kaydediyor) return
    setFormHatasi(null)
    setDuzenliyor(false)
  }

  async function kaydet(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor || !profil) return

    setFormHatasi(null)

    const temizHayal = hayal.trim()
    const temizLise = lise.trim()
    const temizPuan = puanStr.trim()
    const temizSoz = soz.trim()

    if (!temizHayal && !temizLise && !temizPuan && !temizSoz) {
      setFormHatasi('Kaydetmek için en az bir alanı doldur.')
      return
    }
    if (temizHayal.length > 300) {
      setFormHatasi('Hayalin en çok 300 karakter olabilir.')
      return
    }
    if (temizLise.length > 120) {
      setFormHatasi('Lise adı en çok 120 karakter olabilir.')
      return
    }
    if (temizSoz.length > 200) {
      setFormHatasi('Kendine sözün en çok 200 karakter olabilir.')
      return
    }

    const puanSonucu = puanCozumle(temizPuan)
    if (!puanSonucu.gecerli) {
      setFormHatasi(puanSonucu.hata)
      return
    }

    const yeniHedef: Hedef = {
      hayal: temizHayal ? temizHayal : null,
      lise: temizLise ? temizLise : null,
      puan: puanSonucu.deger,
      soz: temizSoz ? temizSoz : null,
    }

    setKaydediyor(true)
    try {
      await veri.hedefKaydet(yeniHedef)
      setHedef(yeniHedef)
      setDuzenliyor(false)
      setKayitMesaji('Hedefin kaydedildi.')
    } catch (err) {
      setFormHatasi(hataMetni(err, 'Hedefin kaydedilemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      setKaydediyor(false)
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Hedefin yükleniyor..." />
  if (yuklemeHatasi) return <HataKutusu ileti={yuklemeHatasi} tekrarDene={() => void yukle()} />

  const bos = hedefBosMu(hedef)
  const metaIkiSutun = Boolean(hedef?.lise?.trim()) && hedef?.puan !== null && hedef?.puan !== undefined

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Hedefim</h1>
        </div>
        {!duzenliyor && !bos && (
          <button
            type="button"
            className="dugme dugme--ikincil"
            onClick={duzenlemeyiAc}
          >
            Düzenle
          </button>
        )}
      </section>

      {kalanGun !== null && (
        <section className="lgs-sayac" aria-label="LGS geri sayımı">
          {kalanGun === 0 ? (
            <p className="lgs-sayac__deger">Bugün LGS</p>
          ) : (
            <>
              <span className="lgs-sayac__etiket">LGS&apos;ye kalan</span>
              <span className="lgs-sayac__deger sayisal">{kalanGun} gün</span>
            </>
          )}
        </section>
      )}

      <figure className="gunun-sozu" aria-label="Günün sözü">
        <figcaption className="hedef-etiket">Günün sözü</figcaption>
        <p className="gunun-sozu__metin">{gununSozu(bugun())}</p>
      </figure>

      {kayitMesaji && !duzenliyor && (
        <p className="bilgi-kutusu" role="status">
          {kayitMesaji}
        </p>
      )}

      {duzenliyor ? (
        <form onSubmit={kaydet} className="optik-kagit bolum-kutu form-yigin" noValidate>
          <div className="alan">
            <div className="alan-ust-satir">
              <label htmlFor="hedef-hayal" className="alan__etiket">
                Hayalim ne?
              </label>
              <span className="ikincil-yazi sayisal">{hayal.length} / 300</span>
            </div>
            <textarea
              id="hedef-hayal"
              className="girdi girdi--metin"
              rows={3}
              maxLength={300}
              value={hayal}
              onChange={e => setHayal(e.target.value)}
              placeholder="Nasıl bir gelecek hayal ediyorsun?"
              disabled={kaydediyor}
            />
          </div>

          <div className="iki-sutun">
            <div className="alan">
              <div className="alan-ust-satir">
                <label htmlFor="hedef-lise" className="alan__etiket">
                  Hangi liseyi istiyorum?
                </label>
                <span className="ikincil-yazi sayisal">{lise.length} / 120</span>
              </div>
              <input
                id="hedef-lise"
                type="text"
                className="girdi"
                maxLength={120}
                value={lise}
                onChange={e => setLise(e.target.value)}
                placeholder="Örnek: Fen Lisesi"
                disabled={kaydediyor}
              />
            </div>

            <div className="alan">
              <label htmlFor="hedef-puan" className="alan__etiket">
                Hedef puanım
              </label>
              <input
                id="hedef-puan"
                type="text"
                inputMode="decimal"
                className="girdi sayisal"
                value={puanStr}
                onChange={e => setPuanStr(e.target.value)}
                placeholder="Örnek: 465,5"
                disabled={kaydediyor}
              />
              <p className="alan__yardim">100 ile 500 arasında, en çok 2 ondalık (virgül ya da nokta).</p>
            </div>
          </div>

          <div className="alan">
            <div className="alan-ust-satir">
              <label htmlFor="hedef-soz" className="alan__etiket">
                Kendime sözüm
              </label>
              <span className="ikincil-yazi sayisal">{soz.length} / 200</span>
            </div>
            <textarea
              id="hedef-soz"
              className="girdi girdi--metin"
              rows={2}
              maxLength={200}
              value={soz}
              onChange={e => setSoz(e.target.value)}
              placeholder="Kendine hatırlatmak istediğin kısa bir söz..."
              disabled={kaydediyor}
            />
          </div>

          <div className="form-islem-satiri">
            {formHatasi && <HataKutusu ileti={formHatasi} />}
            <div className="satir-dugmeler">
              <button
                type="submit"
                className="dugme dugme--ana dugme--buyuk"
                disabled={kaydediyor}
              >
                {kaydediyor ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
              <button
                type="button"
                className="dugme dugme--ikincil dugme--buyuk"
                disabled={kaydediyor}
                onClick={duzenlemedenCik}
              >
                Vazgeç
              </button>
            </div>
          </div>
        </form>
      ) : bos ? (
        <BosDurum
          baslik="Nereye yürümek istediğini buraya yaz."
          aciklama="Hayalini, istediğin liseyi ya da kendine vereceğin küçük bir sözü not edebilirsin. İstediğin zaman değiştirebilirsin."
          eylem={
            <button
              type="button"
              className="dugme dugme--ana dugme--buyuk"
              onClick={duzenlemeyiAc}
            >
              Hedefimi yaz
            </button>
          }
        />
      ) : (
        <section className="optik-kagit bolum-kutu hedef-kart" aria-label="Yazdığın hedef">
          {hedef?.hayal?.trim() && (
            <div className="hedef-blok">
              <span className="hedef-etiket">Hayalim</span>
              <p className="hedef-hayal">{hedef.hayal}</p>
            </div>
          )}

          {(hedef?.lise?.trim() || (hedef?.puan !== null && hedef?.puan !== undefined)) && (
            <div className={metaIkiSutun ? 'hedef-meta hedef-meta--iki' : 'hedef-meta'}>
              {hedef?.lise?.trim() && (
                <div className="ozet-kutu">
                  <span className="ozet-kutu__etiket">İstediğim lise</span>
                  <span className="hedef-deger">{hedef.lise}</span>
                </div>
              )}
              {hedef?.puan !== null && hedef?.puan !== undefined && (
                <div className="ozet-kutu">
                  <span className="ozet-kutu__etiket">Hedef puanım</span>
                  <span className="hedef-deger hedef-deger--puan sayisal">
                    {puanBicimle(hedef.puan)}
                  </span>
                </div>
              )}
            </div>
          )}

          {hedef?.soz?.trim() && (
            <div className="hedef-blok">
              <span className="hedef-etiket">Kendime sözüm</span>
              <p className="hedef-soz">{hedef.soz}</p>
            </div>
          )}
        </section>
      )}

      <p className="hedef-gizlilik-notu" role="note">
        Koçun ve öğretmenlerin bu sayfayı görebilir.
      </p>
    </div>
  )
}
