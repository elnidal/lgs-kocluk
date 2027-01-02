import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-semi-condensed/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-ext-600.css'
import '@fontsource/barlow-semi-condensed/latin-700.css'
import '@fontsource/barlow-semi-condensed/latin-ext-700.css'
import '../src/stil.css'
import './ornek.css'
import { HaftaHikayesi } from '../src/parcalar/HaftaHikayesi'
import type { HaftaOzeti } from '../src/parcalar/HaftaHikayesi'

const kur = (o: Omit<HaftaOzeti, 'ad' | 'aralik' | 'calisilanGun'>): HaftaOzeti =>
  ({ ad: 'Örnek Öğrenci', aralik: '28 Aralık – 3 Ocak', calisilanGun: o.gunler.map(g => g !== null), ...o })
const HAFTALAR: { baslik: string; alt: string; hafta: HaftaOzeti }[] = [
  {
    baslik: 'İyi geçen hafta', alt: '5 gün, 412 soru',
    hafta: kur({
      dk: 560, gunler: [70, 86, null, 104, 58, 94, null], gecenSoru: 352, gorev: { biten: 9, toplam: 11 },
      dersler: [{ ad: 'Matematik', soru: 168 }, { ad: 'Türkçe', soru: 104 }, { ad: 'Fen', soru: 72 }, { ad: 'İnkılap', soru: 44 }, { ad: 'İngilizce', soru: 24 }],
      kocNotu: { yazan: 'Örnek Öğretmen', metin: 'Üslü ifadelerde çok ilerledin, böyle devam.' },
    }),
  },
  {
    baslik: 'Sakin geçen hafta', alt: '3 gün, geçen haftadan az soru',
    hafta: kur({
      dk: 190, gunler: [null, 45, null, 60, null, null, 35], gecenSoru: 210, gorev: { biten: 3, toplam: 6 },
      dersler: [{ ad: 'Türkçe', soru: 80 }, { ad: 'Matematik', soru: 60 }], kocNotu: null,
    }),
  },
  {
    baslik: 'Az kayıt girilen hafta', alt: '1 gün; özet yerine kısa davet çıkar',
    hafta: kur({ dk: 30, gunler: [null, 20, null, null, null, null, null], gecenSoru: null, gorev: { biten: 0, toplam: 0 }, dersler: [], kocNotu: null }),
  },
]

function Ornek() {
  const [acik, setAcik] = useState<HaftaOzeti | null>(null)
  return (
    <main className="ornek">
      <h1>Haftan hazır!</h1>
      <p>Öğrenci pazar akşamı bunu görür ve dokunur. Veriler uydurma. İzlemek istediğin haftayı seç.</p>
      {HAFTALAR.map(x => (
        <button key={x.baslik} type="button" onClick={() => setAcik(x.hafta)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z" /></svg>
          <span><strong>{x.baslik}</strong>{x.alt}</span>
        </button>
      ))}
      {acik && <HaftaHikayesi hafta={acik} onKapat={() => setAcik(null)} />}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Ornek />)
