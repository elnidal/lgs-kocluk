import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnaEkranaEkle } from '../parcalar/AnaEkranaEkle'
import { HataKutusu } from '../parcalar/Durumlar'
import { useOturum } from '../veri/baglam'
import { hataMetni, rolAdi } from '../yardimcilar'

export function Hesabim() {
  const { veri, profil, cikisYap } = useOturum()
  const navigate = useNavigate()

  const [kocAdi, setKocAdi] = useState<string | null>(null)
  const [bilgiYukleniyor, setBilgiYukleniyor] = useState(false)
  const [bilgiHatasi, setBilgiHatasi] = useState<string | null>(null)

  const [yeniSifre, setYeniSifre] = useState('')
  const [tekrarSifre, setTekrarSifre] = useState('')
  const [sifreGorunur, setSifreGorunur] = useState(false)
  const [kaydediyor, setKaydediyor] = useState(false)
  const [sifreHatasi, setSifreHatasi] = useState<string | null>(null)
  const [sifreBasarili, setSifreBasarili] = useState(false)
  const [cikisBekliyor, setCikisBekliyor] = useState(false)

  const kocYukle = useCallback(async () => {
    if (!profil || profil.rol !== 'ogrenci' || !profil.koc_id) return
    setBilgiYukleniyor(true)
    setBilgiHatasi(null)
    try {
      const ad = await veri.kocAdim()
      setKocAdi(ad)
    } catch (err) {
      setBilgiHatasi(hataMetni(err, 'Koç bilgisi alınamadı.'))
    } finally {
      setBilgiYukleniyor(false)
    }
  }, [veri, profil])

  useEffect(() => {
    void kocYukle()
  }, [kocYukle])

  async function sifreGonder(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor) return
    setSifreHatasi(null)
    setSifreBasarili(false)

    if (yeniSifre.length < 8) {
      setSifreHatasi('Yeni şifre en az 8 karakter olmalı.')
      return
    }
    if (yeniSifre !== tekrarSifre) {
      setSifreHatasi('İki şifre aynı değil.')
      return
    }

    setKaydediyor(true)
    try {
      await veri.sifreDegistir(yeniSifre)
      setYeniSifre('')
      setTekrarSifre('')
      setSifreBasarili(true)
    } catch (err) {
      setSifreHatasi(hataMetni(err, 'Şifre değiştirilemedi.'))
    } finally {
      setKaydediyor(false)
    }
  }

  async function cikis() {
    if (cikisBekliyor) return
    setCikisBekliyor(true)
    try {
      await cikisYap()
      navigate('/giris', { replace: true })
    } finally {
      setCikisBekliyor(false)
    }
  }

  if (!profil) return null

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <h1 className="sayfa-baslik">Hesabım</h1>
      </section>

      <section className="optik-kagit bolum-kutu" aria-label="Hesap bilgileri">
        <dl className="bilgi-listesi">
          <div className="bilgi-listesi__satir">
            <dt>Ad soyad</dt>
            <dd>{profil.ad_soyad}</dd>
          </div>
          <div className="bilgi-listesi__satir">
            <dt>Kullanıcı adı</dt>
            <dd>@{profil.kullanici_adi}</dd>
          </div>
          <div className="bilgi-listesi__satir">
            <dt>Rol</dt>
            <dd>{rolAdi(profil.rol)}</dd>
          </div>
          {profil.rol === 'ogrenci' && (
            <div className="bilgi-listesi__satir">
              <dt>Koçun</dt>
              <dd>
                {bilgiYukleniyor ? (
                  <span className="ikincil-yazi">Yükleniyor...</span>
                ) : bilgiHatasi ? (
                  <button
                    type="button"
                    className="dugme dugme--ikincil dugme--kucuk"
                    onClick={() => void kocYukle()}
                  >
                    Tekrar dene
                  </button>
                ) : (
                  kocAdi ?? 'Henüz atanmadı'
                )}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <section className="optik-kagit bolum-kutu" aria-labelledby="sifre-degistir-baslik">
        <h2 id="sifre-degistir-baslik" className="bolum-baslik">
          Şifre değiştir
        </h2>

        {sifreHatasi && <HataKutusu ileti={sifreHatasi} />}
        {sifreBasarili && (
          <div className="bilgi-kutusu" role="status">
            Şifren değiştirildi.
          </div>
        )}

        <form onSubmit={sifreGonder} className="form-yigin" noValidate>
          <div className="iki-sutun">
            <div className="alan">
              <label htmlFor="yeni-sifre-1" className="alan__etiket">
                Yeni şifre
              </label>
              <div className="sifre-alani">
                <input
                  id="yeni-sifre-1"
                  type={sifreGorunur ? 'text' : 'password'}
                  className="girdi sifre-alani__girdi"
                  value={yeniSifre}
                  onChange={e => setYeniSifre(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  disabled={kaydediyor}
                  required
                />
                <button
                  type="button"
                  className="dugme dugme--ikincil sifre-alani__dugme"
                  onClick={() => setSifreGorunur(v => !v)}
                  aria-pressed={sifreGorunur}
                >
                  {sifreGorunur ? 'Gizle' : 'Göster'}
                </button>
              </div>
              <p className="alan__yardim">En az 8 karakter olmalı.</p>
            </div>

            <div className="alan">
              <label htmlFor="yeni-sifre-2" className="alan__etiket">
                Yeni şifre (tekrar)
              </label>
              <input
                id="yeni-sifre-2"
                type={sifreGorunur ? 'text' : 'password'}
                className="girdi"
                value={tekrarSifre}
                onChange={e => setTekrarSifre(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                disabled={kaydediyor}
                required
              />
            </div>
          </div>

          <button type="submit" className="dugme dugme--ana" disabled={kaydediyor}>
            {kaydediyor ? 'Kaydediliyor...' : 'Şifreyi değiştir'}
          </button>
        </form>
      </section>

      <section className="optik-kagit bolum-kutu form-yigin" aria-labelledby="yardim-baslik">
        <h2 id="yardim-baslik" className="bolum-baslik">
          Yardım ve kısayollar
        </h2>
        {profil.rol === 'ogrenci' && (
          <Link to="/hedefim" className="dugme dugme--ikincil dugme--tam">
            Hedefim ve LGS geri sayımı →
          </Link>
        )}
        <Link to="/nasil-kullanilir" className="dugme dugme--ikincil dugme--tam">
          Nasıl kullanılır? Videoyu izle →
        </Link>
        <AnaEkranaEkle />
      </section>

      <section className="optik-kagit bolum-kutu">
        <button
          type="button"
          className="dugme dugme--ikincil dugme--tam"
          disabled={cikisBekliyor}
          onClick={() => void cikis()}
        >
          {cikisBekliyor ? 'Çıkış yapılıyor...' : 'Çıkış yap'}
        </button>
      </section>
    </div>
  )
}
