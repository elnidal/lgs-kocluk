/** Cevap kâğıdındaki ad kodlama alanı gibi: solda kutuya yazılan harf, sağda aynı harfin kabarcığı. */
const SATIRLAR = [
  { harf: 'L', dizi: 'HIİJKLMN' },
  { harf: 'G', dizi: 'EFGĞHIİJ' },
  { harf: 'S', dizi: 'ÖPRSŞTUÜ' },
] as const

export function OptikKodlama() {
  return (
    <div className="kodlama" aria-hidden="true">
      {SATIRLAR.map(({ harf, dizi }) => (
        <div key={harf} className="kodlama__satir">
          <span className="kodlama__kutu">{harf}</span>
          {[...dizi].map(h => (
            <span key={h} className={h === harf ? 'kodlama__kabarcik kodlama__kabarcik--dolu' : 'kodlama__kabarcik'}>
              {h}
              {h === harf && (
                <svg viewBox="0 0 24 24" className="kodlama__kursun">
                  <path
                    pathLength={1}
                    d="M4 8 9 3.4 3.4 13 14.6 2.6 3 17.4 18 3.8 5 20 20.6 6.6 8 21.4 21.4 10.4 12 21.8 21 15.4 16.4 20.6"
                  />
                </svg>
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
