import type { ReactNode } from 'react'

export function Yukleniyor({ metin = 'Yükleniyor...' }: { metin?: string }) {
  return (
    <div className="durum-kutu" role="status" aria-live="polite">
      <div className="optik-yukleyici" aria-hidden="true">
        <span className="optik-yukleyici__nokta" />
        <span className="optik-yukleyici__nokta" />
        <span className="optik-yukleyici__nokta" />
      </div>
      <p className="ikincil-yazi">{metin}</p>
    </div>
  )
}

export function HataKutusu({
  ileti,
  tekrarDene,
}: {
  ileti: string
  tekrarDene?: () => void
}) {
  return (
    <div className="uyari-kutu uyari-kutu--kirmizi" role="alert">
      <p className="uyari-kutu__metin">{ileti}</p>
      {tekrarDene && (
        <button type="button" className="dugme dugme--ikincil" onClick={tekrarDene}>
          Tekrar dene
        </button>
      )}
    </div>
  )
}

export function BosDurum({
  baslik,
  aciklama,
  eylem,
}: {
  baslik: string
  aciklama?: string
  eylem?: ReactNode
}) {
  return (
    <div className="durum-kutu">
      <p className="durum-kutu__baslik">{baslik}</p>
      {aciklama && <p className="ikincil-yazi">{aciklama}</p>}
      {eylem && <div className="durum-kutu__eylem">{eylem}</div>}
    </div>
  )
}

export function OnayCubugu({
  soru,
  onayMetni,
  bekliyor,
  onayla,
  vazgec,
}: {
  soru: string
  onayMetni: string
  bekliyor?: boolean
  onayla: () => void
  vazgec: () => void
}) {
  return (
    <div className="onay-cubugu" role="alertdialog" aria-label={soru}>
      <p className="onay-cubugu__soru">{soru}</p>
      <div className="onay-cubugu__dugmeler">
        <button
          type="button"
          className="dugme dugme--tehlike"
          disabled={bekliyor}
          onClick={onayla}
        >
          {bekliyor ? 'İşleniyor...' : onayMetni}
        </button>
        <button
          type="button"
          className="dugme dugme--ikincil"
          disabled={bekliyor}
          onClick={vazgec}
        >
          Vazgeç
        </button>
      </div>
    </div>
  )
}
