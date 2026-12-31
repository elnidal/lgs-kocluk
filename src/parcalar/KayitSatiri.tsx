import { Link } from 'react-router-dom'
import type { Kayit } from '../veri/arayuz'
import { okulSinaviMi, sureBicimle } from '../yardimcilar'
import { OnayCubugu } from './Durumlar'

interface KayitSatiriProps {
  kayit: Kayit
  dersAdi: string
  konuAdi: string
  kaynakAdi: string | null
  saltOkunur?: boolean
  kilitli?: boolean
  donusYolu?: string
  silOnayAcik?: boolean
  siliniyor?: boolean
  silBaslat?: () => void
  silOnayla?: () => void
  silVazgec?: () => void
}

export function KayitSatiri({
  kayit,
  dersAdi,
  konuAdi,
  kaynakAdi,
  saltOkunur = false,
  kilitli = false,
  donusYolu = '/bugun',
  silOnayAcik = false,
  siliniyor = false,
  silBaslat,
  silOnayla,
  silVazgec,
}: KayitSatiriProps) {
  const toplamSoru = kayit.dogru + kayit.yanlis + kayit.bos

  return (
    <article className="kayit-satiri">
      <div className="kayit-satiri__ust">
        <div className="kayit-satiri__baslik-grup">
          <span className="ders-etiketi">{dersAdi}</span>
          <h3 className="kayit-satiri__konu">{okulSinaviMi(kayit) ? 'Okul sınavı' : konuAdi}</h3>
        </div>
        <div className="kayit-satiri__sayilar sayisal">
          <span className="kayit-satiri__sure">{sureBicimle(kayit.sure_dk)}</span>
          <span className="kayit-satiri__soru">{toplamSoru} soru</span>
        </div>
      </div>

      <div className="kayit-satiri__alt">
        <div className="kayit-satiri__detay">
          <span className="sayisal">
            {kayit.dogru} D · {kayit.yanlis} Y · {kayit.bos} B
          </span>
          {kaynakAdi && <span className="kayit-satiri__kaynak">{kaynakAdi}</span>}
        </div>

        {!saltOkunur && (
          <div className="kayit-satiri__eylemler">
            {kilitli ? (
              <span className="rozet rozet--notr" title="7 günden eski kayıtlar değiştirilemez">
                Kilitli
              </span>
            ) : (
              <>
                <Link
                  to={`/duzenle/${kayit.id}`}
                  state={{ donus: donusYolu }}
                  className="dugme dugme--ikincil dugme--kucuk"
                >
                  Düzenle
                </Link>
                {silBaslat && (
                  <button
                    type="button"
                    className="dugme dugme--metin-tehlike dugme--kucuk"
                    onClick={silBaslat}
                  >
                    Sil
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {kayit.aciklama && <p className="kayit-satiri__not">{kayit.aciklama}</p>}

      {silOnayAcik && silOnayla && silVazgec && (
        <OnayCubugu
          soru="Bu çalışma kaydını silmek istediğine emin misin?"
          onayMetni="Evet, sil"
          bekliyor={siliniyor}
          onayla={silOnayla}
          vazgec={silVazgec}
        />
      )}
    </article>
  )
}
