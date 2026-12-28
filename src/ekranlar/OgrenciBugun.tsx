import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { KayitSatiri } from '../parcalar/KayitSatiri'
import { OptikHafta } from '../parcalar/OptikHafta'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Hedef, Kayit, Kaynak, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  hataMetni,
  lgsKalanGun,
  motivasyonCumlesi,
  puanBicimle,
  sureBicimle,
  tarihBasligi,
  ustUsteGunSayisi,
} from '../yardimcilar'

export function OgrenciBugun() {
  const { veri, profil } = useOturum()

  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [hedef, setHedef] = useState<Hedef | null>(null)
  const [hedefGoster, setHedefGoster] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)
  const [silOnayId, setSilOnayId] = useState<number | null>(null)
  const [siliniyorId, setSiliniyorId] = useState<number | null>(null)
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  const simdi = bugun()
  const haftaBaslangic = gunEkle(simdi, -6)
  const otuzGunBaslangic = gunEkle(simdi, -29)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setHata(null)
    try {
      const [d, k, ky, ka, hedefSonuc] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.kaynaklar(profil.id),
        veri.kayitlar(profil.id, otuzGunBaslangic),
        veri.hedef(profil.id).then(
          veriHedef => ({ ok: true as const, veri: veriHedef }),
          () => ({ ok: false as const, veri: null }),
        ),
      ])
      setDersler(d)
      setKonular(k)
      setKaynaklar(ky)
      setKayitlar(ka)
      setHedef(hedefSonuc.veri)
      setHedefGoster(hedefSonuc.ok)
    } catch (err) {
      setHata(hataMetni(err, 'Bugünkü kayıtların yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil, otuzGunBaslangic])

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

  if (yukleniyor) return <Yukleniyor metin="Bugünkü özetin hazırlanıyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  const dersMap = new Map(dersler.map(d => [d.id, d.ad]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const kaynakMap = new Map(kaynaklar.map(k => [k.id, k.ad]))

  const haftaKayitlari = kayitlar.filter(k => k.tarih >= haftaBaslangic && k.tarih <= simdi)
  const aktifGunler = Array.from(new Set(haftaKayitlari.map(k => k.tarih)))
  const haftaSoru = haftaKayitlari.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)
  const ustUsteGun = ustUsteGunSayisi(new Set(kayitlar.map(k => k.tarih)), simdi)
  const motivasyon = motivasyonCumlesi(ustUsteGun, haftaSoru, aktifGunler.includes(simdi))

  const bugunkuKayitlar = kayitlar.filter(k => k.tarih === simdi)
  const bugunSoru = bugunkuKayitlar.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)
  const bugunDk = bugunkuKayitlar.reduce((t, k) => t + k.sure_dk, 0)

  const kalanGun = lgsKalanGun(simdi)
  const hedefMetni =
    hedef?.lise?.trim() ||
    hedef?.hayal?.trim() ||
    (hedef?.puan !== null && hedef?.puan !== undefined
      ? `Hedef puanım: ${puanBicimle(hedef.puan)}`
      : null) ||
    hedef?.soz?.trim() ||
    null

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <p className="ikincil-yazi">{tarihBasligi(simdi, simdi)}</p>
          <h1 className="sayfa-baslik">Bugün</h1>
        </div>
      </section>

      <div className="hedef-serit-alani">
        {hedefGoster && (
          <Link to="/hedefim" className="hedef-serit">
            <span
              className={
                hedefMetni
                  ? 'hedef-serit__metin'
                  : 'hedef-serit__metin hedef-serit__metin--bos'
              }
            >
              {hedefMetni ?? 'Hedefini yaz'}
            </span>
            {kalanGun !== null && (
              <span className="hedef-serit__sayac sayisal">
                {kalanGun === 0 ? 'Bugün LGS' : `LGS'ye ${kalanGun} gün`}
              </span>
            )}
          </Link>
        )}
        <p className="motivasyon-satiri">{motivasyon}</p>
      </div>

      <section className="optik-kagit bolum-kutu" aria-label="Son 7 gün çalışma özeti">
        <div className="optik-bolum-ust">
          <h2 className="bolum-baslik">Son 7 gün</h2>
          <span className="ikincil-yazi sayisal">{aktifGunler.length} / 7 gün</span>
        </div>
        <OptikHafta gunler={aktifGunler} referansTarih={simdi} />
        <div className="ozet-serit" aria-label="Bugünkü toplamlar">
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{bugunSoru}</span>
            <span className="ozet-kutu__etiket">Bugünkü soru</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{sureBicimle(bugunDk)}</span>
            <span className="ozet-kutu__etiket">Bugünkü süre</span>
          </div>
        </div>
      </section>

      <Link to="/ekle" state={{ donus: '/bugun' }} className="dugme dugme--ana dugme--buyuk dugme--tam">
        + Çalışma ekle
      </Link>

      {islemHatasi && <HataKutusu ileti={islemHatasi} />}

      <section className="bolum" aria-labelledby="bugun-kayitlar-baslik">
        <div className="bolum-ust">
          <h2 id="bugun-kayitlar-baslik" className="bolum-baslik">
            Bugünkü kayıtların
          </h2>
          <span className="ikincil-yazi sayisal">{bugunkuKayitlar.length} kayıt</span>
        </div>

        {bugunkuKayitlar.length === 0 ? (
          <BosDurum
            baslik="Bugün henüz kayıt eklemedin."
            aciklama="Çalışmanı bitirince yukarıdaki düğmeden ekleyebilirsin."
          />
        ) : (
          <div className="kayit-listesi">
            {bugunkuKayitlar.map(k => (
              <KayitSatiri
                key={k.id}
                kayit={k}
                dersAdi={dersMap.get(k.ders_id) ?? 'Ders'}
                konuAdi={konuMap.get(k.konu_id) ?? 'Konu'}
                kaynakAdi={k.kaynak_id ? (kaynakMap.get(k.kaynak_id) ?? null) : null}
                donusYolu="/bugun"
                silOnayAcik={silOnayId === k.id}
                siliniyor={siliniyorId === k.id}
                silBaslat={() => setSilOnayId(k.id)}
                silOnayla={() => void kayitSil(k.id)}
                silVazgec={() => setSilOnayId(null)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
