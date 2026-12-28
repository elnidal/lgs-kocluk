import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { DenemeCizelgesi } from '../parcalar/DenemeCizelgesi'
import { HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { bugun } from '../tarih'
import type { Deneme, DenemeSonucu, Ders } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, kisaDersAdi, netHesapla, netMetni } from '../yardimcilar'

const EN_ERKEN_TARIH = '2026-08-01'

interface DersGirdisi {
  dogru: string
  yanlis: string
}

type DersHesap =
  | { tip: 'bos' }
  | { tip: 'hata'; ileti: string }
  | { tip: 'gecerli'; sonuc: DenemeSonucu; net: number }

function bosGirdiler(dersler: readonly Ders[]): Record<number, DersGirdisi> {
  const sonuc: Record<number, DersGirdisi> = {}
  for (const d of dersler) {
    sonuc[d.id] = { dogru: '', yanlis: '' }
  }
  return sonuc
}

function dersSonucuHesapla(ders: Ders, girdi: DersGirdisi | undefined): DersHesap {
  const soruSayisi = ders.deneme_soru
  if (soruSayisi === null) return { tip: 'bos' }
  const dTemiz = (girdi?.dogru ?? '').trim()
  const yTemiz = (girdi?.yanlis ?? '').trim()
  if (dTemiz === '' && yTemiz === '') return { tip: 'bos' }

  const dHam = dTemiz === '' ? '0' : dTemiz
  const yHam = yTemiz === '' ? '0' : yTemiz
  if (!/^\d+$/.test(dHam) || !/^\d+$/.test(yHam)) {
    return { tip: 'hata', ileti: '0 ya da büyük tam sayı yaz.' }
  }
  const dogru = Number(dHam)
  const yanlis = Number(yHam)
  const bos = soruSayisi - dogru - yanlis
  if (bos < 0) {
    return {
      tip: 'hata',
      ileti: `Doğru ve yanlış toplamı ${soruSayisi} soruyu aşamaz.`,
    }
  }
  return {
    tip: 'gecerli',
    sonuc: { ders_id: ders.id, dogru, yanlis, bos },
    net: netHesapla([{ dogru, yanlis }]),
  }
}

