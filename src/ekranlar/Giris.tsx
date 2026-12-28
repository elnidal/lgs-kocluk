import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEMO } from '../ayar'
import { DemoSeridi } from '../parcalar/Cerceve'
import { useOturum } from '../veri/baglam'
import { anaYol, hataMetni } from '../yardimcilar'

export function Giris() {
  const { girisYap, oturumHatasi } = useOturum()
  const navigate = useNavigate()

  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifreGorunur, setSifreGorunur] = useState(false)
  const [bekliyor, setBekliyor] = useState(false)
  const [hata, setHata] = useState<string | null>(oturumHatasi)

  async function gonder(e: FormEvent) {
    e.preventDefault()
    if (bekliyor) return

    const temizAd = kullaniciAdi.trim()
    if (!temizAd || !sifre) {
      setHata('Kullanıcı adını ve şifreni yaz.')
      return
    }

    setBekliyor(true)
    setHata(null)
    try {
      const p = await girisYap(temizAd, sifre)
      navigate(anaYol(p.rol), { replace: true })
    } catch (err) {
      setHata(hataMetni(err, 'Giriş yapılamadı. Tekrar dene.'))
    } finally {
      setBekliyor(false)
    }
  }

  return (
    <div className="sayfa-koku">
      <DemoSeridi />
      <main className="giris-alani">
        <section className="optik-kagit giris-kutu" aria-labelledby="giris-baslik">
          <div className="giris-ust">
            <div className="giris-kabarciklar" aria-hidden="true">
              <span className="optik-kabarcik optik-kabarcik--bos">L</span>
              <span className="optik-kabarcik optik-kabarcik--dolu">G</span>
              <span className="optik-kabarcik optik-kabarcik--bos">S</span>
            </div>
            <h1 id="giris-baslik" className="sayfa-baslik">
              LGS Koçluk Takip
            </h1>
            <p className="ikincil-yazi">Günlük çalışma kaydına devam etmek için giriş yap.</p>
          </div>

          {hata && (
            <div className="uyari-kutu uyari-kutu--kirmizi" role="alert">
              <p className="uyari-kutu__metin">{hata}</p>
            </div>
          )}

          <form onSubmit={gonder} className="form-yigin" noValidate>
            <div className="alan">
              <label htmlFor="giris-kullanici" className="alan__etiket">
                Kullanıcı adı
              </label>
              <input
                id="giris-kullanici"
                type="text"
                className="girdi"
                value={kullaniciAdi}
                onChange={e => setKullaniciAdi(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                disabled={bekliyor}
              />
            </div>

            <div className="alan">
              <label htmlFor="giris-sifre" className="alan__etiket">
                Şifre
              </label>
              <div className="sifre-alani">
                <input
                  id="giris-sifre"
                  type={sifreGorunur ? 'text' : 'password'}
                  className="girdi sifre-alani__girdi"
                  value={sifre}
                  onChange={e => setSifre(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={bekliyor}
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
            </div>

            <button
              type="submit"
              className="dugme dugme--ana dugme--tam"
              disabled={bekliyor}
            >
              {bekliyor ? 'Giriş yapılıyor...' : 'Giriş yap'}
            </button>
          </form>

          <p className="giris-yardim">Şifreni unuttuysan koçuna söyle.</p>

          {DEMO && (
            <div className="demo-ipucu">
              <p className="demo-ipucu__baslik">Deneme giriş bilgileri</p>
              <p className="demo-ipucu__satir">
                Kullanıcı: <code>ogrenci1</code>, <code>ogretmen1</code> veya{' '}
                <code>yonetici</code> · Şifre: <code>deneme123</code>
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
