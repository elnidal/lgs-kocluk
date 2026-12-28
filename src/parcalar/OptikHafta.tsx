import { sonYediGun } from '../yardimcilar'

interface OptikHaftaProps {
  /** Kayıt girilen günler ('YYYY-AA-GG'). */
  gunler: readonly string[]
  /** Kompakt boyut (öğretmen listesinde kullanılır). */
  kompakt?: boolean
  referansTarih?: string
}

export function OptikHafta({ gunler, kompakt = false, referansTarih }: OptikHaftaProps) {
  const doluSet = new Set(gunler)
  const yediGun = sonYediGun(referansTarih)

  return (
    <div
      className={kompakt ? 'optik-hafta optik-hafta--kompakt' : 'optik-hafta'}
      role="group"
      aria-label="Son 7 gün çalışma kabarcıkları"
    >
      {yediGun.map(g => {
        const dolu = doluSet.has(g.tarih)
        const siniflar = [
          'optik-kabarcik',
          dolu ? 'optik-kabarcik--dolu' : 'optik-kabarcik--bos',
          g.bugunMu ? 'optik-kabarcik--bugun' : '',
        ]
          .filter(Boolean)
          .join(' ')

        const durumEtiketi = dolu ? 'çalışıldı' : 'kayıt yok'
        const tamEtiket = g.bugunMu
          ? `${g.tamAd} (Bugün): ${durumEtiketi}`
          : `${g.tamAd}: ${durumEtiketi}`

        return (
          <span
            key={g.tarih}
            className={siniflar}
            title={tamEtiket}
            aria-label={tamEtiket}
          >
            <span aria-hidden="true">{g.harf}</span>
          </span>
        )
      })}
    </div>
  )
}
