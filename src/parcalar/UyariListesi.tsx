import type { Uyari } from '../analiz'

interface UyariListesiProps {
  baslik?: string
  liste: readonly Uyari[]
  hata?: boolean
  bilgiYok?: string | null
  sinifAdi?: string
}

export function UyariListesi({
  baslik = 'Uyarılar',
  liste,
  hata = false,
  bilgiYok = null,
  sinifAdi,
}: UyariListesiProps) {
  const kokSinif = sinifAdi
    ? `optik-kagit bolum-kutu ${sinifAdi}`
    : 'optik-kagit bolum-kutu'

  return (
    <section className={kokSinif} aria-labelledby="uyarilar-baslik">
      <div className="optik-bolum-ust">
        <h2 id="uyarilar-baslik" className="bolum-baslik">
          {baslik}
        </h2>
        {!hata && !bilgiYok && liste.length > 0 && (
          <span className="ikincil-yazi sayisal">{liste.length} uyarı</span>
        )}
      </div>

      {hata ? (
        <p className="ikincil-yazi">Uyarılar yüklenemedi.</p>
      ) : bilgiYok ? (
        <p className="ikincil-yazi">{bilgiYok}</p>
      ) : liste.length === 0 ? (
        <p className="ikincil-yazi">Şu an uyarı yok.</p>
      ) : (
        <ul className="uyari-listesi">
          {liste.map((u, idx) => (
            <li key={`${u.tur}-${idx}`} className="uyari-satiri">
              <div className="uyari-satiri__ust">
                <span
                  className={
                    u.seviye === 'kirmizi'
                      ? 'rozet rozet--kirmizi'
                      : 'rozet rozet--sari'
                  }
                >
                  {u.seviye === 'kirmizi' ? 'Acil' : 'Dikkat'}
                </span>
                <span className="uyari-satiri__baslik">{u.baslik}</span>
              </div>
              <p className="uyari-satiri__neden">{u.neden}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
