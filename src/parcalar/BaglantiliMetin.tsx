import type { ReactNode } from 'react'
import { metniAyir } from '../baglanti'

/** Mesaj ya da görev notu: içindeki video ve site adreslerini dokunulacak düğme olarak altında gösterir. */
export function BaglantiliMetin({ metin, className, once }: { metin: string; className: string; once?: ReactNode }) {
  const { yazi, baglantilar } = metniAyir(metin)
  return (
    <>
      {(yazi || once) && (
        <p className={className}>
          {once}
          {yazi}
        </p>
      )}
      {baglantilar.map(b => (
        <a key={b.url} href={b.url} target="_blank" rel="noopener noreferrer" className="baglanti-karti">
          <span className="baglanti-karti__isaret" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              {b.video ? (
                <path d="M8 5.2v13.6L19 12z" />
              ) : (
                <path d="M14 4h6v6h-2V7.4l-8.3 8.3-1.4-1.4L16.6 6H14zM5 6h6v2H7v9h9v-4h2v6H5z" />
              )}
            </svg>
          </span>
          <span className="baglanti-karti__yazi">
            <strong>{b.video ? 'Videoyu izle' : 'Bağlantıyı aç'}</strong>
            <span className="ikincil-yazi">{b.site}</span>
          </span>
        </a>
      ))}
    </>
  )
}
