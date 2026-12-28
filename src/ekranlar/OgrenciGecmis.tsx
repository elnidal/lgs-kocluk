import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { KayitSatiri } from '../parcalar/KayitSatiri'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Kayit, Kaynak, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, sureBicimle, tarihBasligi } from '../yardimcilar'

export function OgrenciGecmis() {
  const { veri, profil } = useOturum()

  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)
  const [silOnayId, setSilOnayId] = useState<number | null>(null)
  const [siliniyorId, setSiliniyorId] = useState<number | null>(null)
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  const simdi = bugun()
  const baslangic = gunEkle(simdi, -29)
  const kilitSiniri = gunEkle(simdi, -7)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setHata(null)
    try {
      const [d, k, ky, ka] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.kaynaklar(profil.id),
        veri.kayitlar(profil.id, baslangic),
      ])
      setDersler(d)
      setKonular(k)
      setKaynaklar(ky)
      setKayitlar(ka)
    } catch (err) {
      setHata(hataMetni(err, 'Geçmiş kayıtların yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil, baslangic])

  useEffect(() => {
    void yukle()
  }, [yukle])

  async function kayitSil(id: number) {
    setSiliniyorId(id)
    setIslemHatasi(null)
    try {
      await veri.kayitSil(id)
      setKayitlar(onceki => onceki.filter(x => x.id !== id))
      setSilOnayId(null)
    } catch (err) {
      setIslemHatasi(hataMetni(err, 'Kayıt silinemedi.'))
    } finally {
      setSiliniyorId(null)
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Son 30 gün yükleniyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  const dersMap = new Map(dersler.map(d => [d.id, d.ad]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const kaynakMap = new Map(kaynaklar.map(k => [k.id, k.ad]))

  const toplamSoru = kayitlar.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)
  const toplamDk = kayitlar.reduce((t, k) => t + k.sure_dk, 0)
  const gruplar = new Map<string, Kayit[]>()
  for (const k of kayitlar) {
    const liste = gruplar.get(k.tarih)
    if (liste) liste.push(k)
    else gruplar.set(k.tarih, [k])
  }
  const tarihListesi = Array.from(gruplar.keys())

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Geçmiş</h1>
          <p className="ikincil-yazi">
            Son 30 gün · 7 günden eski kayıtlar kilitlidir.
          </p>
        </div>
        <Link to="/ekle" state={{ donus: '/gecmis' }} className="dugme dugme--ana">
          + Çalışma ekle
        </Link>
      </section>

      <section className="optik-kagit bolum-kutu" aria-label="Son 30 gün toplamları">
        <div className="ozet-serit ozet-serit--uc">
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{toplamSoru}</span>
            <span className="ozet-kutu__etiket">Soru</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{sureBicimle(toplamDk)}</span>
            <span className="ozet-kutu__etiket">Süre</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{tarihListesi.length}</span>
            <span className="ozet-kutu__etiket">Gün</span>
          </div>
        </div>
      </section>

      {islemHatasi && <HataKutusu ileti={islemHatasi} />}

      {tarihListesi.length === 0 ? (
        <BosDurum
          baslik="Son 30 günde kayıt yok."
          aciklama="İlk çalışmanı eklediğinde burada güne göre listelenecek."
          eylem={
            <Link to="/ekle" state={{ donus: '/gecmis' }} className="dugme dugme--ana">
              Çalışma ekle
            </Link>
          }
        />
      ) : (
        <div className="gun-gruplari">
          {tarihListesi.map(gun => {
            const gunKayitlari = gruplar.get(gun) ?? []
            const gunSoru = gunKayitlari.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)
            const gunDk = gunKayitlari.reduce((t, k) => t + k.sure_dk, 0)
            const kilitli = gun < kilitSiniri

            return (
              <section key={gun} className="gun-grubu" aria-label={tarihBasligi(gun, simdi)}>
                <div className="gun-grubu__baslik">
                  <h2 className="gun-grubu__tarih">{tarihBasligi(gun, simdi)}</h2>
                  <span className="ikincil-yazi sayisal">
                    {gunSoru} soru · {sureBicimle(gunDk)}
                  </span>
                </div>
                <div className="kayit-listesi">
                  {gunKayitlari.map(k => (
                    <KayitSatiri
                      key={k.id}
                      kayit={k}
                      dersAdi={dersMap.get(k.ders_id) ?? 'Ders'}
                      konuAdi={konuMap.get(k.konu_id) ?? 'Konu'}
                      kaynakAdi={k.kaynak_id ? (kaynakMap.get(k.kaynak_id) ?? null) : null}
                      kilitli={kilitli}
                      donusYolu="/gecmis"
                      silOnayAcik={silOnayId === k.id}
                      siliniyor={siliniyorId === k.id}
                      silBaslat={() => setSilOnayId(k.id)}
                      silOnayla={() => void kayitSil(k.id)}
                      silVazgec={() => setSilOnayId(null)}
                    />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
