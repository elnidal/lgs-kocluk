import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { DEMO } from '../ayar'
import { demoKaynagi } from './demo'
import { supabaseKaynagi } from './supabase'
import type { Profil, VeriKaynagi } from './arayuz'
import { hataMetni } from '../yardimcilar'

const kaynak: VeriKaynagi = DEMO ? demoKaynagi() : supabaseKaynagi()

interface OturumBaglamiDegeri {
  veri: VeriKaynagi
  profil: Profil | null
  yukleniyor: boolean
  oturumHatasi: string | null
  girisYap: (kullaniciAdi: string, sifre: string) => Promise<Profil>
  cikisYap: () => Promise<void>
  oturumuYenile: () => Promise<void>
  profiliYereldeGuncelle: (parca: Partial<Profil>) => void
}

const OturumBaglami = createContext<OturumBaglamiDegeri | null>(null)

export function OturumSaglayici({ children }: { children: ReactNode }) {
  const [profil, setProfil] = useState<Profil | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [oturumHatasi, setOturumHatasi] = useState<string | null>(null)

  const oturumuYenile = useCallback(async () => {
    setYukleniyor(true)
    setOturumHatasi(null)
    try {
      const p = await kaynak.oturum()
      setProfil(p)
    } catch (err) {
      setProfil(null)
      setOturumHatasi(hataMetni(err, 'Oturum bilgisi alınamadı.'))
    } finally {
      setYukleniyor(false)
    }
  }, [])

  useEffect(() => {
    void oturumuYenile()
  }, [oturumuYenile])

  const girisYap = useCallback(async (kullaniciAdi: string, sifre: string) => {
    const p = await kaynak.giris(kullaniciAdi, sifre)
    setProfil(p)
    setOturumHatasi(null)
    return p
  }, [])

  const cikisYap = useCallback(async () => {
    await kaynak.cikis()
    setProfil(null)
  }, [])

  const profiliYereldeGuncelle = useCallback((parca: Partial<Profil>) => {
    setProfil(onceki => (onceki ? { ...onceki, ...parca } : null))
  }, [])

  return (
    <OturumBaglami.Provider
      value={{
        veri: kaynak,
        profil,
        yukleniyor,
        oturumHatasi,
        girisYap,
        cikisYap,
        oturumuYenile,
        profiliYereldeGuncelle,
      }}
    >
      {children}
    </OturumBaglami.Provider>
  )
}

export function useOturum(): OturumBaglamiDegeri {
  const d = useContext(OturumBaglami)
  if (!d) throw new Error('useOturum, OturumSaglayici içinde kullanılmalıdır.')
  return d
}
