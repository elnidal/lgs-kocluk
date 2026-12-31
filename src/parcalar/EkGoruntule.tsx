import { useState } from 'react'
import { pdfMi } from '../ekDosya'
import { useOturum } from '../veri/baglam'
import { hataMetni } from '../yardimcilar'

export function EkGoruntule({ yol }: { yol: string }) {
  const { veri } = useOturum()
  const [url, setUrl] = useState<string | null>(null)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)

  const pdf = pdfMi(yol)

  async function ac() {
    if (url && !pdf) {
      setUrl(null)
      return
    }
    setYukleniyor(true)
    setHata(null)
    try {
      const link = await veri.ekBaglantisi(yol)
      if (pdf) {
        window.open(link, '_blank', 'noopener,noreferrer')
      } else {
        setUrl(link)
      }
    } catch (err) {
      setHata(hataMetni(err, 'Ek açılamadı.'))
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <div className="ek-goruntule">
      <div className="ek-goruntule__bar">
        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          disabled={yukleniyor}
          onClick={() => void ac()}
        >
          {yukleniyor
            ? 'Açılıyor...'
            : pdf
              ? '📎 PDF ekini aç'
              : url
                ? 'Fotoğrafı gizle'
                : '📷 Fotoğraf ekini gör'}
        </button>
        {url && !pdf && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="baglanti-kucuk">
            Tam ekran aç →
          </a>
        )}
      </div>

      {hata && (
        <p className="metin-hata" role="alert">
          {hata}
        </p>
      )}

      {url && !pdf && (
        <img src={url} alt="Ek fotoğraf" className="ek-goruntule__resim" loading="lazy" />
      )}
    </div>
  )
}
