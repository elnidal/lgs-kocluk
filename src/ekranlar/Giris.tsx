import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEMO, DEMO_HESAPLARI, DEMO_SIFRESI } from '../ayar'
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
  const [demoOner, setDemoOner] = useState(false)

  async function gonder(e: FormEvent) {
    e.preventDefault()
    await gir(kullaniciAdi, sifre)
  }

  async function gir(ad: string, sifre: string) {
    if (bekliyor) return

    const temizAd = ad.trim()
    if (!temizAd || !sifre) {
      setHata('Kullanıcı adını ve şifreni yaz.')
      return
    }

    setBekliyor(true)
    setHata(null)
    setDemoOner(false)
    try {
      const p = await girisYap(temizAd, sifre)
      navigate(anaYol(p.rol), { replace: true })
    } catch (err) {
      setHata(hataMetni(err, 'Giriş yapılamadı. Tekrar dene.'))
      setDemoOner(!DEMO && DEMO_HESAPLARI.some(h => h.ad === temizAd.toLowerCase()))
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
              {demoOner && (
                <p className="uyari-kutu__metin">
                  Bu bir deneme hesabı, burada çalışmaz. <a href="/giris?demo">Deneme sürümünü aç</a>
                </p>
              )}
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
              <p className="demo-ipucu__baslik">Şifre yazmadan dene</p>
              <div className="demo-ipucu__dugmeler">
                {DEMO_HESAPLARI.map(h => (
                  <button
                    key={h.ad}
                    type="button"
                    className="dugme dugme--ikincil"
                    disabled={bekliyor}
                    onClick={() => void gir(h.ad, DEMO_SIFRESI)}
                  >
                    {h.etiket}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
