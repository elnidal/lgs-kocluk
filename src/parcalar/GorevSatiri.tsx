import type { Gorev } from '../veri/arayuz'
import { sureBicimle } from '../yardimcilar'
import { BaglantiliMetin } from './BaglantiliMetin'
import { OnayCubugu } from './Durumlar'
import { EkGoruntule } from './EkGoruntule'

export interface GorevSatiriProps {
  gorev: Gorev
  dersAdi?: string | null
  konuAdi?: string | null
  tarihEtiketi?: string | null
  isaretlenebilir?: boolean
  isaretleniyor?: boolean
  onIsaretle?: (gorev: Gorev, bitti: boolean) => void
  onKaydaDok?: (gorev: Gorev) => void
  duzenlenebilir?: boolean
  onDuzenle?: (gorev: Gorev) => void
  silOnayAcik?: boolean
  siliniyor?: boolean
  onSilBaslat?: () => void
  onSilOnayla?: () => void
  onSilVazgec?: () => void
  hata?: string | null
}

function OnayIsareti() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 7.2L5.5 10.2L11.5 3.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function GorevSatiri({
  gorev,
  dersAdi,
  konuAdi,
  tarihEtiketi,
  isaretlenebilir = false,
  isaretleniyor = false,
  onIsaretle,
  onKaydaDok,
  duzenlenebilir = false,
  onDuzenle,
  silOnayAcik = false,
  siliniyor = false,
  onSilBaslat,
  onSilOnayla,
  onSilVazgec,
  hata,
}: GorevSatiriProps) {
  const bitti = gorev.tamamlandi !== null
  const dersKonuMetni = dersAdi
    ? konuAdi
      ? `${dersAdi} · ${konuAdi}`
      : dersAdi
    : null
  const hedefVar = gorev.hedef_soru !== null || gorev.hedef_dk !== null

  return (
    <article className={bitti ? 'gorev-satiri gorev-satiri--bitti' : 'gorev-satiri'}>
      <div className="gorev-satiri__ana">
        {isaretlenebilir && onIsaretle ? (
          <button
            type="button"
            className="gorev-kabarcik-dugme"
            aria-pressed={bitti}
            aria-label={
              bitti
                ? `${gorev.baslik} — tamamlandı, geri almak için dokun`
                : `${gorev.baslik} — yaptım olarak işaretle`
            }
            disabled={isaretleniyor}
            onClick={() => onIsaretle(gorev, !bitti)}
          >
            <span
              className={
                bitti
                  ? 'gorev-kabarcik gorev-kabarcik--dolu'
                  : 'gorev-kabarcik'
              }
              aria-hidden="true"
            >
              {bitti && <OnayIsareti />}
            </span>
          </button>
        ) : (
          <span
            className={
              bitti
                ? 'gorev-kabarcik gorev-kabarcik--dolu gorev-kabarcik--salt'
                : 'gorev-kabarcik gorev-kabarcik--salt'
            }
            aria-hidden="true"
          >
            {bitti && <OnayIsareti />}
          </span>
        )}

        <div className="gorev-satiri__govde">
          <div className="gorev-satiri__ust">
            <h3 className="gorev-satiri__baslik">{gorev.baslik}</h3>
            <div className="gorev-satiri__rozetler">
              {tarihEtiketi && (
                <span className="rozet rozet--notr sayisal">{tarihEtiketi}</span>
              )}
              {!isaretlenebilir && (
                <span className={bitti ? 'rozet rozet--tamam' : 'rozet rozet--notr'}>
                  {bitti ? 'Tamamlandı' : 'Bekliyor'}
                </span>
              )}
            </div>
          </div>

          {(dersKonuMetni || hedefVar) && (
            <div className="gorev-satiri__meta">
              {dersKonuMetni && (
                <span className="gorev-satiri__ders-konu">{dersKonuMetni}</span>
              )}
              {gorev.hedef_soru !== null && (
                <span className="gorev-satiri__hedef sayisal">
                  {gorev.hedef_soru} soru
                </span>
              )}
              {gorev.hedef_dk !== null && (
                <span className="gorev-satiri__hedef sayisal">
                  {sureBicimle(gorev.hedef_dk)}
                </span>
              )}
            </div>
          )}

          {gorev.aciklama && (
            <BaglantiliMetin metin={gorev.aciklama} className="gorev-satiri__aciklama" />
          )}

          {gorev.ek_yol && <EkGoruntule yol={gorev.ek_yol} />}
        </div>
      </div>

      {onKaydaDok && gorev.ders_id !== null && (
        <div className="gorev-satiri__eylemler">
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={() => onKaydaDok(gorev)}
          >
            Kayda dök →
          </button>
        </div>
      )}

      {duzenlenebilir && (onDuzenle || onSilBaslat) && (
        <div className="gorev-satiri__eylemler">
          {onDuzenle && (
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              onClick={() => onDuzenle(gorev)}
            >
              Düzenle
            </button>
          )}
          {onSilBaslat && (
            <button
              type="button"
              className="dugme dugme--metin-tehlike dugme--kucuk"
              onClick={onSilBaslat}
            >
              Sil
            </button>
          )}
        </div>
      )}

      {hata && (
        <p className="metin-hata gorev-satiri__hata" role="alert">
          {hata}
        </p>
      )}

      {silOnayAcik && onSilOnayla && onSilVazgec && (
        <OnayCubugu
          soru="Bu görevi silmek istediğine emin misin?"
          onayMetni="Evet, sil"
          bekliyor={siliniyor}
          onayla={onSilOnayla}
          vazgec={onSilVazgec}
        />
      )}
    </article>
  )
}
