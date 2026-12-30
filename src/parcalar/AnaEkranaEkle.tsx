import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function kuruluMu(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as { standalone?: boolean }).standalone)
  )
}

export function AnaEkranaEkle({ kompakt = false }: { kompakt?: boolean }) {
  const [gizli, setGizli] = useState(kuruluMu)
  const [acik, setAcik] = useState(false)
  const [kurulumOlayi, setKurulumOlayi] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const yakala = (e: Event) => {
      e.preventDefault()
      setKurulumOlayi(e as BeforeInstallPromptEvent)
    }
    const kuruldu = () => {
      setGizli(true)
      setKurulumOlayi(null)
    }
    window.addEventListener('beforeinstallprompt', yakala)
    window.addEventListener('appinstalled', kuruldu)
    return () => {
      window.removeEventListener('beforeinstallprompt', yakala)
      window.removeEventListener('appinstalled', kuruldu)
    }
  }, [])

  if (gizli) return null

  const iosMu = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent)

  async function tikla() {
    if (kurulumOlayi) {
      await kurulumOlayi.prompt()
      const sonuc = await kurulumOlayi.userChoice
      if (sonuc.outcome === 'accepted') setGizli(true)
      setKurulumOlayi(null)
      return
    }
    setAcik(v => !v)
  }

  return (
    <div className={kompakt ? 'ana-ekran-kutu ana-ekran-kutu--kompakt' : 'ana-ekran-kutu'}>
      <button
        type="button"
        className={kompakt ? 'dugme dugme--ikincil dugme--kucuk' : 'dugme dugme--ikincil dugme--tam'}
        aria-expanded={acik}
        onClick={() => void tikla()}
      >
        <img src="/simge.svg" alt="" className="ana-ekran-simge" width={20} height={20} />
        <span>Uygulama gibi kullan</span>
      </button>

      {acik && (
        <div className="ana-ekran-rehber" role="region" aria-label="Ana ekrana ekleme adımları">
          <div className="ana-ekran-rehber__ust">
            <img src="/simge.svg" alt="LGS Koçluk simgesi" width={40} height={40} className="ana-ekran-rehber__ikon" />
            <div>
              <strong>Ana ekrana ekle</strong>
              <p className="ikincil-yazi">Telefonunda tam ekran uygulama gibi açılır.</p>
            </div>
          </div>

          <ol className="ana-ekran-adimlar">
            {iosMu ? (
              <>
                <li>Safari&apos;de alttaki <strong>Paylaş (↑)</strong> simgesine dokun.</li>
                <li>Listeden <strong>Ana Ekrana Ekle</strong> seçeneğine bas.</li>
                <li>Sağ üstten <strong>Ekle</strong>&apos;ye dokun — hazır!</li>
              </>
            ) : (
              <>
                <li><strong>iPhone (Safari):</strong> Alttaki <strong>Paylaş (↑)</strong> → <strong>Ana Ekrana Ekle</strong> → <strong>Ekle</strong>.</li>
                <li><strong>Android (Chrome):</strong> Sağ üstteki <strong>⋮</strong> menüsü → <strong>Ana ekrana ekle</strong> veya <strong>Uygulamayı yükle</strong>.</li>
              </>
            )}
          </ol>
        </div>
      )}
    </div>
  )
}
