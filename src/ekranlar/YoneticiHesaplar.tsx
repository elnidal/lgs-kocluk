import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { BosDurum, HataKutusu, OnayCubugu, Yukleniyor } from '../parcalar/Durumlar'
import type { Profil, Rol } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, rolAdi, sifreUret } from '../yardimcilar'

const KULLANICI_ADI_DESENI = /^[a-z0-9._]{3,30}$/

interface TekSeferlikSifre {
  adSoyad: string
  kullaniciAdi: string
  sifre: string
  sebep: 'yeni' | 'sifirla'
}

export function YoneticiHesaplar() {
  const { veri, profil: ben } = useOturum()

  const [profiller, setProfiller] = useState<Profil[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  const [rolFiltre, setRolFiltre] = useState<'hepsi' | Rol>('hepsi')
  const [arama, setArama] = useState('')

  const [yeniAcik, setYeniAcik] = useState(false)
  const [yeniAd, setYeniAd] = useState('')
  const [yeniKullanici, setYeniKullanici] = useState('')
  const [yeniRol, setYeniRol] = useState<Rol>('ogrenci')
  const [yeniKocId, setYeniKocId] = useState('')
  const [yeniSifre, setYeniSifre] = useState('')
  const [yeniKaydediyor, setYeniKaydediyor] = useState(false)
  const [yeniHata, setYeniHata] = useState<string | null>(null)

  const [gosterilenSifre, setGosterilenSifre] = useState<TekSeferlikSifre | null>(null)
  const [kopyalandi, setKopyalandi] = useState(false)

  const [sifirlaId, setSifirlaId] = useState<string | null>(null)
  const [sifirlaDeger, setSifirlaDeger] = useState('')
  const [sifirlaBekliyor, setSifirlaBekliyor] = useState(false)
  const [sifirlaHata, setSifirlaHata] = useState<string | null>(null)

  const [durumOnayId, setDurumOnayId] = useState<string | null>(null)
  const [durumBekliyor, setDurumBekliyor] = useState(false)
  const [kocGuncellenenId, setKocGuncellenenId] = useState<string | null>(null)

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)
    try {
      const liste = await veri.profiller()
      setProfiller(liste)
    } catch (err) {
      setHata(hataMetni(err, 'Hesaplar yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri])

  useEffect(() => {
    void yukle()
  }, [yukle])

  async function kopyala(metin: string) {
    try {
      await navigator.clipboard.writeText(metin)
      setKopyalandi(true)
    } catch {
      const alan = document.createElement('textarea')
      alan.value = metin
      alan.setAttribute('readonly', '')
      alan.style.position = 'fixed'
      alan.style.opacity = '0'
      document.body.appendChild(alan)
      alan.select()
      document.execCommand('copy')
      document.body.removeChild(alan)
      setKopyalandi(true)
    }
  }

  async function hesapOlustur(e: FormEvent) {
    e.preventDefault()
    if (yeniKaydediyor) return
    setYeniHata(null)

    const adSoyad = yeniAd.trim()
    const kullaniciAdi = yeniKullanici.trim().replace(/İ/g, 'i').toLowerCase()

    if (adSoyad.length < 2 || adSoyad.length > 80) {
      setYeniHata('Ad soyad 2 ile 80 karakter arasında olmalı.')
      return
    }
    if (!KULLANICI_ADI_DESENI.test(kullaniciAdi)) {
      setYeniHata(
        'Kullanıcı adı 3-30 karakter olmalı; küçük harf, rakam, nokta ve alt çizgi kullan.',
      )
      return
    }
    if (yeniSifre.length < 8) {
      setYeniHata('Şifre en az 8 karakter olmalı.')
      return
    }

    setYeniKaydediyor(true)
    try {
      await veri.hesapOlustur({
        ad_soyad: adSoyad,
        kullanici_adi: kullaniciAdi,
        rol: yeniRol,
        koc_id: yeniRol === 'ogrenci' && yeniKocId ? yeniKocId : null,
        sifre: yeniSifre,
      })
      setGosterilenSifre({
        adSoyad,
        kullaniciAdi,
        sifre: yeniSifre,
        sebep: 'yeni',
      })
      setKopyalandi(false)
      setYeniAd('')
      setYeniKullanici('')
      setYeniRol('ogrenci')
      setYeniKocId('')
      setYeniSifre('')
      setYeniAcik(false)
      const guncelListe = await veri.profiller()
      setProfiller(guncelListe)
    } catch (err) {
      setYeniHata(hataMetni(err, 'Hesap oluşturulamadı.'))
    } finally {
      setYeniKaydediyor(false)
    }
  }

  async function kocAta(ogrenciId: string, yeniKoc: string) {
    setKocGuncellenenId(ogrenciId)
    setIslemHatasi(null)
    try {
      await veri.profilGuncelle(ogrenciId, { koc_id: yeniKoc || null })
      setProfiller(onceki =>
        onceki.map(p => (p.id === ogrenciId ? { ...p, koc_id: yeniKoc || null } : p)),
      )
    } catch (err) {
      setIslemHatasi(hataMetni(err, 'Koç ataması kaydedilemedi.'))
    } finally {
      setKocGuncellenenId(null)
    }
  }

  async function sifreSifirlaKaydet(hedef: Profil) {
    if (sifirlaBekliyor) return
    if (sifirlaDeger.length < 8) {
      setSifirlaHata('Şifre en az 8 karakter olmalı.')
      return
    }
    setSifirlaBekliyor(true)
    setSifirlaHata(null)
    try {
      await veri.sifreSifirla(hedef.id, sifirlaDeger)
      setGosterilenSifre({
        adSoyad: hedef.ad_soyad,
        kullaniciAdi: hedef.kullanici_adi,
        sifre: sifirlaDeger,
        sebep: 'sifirla',
      })
      setKopyalandi(false)
      setSifirlaId(null)
      setSifirlaDeger('')
    } catch (err) {
      setSifirlaHata(hataMetni(err, 'Şifre sıfırlanamadı.'))
    } finally {
      setSifirlaBekliyor(false)
    }
  }

  async function durumDegistir(hedef: Profil) {
    setDurumBekliyor(true)
    setIslemHatasi(null)
    try {
      const yeniDurum = !hedef.aktif
      await veri.profilGuncelle(hedef.id, { aktif: yeniDurum })
      setProfiller(onceki =>
        onceki.map(p => (p.id === hedef.id ? { ...p, aktif: yeniDurum } : p)),
      )
      setDurumOnayId(null)
    } catch (err) {
      setIslemHatasi(hataMetni(err, 'Hesap durumu değiştirilemedi.'))
    } finally {
      setDurumBekliyor(false)
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Hesaplar yükleniyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  const koclar = profiller
    .filter(p => (p.rol === 'ogretmen' || p.rol === 'yonetici') && p.aktif)
    .sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))

  const aramaKucuk = arama.trim().toLocaleLowerCase('tr')
  const suzulen = profiller.filter(p => {
    if (rolFiltre !== 'hepsi' && p.rol !== rolFiltre) return false
    if (
      aramaKucuk &&
      !p.ad_soyad.toLocaleLowerCase('tr').includes(aramaKucuk) &&
      !p.kullanici_adi.toLocaleLowerCase('tr').includes(aramaKucuk)
    ) {
      return false
    }
    return true
  })

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Hesaplar</h1>
          <p className="ikincil-yazi sayisal">{profiller.length} hesap</p>
        </div>
        <button
          type="button"
          className="dugme dugme--ana"
          aria-expanded={yeniAcik}
          onClick={() => {
            setYeniAcik(v => !v)
            setYeniHata(null)
            if (!yeniSifre) setYeniSifre(sifreUret(10))
          }}
        >
          {yeniAcik ? 'Formu kapat' : '+ Yeni hesap'}
        </button>
      </section>

      {gosterilenSifre && (
        <section className="tek-seferlik-sifre" role="status" aria-live="polite">
          <div className="tek-seferlik-sifre__ust">
            <div>
              <h2 className="bolum-baslik">
                {gosterilenSifre.sebep === 'yeni'
                  ? 'Yeni hesap oluşturuldu'
                  : 'Şifre sıfırlandı'}
              </h2>
              <p className="ikincil-yazi">
                {gosterilenSifre.adSoyad} (@{gosterilenSifre.kullaniciAdi})
              </p>
            </div>
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              onClick={() => {
                setGosterilenSifre(null)
                setKopyalandi(false)
              }}
            >
              Kapat
            </button>
          </div>
          <p className="tek-seferlik-sifre__uyari">
            Bu şifre yalnız bir kez gösterilir. Kopyalayıp ilgili kişiye ilettikten sonra kapat.
          </p>
          <div className="tek-seferlik-sifre__kutu">
            <code className="tek-seferlik-sifre__kod sayisal">{gosterilenSifre.sifre}</code>
            <button
              type="button"
              className="dugme dugme--ana"
              onClick={() => void kopyala(gosterilenSifre.sifre)}
            >
              {kopyalandi ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
        </section>
      )}

      {yeniAcik && (
        <form onSubmit={hesapOlustur} className="optik-kagit bolum-kutu form-yigin" noValidate>
          <h2 className="bolum-baslik">Yeni hesap aç</h2>
          {yeniHata && <HataKutusu ileti={yeniHata} />}

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="yeni-ad" className="alan__etiket">
                Ad soyad
              </label>
              <input
                id="yeni-ad"
                type="text"
                className="girdi"
                value={yeniAd}
                onChange={e => setYeniAd(e.target.value)}
                maxLength={80}
                disabled={yeniKaydediyor}
                required
              />
            </div>

            <div className="alan">
              <label htmlFor="yeni-kullanici" className="alan__etiket">
                Kullanıcı adı
              </label>
              <input
                id="yeni-kullanici"
                type="text"
                className="girdi"
                value={yeniKullanici}
                onChange={e => setYeniKullanici(e.target.value)}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={30}
                placeholder="ornek.ogrenci"
                disabled={yeniKaydediyor}
                required
              />
            </div>
          </div>

          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="yeni-rol" className="alan__etiket">
                Rol
              </label>
              <select
                id="yeni-rol"
                className="girdi"
                value={yeniRol}
                onChange={e => setYeniRol(e.target.value as Rol)}
                disabled={yeniKaydediyor}
              >
                <option value="ogrenci">Öğrenci</option>
                <option value="ogretmen">Öğretmen</option>
                <option value="yonetici">Yönetici</option>
              </select>
            </div>

            {yeniRol === 'ogrenci' && (
              <div className="alan">
                <label htmlFor="yeni-koc" className="alan__etiket">
                  Koç
                </label>
                <select
                  id="yeni-koc"
                  className="girdi"
                  value={yeniKocId}
                  onChange={e => setYeniKocId(e.target.value)}
                  disabled={yeniKaydediyor}
                >
                  <option value="">Koç seçilmedi</option>
                  {koclar.map(k => (
                    <option key={k.id} value={k.id}>
                      {k.ad_soyad}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="alan">
            <label htmlFor="yeni-sifre" className="alan__etiket">
              Geçici şifre
            </label>
            <div className="sifre-alani">
              <input
                id="yeni-sifre"
                type="text"
                className="girdi sifre-alani__girdi sayisal"
                value={yeniSifre}
                onChange={e => setYeniSifre(e.target.value)}
                minLength={8}
                disabled={yeniKaydediyor}
                required
              />
              <button
                type="button"
                className="dugme dugme--ikincil"
                disabled={yeniKaydediyor}
                onClick={() => setYeniSifre(sifreUret(10))}
              >
                Şifre üret
              </button>
            </div>
            <p className="alan__yardim">En az 8 karakter. Şifre üret düğmesi 10 karakter oluşturur.</p>
          </div>

          <div className="satir-dugmeler">
            <button type="submit" className="dugme dugme--ana" disabled={yeniKaydediyor}>
              {yeniKaydediyor ? 'Oluşturuluyor...' : 'Hesabı oluştur'}
            </button>
            <button
              type="button"
              className="dugme dugme--ikincil"
              disabled={yeniKaydediyor}
              onClick={() => setYeniAcik(false)}
            >
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {islemHatasi && <HataKutusu ileti={islemHatasi} />}

      <div className="filtre-satiri">
        <div className="alan filtre-satiri__alan">
          <label htmlFor="hesap-ara" className="alan__etiket">
            Hesap ara
          </label>
          <input
            id="hesap-ara"
            type="search"
            className="girdi"
            value={arama}
            onChange={e => setArama(e.target.value)}
            placeholder="Ad veya kullanıcı adı..."
          />
        </div>
        <div className="alan filtre-satiri__alan">
          <label htmlFor="hesap-rol-filtre" className="alan__etiket">
            Rol
          </label>
          <select
            id="hesap-rol-filtre"
            className="girdi"
            value={rolFiltre}
            onChange={e => setRolFiltre(e.target.value as 'hepsi' | Rol)}
          >
            <option value="hepsi">Tüm roller</option>
            <option value="ogrenci">Öğrenciler</option>
            <option value="ogretmen">Öğretmenler</option>
            <option value="yonetici">Yöneticiler</option>
          </select>
        </div>
      </div>

      {suzulen.length === 0 ? (
        <BosDurum
          baslik="Eşleşen hesap yok."
          eylem={
            <button
              type="button"
              className="dugme dugme--ikincil"
              onClick={() => {
                setArama('')
                setRolFiltre('hepsi')
              }}
            >
              Süzmeyi temizle
            </button>
          }
        />
      ) : (
        <div className="hesap-listesi">
          {suzulen.map(p => {
            const kendiHesabim = p.id === ben?.id
            const sifirlaAcik = sifirlaId === p.id
            const durumOnayAcik = durumOnayId === p.id

            return (
              <article
                key={p.id}
                className={p.aktif ? 'hesap-karti' : 'hesap-karti hesap-karti--kapali'}
              >
                <div className="hesap-karti__ust">
                  <div>
                    <div className="hesap-karti__baslik">
                      <h2 className="hesap-karti__ad">{p.ad_soyad}</h2>
                      <span className="rozet rozet--notr">{rolAdi(p.rol)}</span>
                      {!p.aktif && <span className="rozet rozet--kirmizi">Kapalı</span>}
                    </div>
                    <p className="ikincil-yazi">@{p.kullanici_adi}</p>
                  </div>

                  <div className="hesap-karti__eylemler">
                    <button
                      type="button"
                      className="dugme dugme--ikincil dugme--kucuk"
                      onClick={() => {
                        if (sifirlaAcik) {
                          setSifirlaId(null)
                        } else {
                          setSifirlaId(p.id)
                          setSifirlaDeger(sifreUret(10))
                          setSifirlaHata(null)
                          setDurumOnayId(null)
                        }
                      }}
                    >
                      Şifre sıfırla
                    </button>
                    {!kendiHesabim && (
                      <button
                        type="button"
                        className={
                          p.aktif
                            ? 'dugme dugme--metin-tehlike dugme--kucuk'
                            : 'dugme dugme--ikincil dugme--kucuk'
                        }
                        onClick={() => {
                          setDurumOnayId(durumOnayAcik ? null : p.id)
                          setSifirlaId(null)
                        }}
                      >
                        {p.aktif ? 'Kapat' : 'Aç'}
                      </button>
                    )}
                  </div>
                </div>

                {p.rol === 'ogrenci' && (
                  <div className="hesap-karti__koc">
                    <label htmlFor={`koc-${p.id}`} className="alan__alt-etiket">
                      Koç
                    </label>
                    <select
                      id={`koc-${p.id}`}
                      className="girdi"
                      value={p.koc_id ?? ''}
                      disabled={kocGuncellenenId === p.id}
                      onChange={e => void kocAta(p.id, e.target.value)}
                    >
                      <option value="">Koç atanmamış</option>
                      {koclar.map(k => (
                        <option key={k.id} value={k.id}>
                          {k.ad_soyad}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {sifirlaAcik && (
                  <div className="ic-panel" role="region" aria-label={`${p.ad_soyad} şifre sıfırlama`}>
                    <div className="alan">
                      <label htmlFor={`sifirla-${p.id}`} className="alan__alt-etiket">
                        Yeni şifre
                      </label>
                      <div className="sifre-alani">
                        <input
                          id={`sifirla-${p.id}`}
                          type="text"
                          className="girdi sifre-alani__girdi sayisal"
                          value={sifirlaDeger}
                          onChange={e => setSifirlaDeger(e.target.value)}
                          disabled={sifirlaBekliyor}
                        />
                        <button
                          type="button"
                          className="dugme dugme--ikincil"
                          disabled={sifirlaBekliyor}
                          onClick={() => setSifirlaDeger(sifreUret(10))}
                        >
                          Şifre üret
                        </button>
                      </div>
                    </div>
                    {sifirlaHata && (
                      <p className="metin-hata" role="alert">
                        {sifirlaHata}
                      </p>
                    )}
                    <div className="satir-dugmeler">
                      <button
                        type="button"
                        className="dugme dugme--ana"
                        disabled={sifirlaBekliyor}
                        onClick={() => void sifreSifirlaKaydet(p)}
                      >
                        {sifirlaBekliyor ? 'Kaydediliyor...' : 'Şifreyi güncelle'}
                      </button>
                      <button
                        type="button"
                        className="dugme dugme--ikincil"
                        disabled={sifirlaBekliyor}
                        onClick={() => setSifirlaId(null)}
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                )}

                {durumOnayAcik && (
                  <OnayCubugu
                    soru={
                      p.aktif
                        ? `${p.ad_soyad} hesabını kapatmak istediğine emin misin? Kapalı hesap giriş yapamaz.`
                        : `${p.ad_soyad} hesabını tekrar açmak istediğine emin misin?`
                    }
                    onayMetni={p.aktif ? 'Evet, kapat' : 'Evet, aç'}
                    bekliyor={durumBekliyor}
                    onayla={() => void durumDegistir(p)}
                    vazgec={() => setDurumOnayId(null)}
                  />
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
