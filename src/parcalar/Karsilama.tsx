import { useEffect, useRef, useState } from 'react'
import { gununKarsilamasi } from '../sozler'

const anahtar = (ogrenciId: string) => `lgs_karsilama_${ogrenciId}`

function bugunGordu(ogrenciId: string, tarih: string): boolean {
  try {
    return localStorage.getItem(anahtar(ogrenciId)) === tarih
  } catch {
    return false
  }
}

/** Öğrenciyi günün ilk açılışında karşılayan pencere. */
export function Karsilama({
  ogrenciId,
  adSoyad,
  tarih,
  yeniMesaj,
}: {
  ogrenciId: string
  adSoyad: string
  tarih: string
  yeniMesaj: number
}) {
  const [acik, setAcik] = useState(() => !bugunGordu(ogrenciId, tarih))
  const pencere = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const p = pencere.current
    if (!acik || !p) return
    if (!p.open) p.showModal()
    try {
      localStorage.setItem(anahtar(ogrenciId), tarih)
    } catch {
      // Depolama kapalıysa pencere bir sonraki açılışta yine gelir.
    }
  }, [acik, ogrenciId, tarih])

  if (!acik) return null
  const ad = adSoyad.trim().split(/\s+/)[0] ?? ''

  return (
    <dialog
      ref={pencere}
      className="karsilama"
      aria-labelledby="karsilama-baslik"
      aria-describedby="karsilama-soz"
      onClose={() => setAcik(false)}
      onClick={e => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="karsilama__ic">
        <h2 id="karsilama-baslik" className="karsilama__baslik">
          Hoş geldin {ad}!
        </h2>
        <div className="karsilama__kodlama" aria-hidden="true">
          {[...ad.toLocaleUpperCase('tr')].slice(0, 12).map((harf, i) => (
            <span key={i} className="karsilama__kabarcik" style={{ animationDelay: `${150 + i * 70}ms` }}>
              {harf}
            </span>
          ))}
        </div>
        <p id="karsilama-soz" className="karsilama__soz">
          {gununKarsilamasi(tarih)}
        </p>
        {yeniMesaj > 0 && (
          <p className="karsilama__mesaj sayisal">Koçundan {yeniMesaj} yeni mesajın var.</p>
        )}
        <button type="button" className="dugme dugme--ana karsilama__dugme" onClick={() => pencere.current?.close()}>
          Hadi başlayalım
        </button>
      </div>
    </dialog>
  )
}
