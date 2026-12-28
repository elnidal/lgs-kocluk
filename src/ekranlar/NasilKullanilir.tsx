import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { DemoSeridi } from '../parcalar/Cerceve'
import { BOLUMLER } from '../videoBolumleri'

function dakika(sn: number): string {
  return `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`
}

/** Giriş yapmadan da açılır; içinde yalnız uydurma veri görünür. */
export function NasilKullanilir() {
  const video = useRef<HTMLVideoElement>(null)

  function git(sn: number) {
    const v = video.current
    if (!v) return
    v.currentTime = sn
    void v.play().catch(() => {})
    v.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="sayfa-koku">
      <DemoSeridi />
      <main className="ana-icerik">
        <div className="sayfa-yigin">
          <div>
            <Link to="/" className="geri-baglantisi">
              ← Siteye dön
            </Link>
            <h1 className="sayfa-baslik">Nasıl kullanılır?</h1>
            <p className="ikincil-yazi">Önce öğrenci, sonra öğretmen tarafı. Görünen öğrenciler uydurmadır.</p>
          </div>

          <video
            ref={video}
            className="tanitim-video"
            controls
            playsInline
            preload="metadata"
            poster="/video/nasil-kullanilir.jpg"
          >
            <source src="/video/nasil-kullanilir.mp4" type="video/mp4" />
            <track kind="captions" srcLang="tr" label="Türkçe" src="/video/nasil-kullanilir.vtt" />
            Tarayıcın videoyu açamadı. <a href="/video/nasil-kullanilir.mp4">Videoyu indir</a>
          </video>

          {(['ogrenci', 'ogretmen'] as const).map(kim => (
            <section key={kim} className="bolum" aria-labelledby={`video-${kim}`}>
              <h2 id={`video-${kim}`} className="bolum-baslik">
                {kim === 'ogrenci' ? 'Öğrenci' : 'Öğretmen'}
              </h2>
              <div className="video-bolumleri">
                {BOLUMLER.filter(b => b.kim === kim).map(b => (
                  <button key={b.sn} type="button" className="dugme dugme--ikincil" onClick={() => git(b.sn)}>
                    <span>{b.ad}</span>
                    <span className="sayisal">{dakika(b.sn)}</span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
