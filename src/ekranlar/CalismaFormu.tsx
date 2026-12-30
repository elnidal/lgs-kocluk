import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Kaynak, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  hataMetni,
  kisaDersAdi,
  sonSecimKaydet,
  sonSecimOku,
} from '../yardimcilar'

const HAZIR_SURELER = [20, 30, 40, 60] as const

interface DonusDurumu {
  donus?: string
  tarih?: string
  ders_id?: number | null
  konu_id?: number | null
  sure_dk?: number | null
}

export function CalismaFormu() {
  const { veri, profil } = useOturum()
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams<{ id?: string }>()
  const duzenlemeModu = id !== undefined
  const duzenlemeId = id !== undefined && /^\d+$/.test(id) ? Number(id) : null
  const donusYolu = ((location.state as DonusDurumu | null)?.donus) || '/bugun'

  // Form açıkken gece yarısı geçerse yazılanlar silinmesin diye gün sabit tutulur.
  const [simdi] = useState(() => bugun())
  const enEskiTarih = gunEkle(simdi, -7)
  // Bugün sayfasındaki hatırlatma ya da Program'daki "Kayda dök" ön bilgi gönderebilir.
  const konumDurumu = location.state as DonusDurumu | null
  const istenenTarih = konumDurumu?.tarih
  const baslangicTarihi =
    istenenTarih && istenenTarih >= enEskiTarih && istenenTarih <= simdi ? istenenTarih : simdi

  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [yuklemeHatasi, setYuklemeHatasi] = useState<string | null>(null)
  const [kilitMesaji, setKilitMesaji] = useState<string | null>(null)

  const [dersId, setDersId] = useState<number>(1)
  const [konuId, setKonuId] = useState<number>(0)
  const [sureStr, setSureStr] = useState<string>('')
  const [dogruStr, setDogruStr] = useState<string>('')
  const [yanlisStr, setYanlisStr] = useState<string>('')
  const [bosStr, setBosStr] = useState<string>('')
  const [kaynakId, setKaynakId] = useState<string>('')
  const [aciklama, setAciklama] = useState<string>('')
  const [tarih, setTarih] = useState<string>(simdi)

  const [yeniKaynakAcik, setYeniKaynakAcik] = useState(false)
  const [tumKaynaklarAcik, setTumKaynaklarAcik] = useState(false)
  const [yeniKaynakAd, setYeniKaynakAd] = useState('')
  const [yeniKaynakDerseOzel, setYeniKaynakDerseOzel] = useState(true)
  const [kaynakEkleniyor, setKaynakEkleniyor] = useState(false)
  const [kaynakHatasi, setKaynakHatasi] = useState<string | null>(null)

  const [kaydediyor, setKaydediyor] = useState(false)
  const [formHatasi, setFormHatasi] = useState<string | null>(null)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setYuklemeHatasi(null)
    setKilitMesaji(null)
    try {
      const [d, k, ky] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.kaynaklar(profil.id),
      ])
      setDersler(d)
      setKonular(k)
      setKaynaklar(ky)

      if (duzenlemeModu) {
        if (duzenlemeId === null) {
          setKilitMesaji('Aradığın kayıt bulunamadı.')
          return
        }
        const kayitlar = await veri.kayitlar(profil.id, gunEkle(simdi, -30))
        const mevcut = kayitlar.find(x => x.id === duzenlemeId)
        if (!mevcut) {
          setKilitMesaji('Aradığın kayıt bulunamadı.')
          return
        }
        if (mevcut.tarih < enEskiTarih || mevcut.tarih > simdi) {
          setKilitMesaji('Bu kayıt 7 günden eski olduğu için düzenlenemez.')
          return
        }
        setDersId(mevcut.ders_id)
        setKonuId(mevcut.konu_id)
        setSureStr(String(mevcut.sure_dk))
        setDogruStr(String(mevcut.dogru))
        setYanlisStr(String(mevcut.yanlis))
        setBosStr(String(mevcut.bos))
        setKaynakId(mevcut.kaynak_id ? String(mevcut.kaynak_id) : '')
        setAciklama(mevcut.aciklama ?? '')
        setTarih(mevcut.tarih)
      } else {
        const son = sonSecimOku(profil.id)
        const onDers =
          konumDurumu?.ders_id && d.some(x => x.id === konumDurumu.ders_id)
            ? konumDurumu.ders_id
            : null
        const baslangicDers =
          onDers ??
          (son && d.some(x => x.id === son.ders_id) ? son.ders_id : (d[0]?.id ?? 1))
        setDersId(baslangicDers)
        const onKonu =
          konumDurumu?.konu_id &&
          k.some(x => x.id === konumDurumu.konu_id && x.ders_id === baslangicDers)
            ? konumDurumu.konu_id
            : 0
        setKonuId(onKonu)
        if (konumDurumu?.sure_dk && konumDurumu.sure_dk > 0) {
          setSureStr(String(konumDurumu.sure_dk))
        }
        setTarih(baslangicTarihi)

        if (son && son.kaynak_id !== null) {
          const eslesen = ky.find(
            x =>
              x.id === son.kaynak_id &&
              (x.ders_id === null || x.ders_id === baslangicDers),
          )
          setKaynakId(eslesen ? String(eslesen.id) : '')
        }
      }
    } catch (err) {
      setYuklemeHatasi(hataMetni(err, 'Form bilgileri yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil, duzenlemeModu, duzenlemeId, simdi, enEskiTarih, baslangicTarihi])

  useEffect(() => {
    void yukle()
  }, [yukle])

  function dersSec(yeniDersId: number) {
    setDersId(yeniDersId)
    setKonuId(0)
    if (kaynakId) {
      const seciliKaynak = kaynaklar.find(x => String(x.id) === kaynakId)
      if (seciliKaynak && seciliKaynak.ders_id !== null && seciliKaynak.ders_id !== yeniDersId) {
        setKaynakId('')
      }
    }
  }

  async function yeniKaynakKaydet() {
    const temiz = yeniKaynakAd.trim()
    if (temiz.length < 2) {
      setKaynakHatasi('Kaynak adı en az 2 karakter olmalı.')
      return
    }
    if (temiz.length > 100) {
      setKaynakHatasi('Kaynak adı en çok 100 karakter olabilir.')
      return
    }
    setKaynakEkleniyor(true)
    setKaynakHatasi(null)
    try {
      const eklenen = await veri.kaynakEkle(temiz, yeniKaynakDerseOzel ? dersId : null)
      setKaynaklar(onceki =>
        [...onceki, eklenen].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
      )
      setKaynakId(String(eklenen.id))
      setYeniKaynakAd('')
      setYeniKaynakAcik(false)
    } catch (err) {
      setKaynakHatasi(hataMetni(err, 'Kaynak eklenemedi.'))
    } finally {
      setKaynakEkleniyor(false)
    }
  }

  function sayiOku(ham: string): number | null {
    const temiz = ham.trim()
    if (temiz === '') return 0
    if (!/^\d+$/.test(temiz)) return null
    return Number(temiz)
  }

  async function kaydet(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor || !profil) return

    setFormHatasi(null)

    if (!konuId) {
      setFormHatasi('Bir konu seç.')
      return
    }
    const sure = sayiOku(sureStr)
    if (sure === null || sure < 1 || sure > 720) {
      setFormHatasi(sureStr.trim() === '' ? 'Kaç dakika çalıştığını seç ya da yaz.' : 'Süre 1 ile 720 dakika arasında olmalı.')
      return
    }
    const dogru = sayiOku(dogruStr)
    const yanlis = sayiOku(yanlisStr)
    const bos = sayiOku(bosStr)
    if (
      dogru === null ||
      yanlis === null ||
      bos === null ||
      dogru > 1000 ||
      yanlis > 1000 ||
      bos > 1000
    ) {
      setFormHatasi('Doğru, yanlış ve boş sayıları 0 ile 1000 arasında olmalı.')
      return
    }
    if (tarih < enEskiTarih || tarih > simdi) {
      setFormHatasi('Tarih bugünden en çok 7 gün geriye olabilir.')
      return
    }
    const temizNot = aciklama.trim()
    if (temizNot.length > 500) {
      setFormHatasi('Not en çok 500 karakter olabilir.')
      return
    }

    const secilenKaynakId = kaynakId ? Number(kaynakId) : null
    const govde = {
      tarih,
      ders_id: dersId,
      konu_id: konuId,
      kaynak_id: secilenKaynakId,
      sure_dk: sure,
      dogru,
      yanlis,
      bos,
      aciklama: temizNot ? temizNot : null,
    }

    setKaydediyor(true)
    try {
      if (duzenlemeModu && duzenlemeId !== null) {
        await veri.kayitGuncelle(duzenlemeId, govde)
      } else {
        await veri.kayitEkle(govde)
      }
      sonSecimKaydet(profil.id, { ders_id: dersId, kaynak_id: secilenKaynakId })
      navigate(donusYolu, { replace: true })
    } catch (err) {
      setFormHatasi(hataMetni(err, 'Kayıt kaydedilemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      setKaydediyor(false)
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Form hazırlanıyor..." />
  if (yuklemeHatasi) return <HataKutusu ileti={yuklemeHatasi} tekrarDene={() => void yukle()} />
  if (kilitMesaji) {
    return (
      <BosDurum
        baslik={kilitMesaji}
        eylem={
          <Link to={donusYolu} className="dugme dugme--ana">
            Geri dön
          </Link>
        }
      />
    )
  }

  const dersKonulari = konular.filter(k => k.ders_id === dersId)
  const uyumluKaynaklar = kaynaklar.filter(
    k => k.ders_id === dersId || k.ders_id === null,
  )
  const digerKaynaklar = kaynaklar.filter(
    k => k.ders_id !== dersId && k.ders_id !== null,
  )

  const gosterDogru = sayiOku(dogruStr) ?? 0
  const gosterYanlis = sayiOku(yanlisStr) ?? 0
  const gosterBos = sayiOku(bosStr) ?? 0
  const toplamSoru = gosterDogru + gosterYanlis + gosterBos

  return (
    <div className="sayfa-yigin">
      <div className="sayfa-ust">
        <div>
          <Link to={donusYolu} className="geri-baglantisi">
            ← Geri dön
          </Link>
          <h1 className="sayfa-baslik">
            {duzenlemeModu ? 'Çalışmayı düzenle' : 'Çalışma ekle'}
          </h1>
        </div>
      </div>

      <form onSubmit={kaydet} className="optik-kagit bolum-kutu form-yigin" noValidate>
        <fieldset className="alan-grubu">
          <legend className="alan__etiket">Ders</legend>
          <div className="ders-izgara">
            {dersler.map(d => {
              const secili = d.id === dersId
              return (
                <button
                  key={d.id}
                  type="button"
                  className={secili ? 'ders-dugme ders-dugme--secili' : 'ders-dugme'}
                  aria-pressed={secili}
                  aria-label={d.ad}
                  title={d.ad}
                  onClick={() => dersSec(d.id)}
                >
                  <span
                    className={
                      secili
                        ? 'optik-kabarcik optik-kabarcik--kucuk optik-kabarcik--dolu'
                        : 'optik-kabarcik optik-kabarcik--kucuk optik-kabarcik--bos'
                    }
                    aria-hidden="true"
                  />
                  <span className="ders-dugme__ad">{kisaDersAdi(d)}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="alan">
          <label htmlFor="form-konu" className="alan__etiket">
            Konu
          </label>
          <select
            id="form-konu"
            className="girdi"
            value={konuId}
            onChange={e => setKonuId(Number(e.target.value))}
            disabled={kaydediyor}
          >
            <option value={0} disabled>
              Konu seç
            </option>
            {dersKonulari.map(k => (
              <option key={k.id} value={k.id}>
                {k.ad}
              </option>
            ))}
          </select>
        </div>

        <div className="alan">
          <label htmlFor="form-sure" className="alan__etiket">
            Süre (dakika)
          </label>
          <div className="hazir-sureler" role="group" aria-label="Hazır süre seçenekleri">
            {HAZIR_SURELER.map(dk => {
              const secili = sureStr === String(dk)
              return (
                <button
                  key={dk}
                  type="button"
                  className={secili ? 'sure-dugme sure-dugme--secili sayisal' : 'sure-dugme sayisal'}
                  aria-pressed={secili}
                  onClick={() => setSureStr(String(dk))}
                >
                  {dk} dk
                </button>
              )
            })}
          </div>
          <input
            id="form-sure"
            type="number"
            inputMode="numeric"
            min={1}
            max={720}
            className="girdi sayisal"
            value={sureStr}
            onChange={e => setSureStr(e.target.value)}
            placeholder="Dakika yaz"
            disabled={kaydediyor}
          />
        </div>

        <fieldset className="alan-grubu">
          <div className="alan-ust-satir">
            <legend className="alan__etiket">Soru sayıları</legend>
            <span className="ikincil-yazi sayisal">Toplam: {toplamSoru} soru</span>
          </div>
          <div className="uc-sutun">
            <div className="alan">
              <label htmlFor="form-dogru" className="alan__alt-etiket">
                Doğru
              </label>
              <input
                id="form-dogru"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                className="girdi sayisal"
                value={dogruStr}
                onChange={e => setDogruStr(e.target.value)}
                placeholder="0"
                disabled={kaydediyor}
              />
            </div>
            <div className="alan">
              <label htmlFor="form-yanlis" className="alan__alt-etiket">
                Yanlış
              </label>
              <input
                id="form-yanlis"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                className="girdi sayisal"
                value={yanlisStr}
                onChange={e => setYanlisStr(e.target.value)}
                placeholder="0"
                disabled={kaydediyor}
              />
            </div>
            <div className="alan">
              <label htmlFor="form-bos" className="alan__alt-etiket">
                Boş
              </label>
              <input
                id="form-bos"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                className="girdi sayisal"
                value={bosStr}
                onChange={e => setBosStr(e.target.value)}
                placeholder="0"
                disabled={kaydediyor}
              />
            </div>
          </div>
        </fieldset>

        <div className="alan">
          <label htmlFor="form-kaynak" className="alan__etiket">
            Kaynak (isteğe bağlı)
          </label>
          <div className="kaynak-satir">
            <select
              id="form-kaynak"
              className="girdi kaynak-satir__secim"
              value={kaynakId}
              onChange={e => setKaynakId(e.target.value)}
              disabled={kaydediyor}
            >
              <option value="">Kaynak seçilmedi</option>
              {uyumluKaynaklar.map(k => (
                <option key={k.id} value={k.id}>
                  {k.ad}
                </option>
              ))}
              {tumKaynaklarAcik && digerKaynaklar.length > 0 && (
                <optgroup label="Diğer ders kaynakların">
                  {digerKaynaklar.map(k => (
                    <option key={k.id} value={k.id}>
                      {k.ad}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <button
              type="button"
              className="dugme dugme--ikincil"
              onClick={() => {
                setYeniKaynakAcik(v => !v)
                setKaynakHatasi(null)
              }}
              aria-expanded={yeniKaynakAcik}
            >
              Yeni kaynak
            </button>
          </div>
          {digerKaynaklar.length > 0 && (
            <button
              type="button"
              className="baglanti-kucuk"
              style={{ alignSelf: 'flex-start', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={() => setTumKaynaklarAcik(v => !v)}
            >
              {tumKaynaklarAcik
                ? 'Yalnız bu dersin kaynaklarını göster'
                : `Diğer ders kaynaklarını da göster (+${digerKaynaklar.length})`}
            </button>
          )}

          {yeniKaynakAcik && (
            <div className="ic-panel" role="region" aria-label="Yeni kaynak ekle">
              <div className="alan">
                <label htmlFor="yeni-kaynak-ad" className="alan__alt-etiket">
                  Yeni kaynak adı
                </label>
                <input
                  id="yeni-kaynak-ad"
                  type="text"
                  className="girdi"
                  value={yeniKaynakAd}
                  onChange={e => setYeniKaynakAd(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      void yeniKaynakKaydet()
                    }
                  }}
                  maxLength={100}
                  placeholder="Örnek: Matematik Soru Bankası"
                  disabled={kaynakEkleniyor}
                />
              </div>
              <label className="onay-kutusu">
                <input
                  type="checkbox"
                  checked={yeniKaynakDerseOzel}
                  onChange={e => setYeniKaynakDerseOzel(e.target.checked)}
                  disabled={kaynakEkleniyor}
                />
                <span>Yalnız seçili ders için listele</span>
              </label>
              {kaynakHatasi && (
                <p className="metin-hata" role="alert">
                  {kaynakHatasi}
                </p>
              )}
              <div className="satir-dugmeler">
                <button
                  type="button"
                  className="dugme dugme--ana"
                  disabled={kaynakEkleniyor}
                  onClick={() => void yeniKaynakKaydet()}
                >
                  {kaynakEkleniyor ? 'Ekleniyor...' : 'Kaynağı ekle'}
                </button>
                <button
                  type="button"
                  className="dugme dugme--ikincil"
                  disabled={kaynakEkleniyor}
                  onClick={() => {
                    setYeniKaynakAcik(false)
                    setKaynakHatasi(null)
                  }}
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="iki-sutun">
          <div className="alan">
            <label htmlFor="form-not" className="alan__etiket">
              Not (isteğe bağlı)
            </label>
            <textarea
              id="form-not"
              className="girdi girdi--metin"
              rows={2}
              maxLength={500}
              value={aciklama}
              onChange={e => setAciklama(e.target.value)}
              placeholder="Kısa bir not yazabilirsin..."
              disabled={kaydediyor}
            />
          </div>

          <div className="alan">
            <label htmlFor="form-tarih" className="alan__etiket">
              Tarih
            </label>
            <input
              id="form-tarih"
              type="date"
              className="girdi sayisal"
              value={tarih}
              min={enEskiTarih}
              max={simdi}
              onChange={e => setTarih(e.target.value)}
              disabled={kaydediyor}
            />
            <p className="alan__yardim">En çok 7 gün geriye kayıt girebilirsin.</p>
          </div>
        </div>

        {formHatasi && <HataKutusu ileti={formHatasi} />}
        <div className="form-alt-dugmeler">
          <button
            type="submit"
            className="dugme dugme--ana dugme--buyuk dugme--tam"
            disabled={kaydediyor}
          >
            {kaydediyor
              ? 'Kaydediliyor...'
              : duzenlemeModu
                ? 'Değişiklikleri kaydet'
                : 'Çalışmayı kaydet'}
          </button>
        </div>
      </form>
    </div>
  )
}
