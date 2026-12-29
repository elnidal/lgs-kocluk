import { useEffect } from 'react'
import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CalismaFormu } from './ekranlar/CalismaFormu'
import { Gelisimim } from './ekranlar/Gelisimim'
import { Giris } from './ekranlar/Giris'
import { HaftalikOzet } from './ekranlar/HaftalikOzet'
import { Hedefim } from './ekranlar/Hedefim'
import { Hesabim } from './ekranlar/Hesabim'
import { NasilKullanilir } from './ekranlar/NasilKullanilir'
import { OgrenciBugun } from './ekranlar/OgrenciBugun'
import { OgrenciDenemeler } from './ekranlar/OgrenciDenemeler'
import { OgrenciDetay } from './ekranlar/OgrenciDetay'
import { OgrenciGecmis } from './ekranlar/OgrenciGecmis'
import { OgrenciKitaplar } from './ekranlar/OgrenciKitaplar'
import { OgrenciProgram } from './ekranlar/OgrenciProgram'
import { OgretmenOgrenciler } from './ekranlar/OgretmenOgrenciler'
import { YoneticiHesaplar } from './ekranlar/YoneticiHesaplar'
import { Cerceve, DemoSeridi } from './parcalar/Cerceve'
import { Yukleniyor } from './parcalar/Durumlar'
import type { Rol } from './veri/arayuz'
import { OturumSaglayici, useOturum } from './veri/baglam'
import { anaYol } from './yardimcilar'

function RolKapisi({
  roller,
  children,
}: {
  roller: readonly Rol[]
  children: ReactElement
}) {
  const { profil } = useOturum()
  if (!profil) return <Navigate to="/giris" replace />
  if (!roller.includes(profil.rol)) {
    return <Navigate to={anaYol(profil.rol)} replace />
  }
  return children
}

function UygulamaYollari() {
  const { profil, yukleniyor } = useOturum()

  if (yukleniyor) {
    return (
      <div className="sayfa-koku">
        <DemoSeridi />
        <main className="giris-alani">
          <Yukleniyor metin="Oturum kontrol ediliyor..." />
        </main>
      </div>
    )
  }

  if (!profil) {
    return (
      <Routes>
        <Route path="/giris" element={<Giris />} />
        <Route path="*" element={<Navigate to="/giris" replace />} />
      </Routes>
    )
  }

  const varsayilan = anaYol(profil.rol)

  return (
    <Cerceve>
      <Routes>
        <Route
          path="/bugun"
          element={
            <RolKapisi roller={['ogrenci']}>
              <OgrenciBugun />
            </RolKapisi>
          }
        />
        <Route
          path="/program"
          element={
            <RolKapisi roller={['ogrenci']}>
              <OgrenciProgram />
            </RolKapisi>
          }
        />
        <Route
          path="/denemeler"
          element={
            <RolKapisi roller={['ogrenci']}>
              <OgrenciDenemeler />
            </RolKapisi>
          }
        />
        <Route
          path="/kitaplar"
          element={
            <RolKapisi roller={['ogrenci']}>
              <OgrenciKitaplar />
            </RolKapisi>
          }
        />
        <Route
          path="/hedefim"
          element={
            <RolKapisi roller={['ogrenci']}>
              <Hedefim />
            </RolKapisi>
          }
        />
        <Route
          path="/ekle"
          element={
            <RolKapisi roller={['ogrenci']}>
              <CalismaFormu />
            </RolKapisi>
          }
        />
        <Route
          path="/duzenle/:id"
          element={
            <RolKapisi roller={['ogrenci']}>
              <CalismaFormu />
            </RolKapisi>
          }
        />
        <Route
          path="/gecmis"
          element={
            <RolKapisi roller={['ogrenci']}>
              <OgrenciGecmis />
            </RolKapisi>
          }
        />
        <Route
          path="/gelisim"
          element={
            <RolKapisi roller={['ogrenci']}>
              <Gelisimim />
            </RolKapisi>
          }
        />
        <Route
          path="/ozet"
          element={
            <RolKapisi roller={['ogrenci']}>
              <HaftalikOzet />
            </RolKapisi>
          }
        />
        <Route
          path="/ogrenciler"
          element={
            <RolKapisi roller={['ogretmen', 'yonetici']}>
              <OgretmenOgrenciler />
            </RolKapisi>
          }
        />
        <Route
          path="/ogrenci/:id"
          element={
            <RolKapisi roller={['ogretmen', 'yonetici']}>
              <OgrenciDetay />
            </RolKapisi>
          }
        />
        <Route
          path="/ogrenci/:id/ozet"
          element={
            <RolKapisi roller={['ogretmen', 'yonetici']}>
              <HaftalikOzet />
            </RolKapisi>
          }
        />
        <Route
          path="/hesaplar"
          element={
            <RolKapisi roller={['yonetici']}>
              <YoneticiHesaplar />
            </RolKapisi>
          }
        />
        <Route
          path="/hesabim"
          element={
            <RolKapisi roller={['ogrenci', 'ogretmen', 'yonetici']}>
              <Hesabim />
            </RolKapisi>
          }
        />
        <Route path="*" element={<Navigate to={varsayilan} replace />} />
      </Routes>
    </Cerceve>
  )
}

function SayfaBasinaKaydir() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export function App() {
  return (
    <BrowserRouter>
      <SayfaBasinaKaydir />
      <OturumSaglayici>
        <Routes>
          <Route path="/nasil-kullanilir" element={<NasilKullanilir />} />
          <Route path="*" element={<UygulamaYollari />} />
        </Routes>
      </OturumSaglayici>
    </BrowserRouter>
  )
}