export function OgrenciDenemeler() {
  const { veri, profil } = useOturum()

  const [simdi] = useState(() => bugun())
  const [dersler, setDersler] = useState<Ders[]>([])
  const [denemeler, setDenemeler] = useState<Deneme[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const [formAcik, setFormAcik] = useState(false)
  const [duzenlenenId, setDuzenlenenId] = useState<number | null>(null)
  const [tarih, setTarih] = useState(simdi)
  const [ad, setAd] = useState('')
  const [girdiler, setGirdiler] = useState<Record<number, DersGirdisi>>({})
  const [aciklama, setAciklama] = useState('')
  const [kaydediyor, setKaydediyor] = useState(false)
  // Aynı anda iki basış iki deneme eklemesin.
  const kilitRef = useRef(false)
  const [formHatasi, setFormHatasi] = useState<string | null>(null)
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setHata(null)
    try {
      const [d, dn] = await Promise.all([
        veri.dersler(),
        veri.denemeler(profil.id),
      ])
      setDersler(d)
      setDenemeler(dn)
    } catch (err) {
      setHata(hataMetni(err, 'Denemelerin yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil])

  useEffect(() => {
    void yukle()
  }, [yukle])

  const siraliDersler = [...dersler]
    .filter(d => d.deneme_soru !== null)
    .sort((a, b) => a.sira - b.sira)

  function yeniDenemeAc() {
    setDuzenlenenId(null)
    setTarih(simdi)
    setAd('')
    setGirdiler(bosGirdiler(siraliDersler))
    setAciklama('')
    setFormHatasi(null)
    setBilgiMesaji(null)
    setFormAcik(true)
  }

  function duzenleAc(deneme: Deneme) {
    const doldurulmus = bosGirdiler(siraliDersler)
    for (const s of deneme.sonuclar) {
      doldurulmus[s.ders_id] = {
        dogru: String(s.dogru),
        yanlis: String(s.yanlis),
      }
    }
    setDuzenlenenId(deneme.id)
    setTarih(deneme.tarih)
    setAd(deneme.ad)
    setGirdiler(doldurulmus)
    setAciklama(deneme.aciklama ?? '')
    setFormHatasi(null)
    setBilgiMesaji(null)
    setFormAcik(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function formuKapat() {
    if (kaydediyor) return
    setFormAcik(false)
    setDuzenlenenId(null)
    setFormHatasi(null)
  }

  function girdiDegistir(dersId: number, alan: 'dogru' | 'yanlis', deger: string) {
    setGirdiler(onceki => ({
      ...onceki,
      [dersId]: {
        dogru: alan === 'dogru' ? deger : (onceki[dersId]?.dogru ?? ''),
        yanlis: alan === 'yanlis' ? deger : (onceki[dersId]?.yanlis ?? ''),
      },
    }))
    setFormHatasi(null)
  }

  const hesaplar = siraliDersler.map(ders => ({
    ders,
    hesap: dersSonucuHesapla(ders, girdiler[ders.id]),
  }))
  const gecerliSonuclar = hesaplar
    .filter((x): x is { ders: Ders; hesap: Extract<DersHesap, { tip: 'gecerli' }> } => x.hesap.tip === 'gecerli')
    .map(x => x.hesap.sonuc)
  const dersHatasiVar = hesaplar.some(x => x.hesap.tip === 'hata')
  const toplamNet = gecerliSonuclar.length > 0 ? netHesapla(gecerliSonuclar) : null

  async function kaydet(e: FormEvent) {
    e.preventDefault()
    if (kilitRef.current || !profil) return

    setFormHatasi(null)
    const suAn = bugun()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih) || tarih < EN_ERKEN_TARIH || tarih > suAn) {
      setFormHatasi('Tarih 1 Ağustos 2026 ile bugün arasında olmalı.')
      return
    }
    const temizAd = ad.trim()
    if (temizAd.length < 2 || temizAd.length > 100) {
      setFormHatasi('Deneme adı 2 ile 100 karakter arasında olmalı.')
      return
    }
    if (dersHatasiVar) {
      setFormHatasi('Soru sayısını aşan ya da geçersiz ders alanlarını düzelt.')
      return
    }
    if (gecerliSonuclar.length === 0) {
      setFormHatasi('En az bir dersin sonucunu gir.')
      return
    }
    const temizNot = aciklama.trim()
    if (temizNot.length > 500) {
      setFormHatasi('Not en çok 500 karakter olabilir.')
      return
    }

    kilitRef.current = true
    setKaydediyor(true)
    try {
      await veri.denemeKaydet(duzenlenenId, {
        tarih,
        ad: temizAd,
        aciklama: temizNot ? temizNot : null,
        sonuclar: gecerliSonuclar,
      })
      const guncel = await veri.denemeler(profil.id)
      setDenemeler(guncel)
      setBilgiMesaji(duzenlenenId === null ? 'Deneme kaydedildi.' : 'Deneme güncellendi.')
      setFormAcik(false)
      setDuzenlenenId(null)
    } catch (err) {
      setFormHatasi(hataMetni(err, 'Deneme kaydedilemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      kilitRef.current = false
      setKaydediyor(false)
    }
  }

  async function denemeSil(id: number) {
    if (!profil) return
    await veri.denemeSil(id)
    setDenemeler(onceki => onceki.filter(x => x.id !== id))
    if (duzenlenenId === id) {
      setFormAcik(false)
      setDuzenlenenId(null)
    }
    setBilgiMesaji('Deneme silindi.')
  }

  if (yukleniyor) return <Yukleniyor metin="Denemelerin yükleniyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Denemeler</h1>
          <p className="ikincil-yazi">Genel ve branş denemelerini buradan takip edebilirsin.</p>
        </div>
        {!formAcik && (
          <button
            type="button"
            className="dugme dugme--ana"
            onClick={yeniDenemeAc}
          >
            + Deneme ekle
          </button>
        )}
      </section>

      {bilgiMesaji && !formAcik && (
        <p className="bilgi-kutusu" role="status">
          {bilgiMesaji}
        </p>
      )}

      {formAcik && (
        <form onSubmit={kaydet} className="optik-kagit bolum-kutu form-yigin" noValidate>
          <h2 className="bolum-baslik">
            {duzenlenenId === null ? 'Yeni deneme ekle' : 'Denemeyi düzenle'}
          </h2>

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="deneme-tarih" className="alan__etiket">
                Tarih
              </label>
              <input
                id="deneme-tarih"
                type="date"
                className="girdi sayisal"
                min={EN_ERKEN_TARIH}
                max={simdi}
                value={tarih}
                onChange={e => {
                  setTarih(e.target.value)
                  setFormHatasi(null)
                }}
                disabled={kaydediyor}
              />
            </div>

            <div className="alan">
              <div className="alan-ust-satir">
                <label htmlFor="deneme-ad" className="alan__etiket">
                  Deneme adı
                </label>
                <span className="ikincil-yazi sayisal">{ad.length} / 100</span>
              </div>
              <input
                id="deneme-ad"
                type="text"
                className="girdi"
                maxLength={100}
                value={ad}
                onChange={e => {
                  setAd(e.target.value)
                  setFormHatasi(null)
                }}
                placeholder="Örnek: 4. Kurumsal Deneme"
                disabled={kaydediyor}
              />
            </div>
          </div>

          <fieldset className="alan-grubu">
            <legend className="alan__etiket">Ders sonuçları</legend>
            <p className="alan__yardim">
              Yalnız doğru ve yanlış sayılarını yaz; boş kendiliğinden hesaplanır. Çözmediğin dersi boş bırakabilirsin.
            </p>

            <div className="deneme-form-dersler">
              {hesaplar.map(({ ders, hesap }) => {
                const girdi = girdiler[ders.id] ?? { dogru: '', yanlis: '' }
                const soruSayisi = ders.deneme_soru ?? 0
                const hatali = hesap.tip === 'hata'

                return (
                  <div
                    key={ders.id}
                    className={
                      hatali
                        ? 'deneme-form-ders deneme-form-ders--hatali'
                        : 'deneme-form-ders'
                    }
                  >
                    <div className="deneme-form-ders__ust">
                      <span className="deneme-form-ders__ad" title={ders.ad}>
                        {kisaDersAdi(ders)}
                      </span>
                      <span className="ikincil-yazi sayisal">{soruSayisi} soru</span>
                    </div>

                    <div className="deneme-form-ders__alanlar">
                      <div className="alan">
                        <label
                          htmlFor={`deneme-d-${ders.id}`}
                          className="alan__alt-etiket"
                        >
                          Doğru
                        </label>
                        <input
                          id={`deneme-d-${ders.id}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={soruSayisi}
                          className="girdi sayisal"
                          value={girdi.dogru}
                          onChange={e => girdiDegistir(ders.id, 'dogru', e.target.value)}
                          placeholder="–"
                          disabled={kaydediyor}
                        />
                      </div>

                      <div className="alan">
                        <label
                          htmlFor={`deneme-y-${ders.id}`}
                          className="alan__alt-etiket"
                        >
                          Yanlış
                        </label>
                        <input
                          id={`deneme-y-${ders.id}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={soruSayisi}
                          className="girdi sayisal"
                          value={girdi.yanlis}
                          onChange={e => girdiDegistir(ders.id, 'yanlis', e.target.value)}
                          placeholder="–"
                          disabled={kaydediyor}
                        />
                      </div>

                      <div className="deneme-form-ders__ozet sayisal">
                        <span className="ikincil-yazi">
                          Boş:{' '}
                          {hesap.tip === 'gecerli' ? hesap.sonuc.bos : '–'}
                        </span>
                        <span className="deneme-form-ders__net">
                          Net:{' '}
                          {hesap.tip === 'gecerli' ? netMetni(hesap.net) : '–'}
                        </span>
                      </div>
                    </div>

                    {hesap.tip === 'hata' && (
                      <p className="metin-hata" role="alert">
                        {hesap.ileti}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </fieldset>

          <div className="deneme-form-toplam" aria-live="polite">
            <span className="deneme-form-toplam__etiket">
              Toplam net
              {gecerliSonuclar.length > 0 ? ` (${gecerliSonuclar.length} ders)` : ''}
            </span>
            <span className="deneme-form-toplam__deger sayisal">
              {toplamNet !== null ? `${netMetni(toplamNet)} net` : '–'}
            </span>
          </div>

          <div className="alan">
            <div className="alan-ust-satir">
              <label htmlFor="deneme-not" className="alan__etiket">
                Not (isteğe bağlı)
              </label>
              <span className="ikincil-yazi sayisal">{aciklama.length} / 500</span>
            </div>
            <textarea
              id="deneme-not"
              className="girdi girdi--metin"
              rows={2}
              maxLength={500}
              value={aciklama}
              onChange={e => setAciklama(e.target.value)}
              placeholder="Süre, dikkat ya da eksik konularla ilgili kısa not..."
              disabled={kaydediyor}
            />
          </div>

          <div className="form-islem-satiri">
            <div className="satir-dugmeler satir-dugmeler--hizali">
              <button
                type="submit"
                className="dugme dugme--ana dugme--buyuk"
                disabled={kaydediyor}
              >
                {kaydediyor
                  ? 'Kaydediliyor...'
                  : duzenlenenId === null
                    ? 'Denemeyi kaydet'
                    : 'Değişiklikleri kaydet'}
              </button>
              <button
                type="button"
                className="dugme dugme--ikincil dugme--buyuk"
                disabled={kaydediyor}
                onClick={formuKapat}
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

      <DenemeCizelgesi
        denemeler={denemeler}
        dersler={dersler}
        bosAciklama="İlk denemeni eklediğinde netlerin ve çizelgen burada görünecek."
        onDuzenle={duzenleAc}
        onSil={denemeSil}
      />
    </div>
  )
}
