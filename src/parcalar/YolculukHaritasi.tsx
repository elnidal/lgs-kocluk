import { LGS_TARIHI } from '../ayar'
import { gunEkle } from '../tarih'
import type { Deneme, Ders, Hedef, Kayit } from '../veri/arayuz'
import { gunFarki, netHesapla, netMetni } from '../yardimcilar'

const DONEM_BASLANGICI = '2026-09-01'
const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'] as const

function kisaTarih(tarih: string): string {
  const d = new Date(`${tarih}T00:00:00Z`)
  return `${d.getUTCDate()} ${AY_KISA[d.getUTCMonth()] ?? ''}`
}

interface Durak {
  anahtar: string
  etiket: string
  baslik: string
  alt: string
  durum: 'gecmis' | 'simdi' | 'siradaki' | 'hedef'
}

export function YolculukHaritasi({
  kayitlar,
  denemeler,
  dersler,
  hedef,
  simdi,
}: {
  kayitlar: readonly Kayit[]
  denemeler: readonly Deneme[]
  dersler: readonly Ders[]
  hedef: Hedef | null
  simdi: string
}) {
  const kalanGun = Math.max(0, gunFarki(simdi, LGS_TARIHI))
  const toplamGun = Math.max(1, gunFarki(DONEM_BASLANGICI, LGS_TARIHI))
  const gecenGun = Math.min(toplamGun, Math.max(0, gunFarki(DONEM_BASLANGICI, simdi)))
  const yolYuzde = Math.round((gecenGun / toplamGun) * 100)

  const son7Baslangic = gunEkle(simdi, -6)
  const son7Kayit = kayitlar.filter(k => k.tarih >= son7Baslangic)
  const son7Gun = new Set(son7Kayit.map(k => k.tarih)).size
  const son7Soru = son7Kayit.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)

  const sinavDersSayisi = dersler.filter(d => d.deneme_soru !== null).length
  const genelDenemeler = [...denemeler]
    .filter(d => d.sonuclar.length === sinavDersSayisi && sinavDersSayisi > 0)
    .sort((a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id)

  const duraklar: Durak[] = []

  // Geçmiş duraklar: en fazla son 2 genel deneme (yolun nereden geldiğini göstermek için)
  const gecmisDenemeler = genelDenemeler.slice(-2)
  for (const d of gecmisDenemeler) {
    const net = netHesapla(d.sonuclar)
    duraklar.push({
      anahtar: `deneme-${d.id}`,
      etiket: kisaTarih(d.tarih),
      baslik: `${netMetni(net)} net`,
      alt: d.ad,
      durum: 'gecmis',
    })
  }

  // Şu anki konum durağı
  duraklar.push({
    anahtar: 'simdi',
    etiket: 'Buradasın',
    baslik: `${son7Gun}/7 gün`,
    alt: `Bu hafta ${son7Soru} soru`,
    durum: 'simdi',
  })

  // Sıradaki yakın durak: son genel denemenin üstündeki ilk 5'in katı net hedefi
  const sonGenel = gecmisDenemeler[gecmisDenemeler.length - 1]
  if (sonGenel) {
    const sonNet = netHesapla(sonGenel.sonuclar)
    const hedefNet = Math.min(90, Math.floor(sonNet / 5) * 5 + 5)
    const fark = Math.max(0, hedefNet - sonNet)
    duraklar.push({
      anahtar: 'siradaki',
      etiket: 'Sıradaki durak',
      baslik: `${hedefNet} net`,
      alt: fark > 0 ? `+${netMetni(fark)} net kaldı` : 'Zirvedesin',
      durum: 'siradaki',
    })
  } else {
    duraklar.push({
      anahtar: 'siradaki',
      etiket: 'Sıradaki durak',
      baslik: 'İlk genel deneme',
      alt: '6 dersi birlikte gir',
      durum: 'siradaki',
    })
  }

  // Varış durağı: öğrencinin hedef lisesi veya LGS günü
  duraklar.push({
    anahtar: 'hedef',
    etiket: kisaTarih(LGS_TARIHI),
    baslik: hedef?.lise?.trim() ? hedef.lise.trim() : 'LGS Günü',
    alt: kalanGun > 0 ? `${kalanGun} gün kaldı` : 'Sınav günü',
    durum: 'hedef',
  })

  return (
    <section className="optik-kagit bolum-kutu yolculuk-karti" aria-label="LGS yolculuk haritası">
      <div className="yolculuk-ust">
        <div>
          <h2 className="bolum-baslik">LGS Yolculuk Haritası</h2>
          <p className="ikincil-yazi">
            Kendi yolundaki duraklar — başkasıyla kıyaslama yok, dününden ileriye.
          </p>
        </div>
        <div className="yolculuk-sayac sayisal">
          <span className="yolculuk-sayac__gun">{kalanGun} gün</span>
          <span className="ikincil-yazi">Yolun %{yolYuzde}&apos;si</span>
        </div>
      </div>

      <div className="yolculuk-iz" aria-hidden="true">
        <div className="yolculuk-iz__dolu" style={{ width: `${yolYuzde}%` }} />
      </div>

      <ol className="yolculuk-duraklar">
        {duraklar.map((d, i) => (
          <li key={d.anahtar} className={`yol-durak yol-durak--${d.durum}`}>
            <div className="yol-durak__isaret" aria-hidden="true">
              {d.durum === 'gecmis'
                ? '✓'
                : d.durum === 'simdi'
                  ? '●'
                  : d.durum === 'hedef'
                    ? '⚑'
                    : String(i + 1)}
            </div>
            <div className="yol-durak__govde">
              <span className="yol-durak__etiket">{d.etiket}</span>
              <strong className="yol-durak__baslik sayisal">{d.baslik}</strong>
              <span className="yol-durak__alt">{d.alt}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
