import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DEMO } from '../ayar'
import { useOturum } from '../veri/baglam'
import { anaYol, rolAdi } from '../yardimcilar'

interface MenuOgesi {
  yol: string
  etiket: string
  aktifMi: (pathname: string, search: string) => boolean
}

export function DemoSeridi() {
  if (!DEMO) return null
  return (
    <div className="demo-seridi" role="note">
      Deneme sürümü: veriler uydurma · <a href="/giris?gercek">Gerçek siteye geç</a>
    </div>
  )
}

function TemaDugmesi() {
  const [koyu, setKoyu] = useState(() => document.documentElement.dataset.tema === 'koyu')

  useEffect(() => {
    if (koyu) {
      document.documentElement.dataset.tema = 'koyu'
      localStorage.setItem('lgs_tema', 'koyu')
    } else {
      delete document.documentElement.dataset.tema
      localStorage.setItem('lgs_tema', 'acik')
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', koyu ? '#080E17' : '#15803D')
  }, [koyu])

  return (
    <button
      type="button"
      className="tema-dugme"
      onClick={() => setKoyu(v => !v)}
      aria-label={koyu ? 'Açık optik temaya geç' : 'Koyu Gopuk temasına geç'}
      title={koyu ? 'Açık Optik tema' : 'Koyu Gopuk tema'}
    >
      <span aria-hidden="true">{koyu ? '☀' : '☾'}</span>
    </button>
  )
}

export function Cerceve({ children }: { children: ReactNode }) {
  const { profil, cikisYap } = useOturum()
  const { pathname, search } = useLocation()
  const [cikisBekliyor, setCikisBekliyor] = useState(false)

  if (!profil) {
    return (
      <div className="sayfa-koku">
        <DemoSeridi />
        <main className="ana-icerik">{children}</main>
      </div>
    )
  }

  const ogeler: MenuOgesi[] =
    profil.rol === 'ogrenci'
      ? [
          {
            yol: '/bugun',
            etiket: 'Bugün',
            aktifMi: p => p === '/bugun' || p === '/ekle' || p.startsWith('/duzenle/'),
          },
          {
            yol: '/program',
            etiket: 'Program',
            aktifMi: p => p === '/program',
          },
          {
            yol: '/denemeler',
            etiket: 'Denemeler',
            aktifMi: p => p === '/denemeler',
          },
          {
            yol: '/kitaplar',
            etiket: 'Kitaplar',
            aktifMi: p => p === '/kitaplar',
          },
          {
            yol: '/gelisim',
            etiket: 'Gelişim',
            aktifMi: p => p === '/gelisim' || p === '/ozet' || p === '/hedefim',
          },
        ]
      : profil.rol === 'yonetici'
        ? [
            {
              yol: '/ogrenciler',
              etiket: 'Öğrenciler',
              aktifMi: p => p === '/ogrenciler' || p.startsWith('/ogrenci/'),
            },
            {
              yol: '/hesaplar',
              etiket: 'Hesaplar',
              aktifMi: p => p === '/hesaplar',
            },
            {
              yol: '/hesabim',
              etiket: 'Hesabım',
              aktifMi: p => p === '/hesabim',
            },
          ]
        : [
            {
              yol: '/ogrenciler',
              etiket: 'Öğrencilerim',
              aktifMi: (p, s) =>
                (p === '/ogrenciler' && new URLSearchParams(s).get('gorunum') !== 'tumu') ||
                p.startsWith('/ogrenci/'),
            },
            {
              yol: '/ogrenciler?gorunum=tumu',
              etiket: 'Tüm öğrenciler',
              aktifMi: (p, s) =>
                p === '/ogrenciler' && new URLSearchParams(s).get('gorunum') === 'tumu',
            },
            {
              yol: '/hesabim',
              etiket: 'Hesabım',
              aktifMi: p => p === '/hesabim',
            },
          ]

  return (
    <div className="sayfa-koku sayfa-koku--menulu">
      <a href="#ana-icerik" className="atla-baglantisi">
        İçeriğe atla
      </a>
      <DemoSeridi />
      <header className="ust-cubuk">
        <div className="ust-cubuk__ic">
          <Link to={anaYol(profil.rol)} className="marka">
            <span className="marka__kabarcik" aria-hidden="true" />
            <span className="marka__metin">LGS Koçluk</span>
          </Link>

          <nav className="ust-menu" aria-label="Ana menü">
            {ogeler.map(oge => {
              const aktif = oge.aktifMi(pathname, search)
              return (
                <Link
                  key={oge.yol}
                  to={oge.yol}
                  className={aktif ? 'ust-menu__oge ust-menu__oge--aktif' : 'ust-menu__oge'}
                  aria-current={aktif ? 'page' : undefined}
                >
                  {oge.etiket}
                </Link>
              )
            })}
          </nav>

          <div className="ust-sag-grup">
            <Link
              to="/nasil-kullanilir"
              className="tema-dugme"
              aria-label="Nasıl kullanılır?"
              title="Nasıl kullanılır?"
            >
              <span aria-hidden="true">?</span>
            </Link>
            <TemaDugmesi />
            <button
              type="button"
              className="tema-dugme"
              disabled={cikisBekliyor}
              aria-label="Çıkış yap"
              title="Çıkış yap"
              onClick={async () => {
                if (cikisBekliyor) return
                setCikisBekliyor(true)
                try {
                  await cikisYap()
                } finally {
                  setCikisBekliyor(false)
                }
              }}
            >
              <span aria-hidden="true">↪</span>
            </button>
            {profil.rol === 'ogrenci' ? (
              <Link
                to="/hesabim"
                className={
                  pathname === '/hesabim'
                    ? 'ust-kullanici ust-kullanici--baglanti ust-kullanici--aktif'
                    : 'ust-kullanici ust-kullanici--baglanti'
                }
                aria-label="Hesabım"
                aria-current={pathname === '/hesabim' ? 'page' : undefined}
              >
                <span className="ust-kullanici__ad">{profil.ad_soyad}</span>
                <span className="ust-kullanici__rol">{rolAdi(profil.rol)}</span>
              </Link>
            ) : (
              <div className="ust-kullanici">
                <span className="ust-kullanici__ad">{profil.ad_soyad}</span>
                <span className="ust-kullanici__rol">{rolAdi(profil.rol)}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="ana-icerik" className="ana-icerik">
        {children}
      </main>

      <nav className="alt-menu" aria-label="Alt menü">
        {ogeler.map(oge => {
          const aktif = oge.aktifMi(pathname, search)
          return (
            <Link
              key={oge.yol}
              to={oge.yol}
              className={aktif ? 'alt-menu__oge alt-menu__oge--aktif' : 'alt-menu__oge'}
              aria-current={aktif ? 'page' : undefined}
            >
              <span
                className={aktif ? 'alt-menu__nokta alt-menu__nokta--aktif' : 'alt-menu__nokta'}
                aria-hidden="true"
              />
              <span>{oge.etiket}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
