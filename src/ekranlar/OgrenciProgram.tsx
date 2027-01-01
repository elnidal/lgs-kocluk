import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BaglantiliMetin } from '../parcalar/BaglantiliMetin'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { GorevSatiri } from '../parcalar/GorevSatiri'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Donut, Gorev, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  HAFTA_GUN_SECENEKLERI,
  haftaAraligiMetni,
  haftaEtiketi,
  haftaGunleri,
  haftaPazartesi,
  hataMetni,
  isoHaftaGunu,
  zamanMetni,
} from '../yardimcilar'

export function OgrenciProgram() {
  const { veri, profil, profiliYereldeGuncelle } = useOturum()
  const location = useLocation()
  const navigate = useNavigate()

  const simdi = bugun()
  const buHaftaBasi = haftaPazartesi(simdi)

  const [haftaBasi, setHaftaBasi] = useState(buHaftaBasi)
  const [seciliTarih, setSeciliTarih] = useState<string>(simdi)
  const [tumHaftaAcik, setTumHaftaAcik] = useState(false)
  const [offKaydediyor, setOffKaydediyor] = useState(false)
  const [offHata, setOffHata] = useState<string | null>(null)
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kocAdi, setKocAdi] = useState<string | null>(null)
  const [donutler, setDonutler] = useState<Donut[]>([])
  const [acilisYeniIdler, setAcilisYeniIdler] = useState<Set<number>>(() => new Set())
  const okunduGonderilenRef = useRef<Set<number>>(new Set())

  const [ilkYukleniyor, setIlkYukleniyor] = useState(true)
  const [ilkHata, setIlkHata] = useState<string | null>(null)

  const [gorevler, setGorevler] = useState<Gorev[]>([])
  const [haftaYukleniyor, setHaftaYukleniyor] = useState(true)
  const [haftaHata, setHaftaHata] = useState<string | null>(null)

  const [isaretlenenIdler, setIsaretlenenIdler] = useState<Set<number>>(() => new Set())
  const isaretlenenRef = useRef<Set<number>>(new Set())
  const [gorevHatalari, setGorevHatalari] = useState<Record<number, string>>({})

  const genelYukle = useCallback(async () => {
    if (!profil) return
    setIlkYukleniyor(true)
    setIlkHata(null)
    try {
      const [d, k, ka, dn] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.kocAdim().catch(() => null),
        veri.donutler(profil.id),
      ])
      setDersler(d)
      setKonular(k)
      setKocAdi(ka)
      setDonutler(dn)

      const okunmamislar = dn.filter(x => x.okundu === null)
      if (okunmamislar.length > 0) {
        setAcilisYeniIdler(onceki => {
          const yeni = new Set(onceki)
          for (const o of okunmamislar) yeni.add(o.id)
          return yeni
        })
        for (const o of okunmamislar) {
          if (!okunduGonderilenRef.current.has(o.id)) {
            okunduGonderilenRef.current.add(o.id)
            void veri.donutOkundu(o.id).catch(() => {
              okunduGonderilenRef.current.delete(o.id)
            })
          }
        }
      }
    } catch (err) {
      setIlkHata(hataMetni(err, 'Program bilgileri yüklenemedi.'))
    } finally {
      setIlkYukleniyor(false)
    }
  }, [veri, profil])

  // Hızlı hafta geçişinde geç gelen eski yanıt yeni haftanın üstüne yazmasın.
  const istekRef = useRef(0)
  const haftayiYukle = useCallback(async () => {
    if (!profil) return
    const istek = ++istekRef.current
    setHaftaYukleniyor(true)
    setHaftaHata(null)
    try {
      const liste = await veri.gorevler(profil.id, haftaBasi, gunEkle(haftaBasi, 6))
      if (istek !== istekRef.current) return
      setGorevler(liste)
      setGorevHatalari({})
    } catch (err) {
      if (istek === istekRef.current) setHaftaHata(hataMetni(err, 'Haftalık görevlerin yüklenemedi.'))
    } finally {
      if (istek === istekRef.current) setHaftaYukleniyor(false)
    }
  }, [veri, profil, haftaBasi])

  useEffect(() => {
    void genelYukle()
  }, [genelYukle])

  useEffect(() => {
    void haftayiYukle()
  }, [haftayiYukle])

  useEffect(() => {
    if (!ilkYukleniyor && location.hash === '#notlar') {
      document.getElementById('notlar')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [ilkYukleniyor, location.hash])

  async function gorevIsaretle(gorev: Gorev, bitti: boolean) {
    if (isaretlenenRef.current.has(gorev.id)) return
    isaretlenenRef.current.add(gorev.id)
    setIsaretlenenIdler(onceki => {
      const yeni = new Set(onceki)
      yeni.add(gorev.id)
      return yeni
    })
    setGorevHatalari(onceki => {
      if (!(gorev.id in onceki)) return onceki
      const kopya = { ...onceki }
      delete kopya[gorev.id]
      return kopya
    })

    try {
      await veri.gorevIsaretle(gorev.id, bitti)
      const yeniZaman = bitti ? new Date().toISOString() : null
      setGorevler(onceki =>
        onceki.map(x => (x.id === gorev.id ? { ...x, tamamlandi: yeniZaman } : x)),
      )
    } catch (err) {
      setGorevHatalari(onceki => ({
        ...onceki,
        [gorev.id]: hataMetni(err, 'Görev durumu güncellenemedi.'),
      }))
    } finally {
      isaretlenenRef.current.delete(gorev.id)
      setIsaretlenenIdler(onceki => {
        const yeni = new Set(onceki)
        yeni.delete(gorev.id)
        return yeni
      })
    }
  }

  if (ilkYukleniyor) return <Yukleniyor metin="Programın hazırlanıyor..." />
  if (ilkHata) return <HataKutusu ileti={ilkHata} tekrarDene={() => void genelYukle()} />

  const dersMap = new Map(dersler.map(d => [d.id, d.ad]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const profilMap = new Map<string, string>(profil?.koc_id && kocAdi ? [[profil.koc_id, kocAdi]] : [])

  const gunler = haftaGunleri(haftaBasi, simdi)
  const gorevByGun = new Map<string, Gorev[]>()
  for (const g of gorevler) {
    const liste = gorevByGun.get(g.tarih)
    if (liste) liste.push(g)
    else gorevByGun.set(g.tarih, [g])
  }

  const bitenSayisi = gorevler.filter(g => g.tamamlandi !== null).length
  const goreceEtiket = haftaEtiketi(haftaBasi, simdi)
  const haftaYuzde = gorevler.length > 0 ? Math.round((bitenSayisi / gorevler.length) * 100) : 0
  const aktifGunTarihi = gunler.some(g => g.tarih === seciliTarih)
    ? seciliTarih
    : (gunler.find(g => g.bugunMu)?.tarih ?? gunler[0]?.tarih ?? haftaBasi)
  const gosterilenGunler = tumHaftaAcik
    ? gunler
    : gunler.filter(g => g.tarih === aktifGunTarihi)
  const sonNot = donutler[0] ?? null

  function kaydaDok(g: Gorev) {
    navigate('/ekle', {
      state: {
        donus: '/program',
        tarih: g.tarih,
        ders_id: g.ders_id,
        konu_id: g.konu_id,
        sure_dk: g.hedef_dk,
      },
    })
  }

  function haftaDegistir(yeniBasi: string) {
    setHaftaBasi(yeniBasi)
    const yeniGunler = haftaGunleri(yeniBasi, simdi)
    setSeciliTarih(yeniGunler.find(g => g.bugunMu)?.tarih ?? yeniBasi)
  }

  async function offGunuKaydet(deger: string) {
    if (!profil || offKaydediyor) return
    const yeniGun = deger ? Number(deger) : null
    setOffKaydediyor(true)
    setOffHata(null)
    try {
      await veri.offGunBelirle(profil.id, yeniGun)
      profiliYereldeGuncelle({ off_gun: yeniGun })
    } catch (err) {
      setOffHata(hataMetni(err, 'Off günü kaydedilemedi.'))
    } finally {
      setOffKaydediyor(false)
    }
  }

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Program</h1>
          <p className="ikincil-yazi">7 duraklı haftalık rotan ve koçunun notları</p>
        </div>
      </section>

      {sonNot && (
        <section className="optik-kagit bolum-kutu yol-notu-karti" aria-label="Koçtan son yol notu">
          <div className="yol-notu-karti__ust">
            <div className="donut-karti__kimlik">
              <span className="ders-etiketi">Koçtan yol notu</span>
              <span className="donut-karti__yazan">
                {sonNot.yazan_id ? (profilMap.get(sonNot.yazan_id) ?? 'Koçun') : 'Koçun'}
              </span>
              {acilisYeniIdler.has(sonNot.id) && <span className="rozet rozet--yeni">Yeni</span>}
            </div>
            <span className="ikincil-yazi sayisal">{zamanMetni(sonNot.olusturma, simdi)}</span>
          </div>
          <p className="yol-notu-karti__metin">{sonNot.metin}</p>
          {donutler.length > 1 && (
            <a href="#notlar" className="yol-notu-karti__baglanti">
              Tüm notları gör ({donutler.length}) ↓
            </a>
          )}
        </section>
      )}

      <section className="optik-kagit bolum-kutu hafta-baslik-kutu" aria-label="Haftalık rota">
        <div className="hafta-gezgin">
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={() => haftaDegistir(gunEkle(haftaBasi, -7))}
            aria-label="Önceki hafta"
          >
            ← Önceki
          </button>
          <div className="hafta-gezgin__orta">
            <span className="hafta-gezgin__aralik sayisal">
              {haftaAraligiMetni(haftaBasi)}
            </span>
            {goreceEtiket && <span className="ikincil-yazi">{goreceEtiket}</span>}
          </div>
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={() => haftaDegistir(gunEkle(haftaBasi, 7))}
            aria-label="Sonraki hafta"
          >
            Sonraki →
          </button>
        </div>

        <nav className="haftalik-rota" aria-label="Haftanın 7 durağı">
          {gunler.map(gun => {
            const gunGorevleri = gorevByGun.get(gun.tarih) ?? []
            const gunBiten = gunGorevleri.filter(g => g.tamamlandi !== null).length
            const offMu = profil?.off_gun === isoHaftaGunu(gun.tarih)
            const durum =
              gunGorevleri.length === 0
                ? offMu
                  ? 'off'
                  : 'bos'
                : gunBiten === gunGorevleri.length
                  ? 'tamam'
                  : gunBiten > 0
                    ? 'kismi'
                    : 'bekliyor'
            const seciliMi = !tumHaftaAcik && gun.tarih === aktifGunTarihi
            const gunNo = gun.gunAy.split(' ')[0] ?? ''
            return (
              <button
                key={gun.tarih}
                type="button"
                className={[
                  'rota-durak',
                  `rota-durak--${durum}`,
                  offMu ? 'rota-durak--off' : '',
                  gun.bugunMu ? 'rota-durak--bugun' : '',
                  seciliMi ? 'rota-durak--secili' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={seciliMi}
                aria-label={`${gun.gunAdi} ${gun.gunAy}${offMu ? ' (Off günü)' : ''}: ${gunBiten}/${gunGorevleri.length} görev`}
                onClick={() => {
                  setSeciliTarih(gun.tarih)
                  setTumHaftaAcik(false)
                }}
              >
                <span className="rota-durak__gun">
                  {HAFTA_GUN_SECENEKLERI[isoHaftaGunu(gun.tarih) - 1]?.kisa ?? gun.gunAdi.slice(0, 3)}
                </span>
                <span className="rota-durak__kabarcik" aria-hidden="true">
                  {durum === 'tamam' ? '✓' : offMu && gunGorevleri.length === 0 ? 'OFF' : gunNo}
                </span>
                <span className="rota-durak__sayi sayisal">
                  {gunGorevleri.length > 0 ? `${gunBiten}/${gunGorevleri.length}` : offMu ? 'Off' : '—'}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="hafta-ozet-satir">
          <div className="hafta-ilerleme-grup">
            <span className="hafta-ozet-sayi sayisal">
              {bitenSayisi} / {gorevler.length} görev
              {gorevler.length > 0 ? ` (%${haftaYuzde})` : ''}
            </span>
          </div>
          <div className="hafta-ozet-eylemler">
            <label className="off-gun-secici">
              <span className="ikincil-yazi">Off günü:</span>
              <select
                className="girdi girdi--kucuk"
                value={profil?.off_gun ?? ''}
                disabled={offKaydediyor}
                aria-label="Haftalık off günü"
                onChange={e => void offGunuKaydet(e.target.value)}
              >
                <option value="">Yok</option>
                {HAFTA_GUN_SECENEKLERI.map(g => (
                  <option key={g.deger} value={g.deger}>
                    {g.ad}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              onClick={() => setTumHaftaAcik(v => !v)}
            >
              {tumHaftaAcik ? 'Seçili güne odaklan' : 'Tüm haftayı gör'}
            </button>
            {haftaBasi !== buHaftaBasi && (
              <button
                type="button"
                className="dugme dugme--ikincil dugme--kucuk"
                onClick={() => haftaDegistir(buHaftaBasi)}
              >
                Bu haftaya dön
              </button>
            )}
          </div>
        </div>
        {offHata && (
          <p className="metin-hata" role="alert">
            {offHata}
          </p>
        )}
      </section>

      {haftaYukleniyor ? (
        <Yukleniyor metin="Haftanın görevleri yükleniyor..." />
      ) : haftaHata ? (
        <HataKutusu ileti={haftaHata} tekrarDene={() => void haftayiYukle()} />
      ) : (
        <div className="hafta-gunleri">
          {gosterilenGunler.map(gun => {
            const gunGorevleri = gorevByGun.get(gun.tarih) ?? []
            const offMu = profil?.off_gun === isoHaftaGunu(gun.tarih)
            return (
              <section
                key={gun.tarih}
                className={gun.bugunMu ? 'program-gun program-gun--bugun' : 'program-gun'}
                aria-label={`${gun.gunAdi} ${gun.gunAy}`}
              >
                <div className="program-gun__baslik">
                  <div className="program-gun__ad-grup">
                    <h2 className="program-gun__ad">
                      {gun.gunAdi} · {gun.gunAy}
                    </h2>
                    {gun.bugunMu && <span className="ders-etiketi">Bugün</span>}
                    {offMu && <span className="rozet rozet--off">Off günü</span>}
                  </div>
                  {gunGorevleri.length > 0 && (
                    <span className="ikincil-yazi sayisal">
                      {gunGorevleri.filter(g => g.tamamlandi !== null).length} /{' '}
                      {gunGorevleri.length}
                    </span>
                  )}
                </div>

                {gunGorevleri.length === 0 ? (
                  <p className="program-gun__bos">
                    {offMu
                      ? 'Off günün (dinlenme) — zihnini tazele, istersen hafif tekrar yapabilirsin.'
                      : 'Bu durakta görev yok — dinlenme veya serbest tekrar günü.'}
                  </p>
                ) : (
                  <div className="gorev-listesi">
                    {gunGorevleri.map(g => (
                      <GorevSatiri
                        key={g.id}
                        gorev={g}
                        dersAdi={g.ders_id ? (dersMap.get(g.ders_id) ?? null) : null}
                        konuAdi={g.konu_id ? (konuMap.get(g.konu_id) ?? null) : null}
                        isaretlenebilir
                        isaretleniyor={isaretlenenIdler.has(g.id)}
                        onIsaretle={gorevIsaretle}
                        onKaydaDok={kaydaDok}
                        hata={gorevHatalari[g.id] ?? null}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <section id="notlar" className="bolum" aria-labelledby="koc-notlari-baslik">
        <div className="bolum-ust">
          <h2 id="koc-notlari-baslik" className="bolum-baslik">
            Koçumun notları
          </h2>
          <span className="ikincil-yazi sayisal">{donutler.length} not</span>
        </div>

        {donutler.length === 0 ? (
          <BosDurum
            baslik="Henüz not yok."
            aciklama="Koçun sana not yazdığında burada görünecek."
          />
        ) : (
          <div className="donut-listesi">
            {donutler.map(d => {
              const yeniMi = acilisYeniIdler.has(d.id)
              const yazanAdi = d.yazan_id
                ? (profilMap.get(d.yazan_id) ?? 'Koçun')
                : 'Koçun'
              return (
                <article
                  key={d.id}
                  className={yeniMi ? 'donut-karti donut-karti--yeni' : 'donut-karti'}
                >
                  <div className="donut-karti__ust">
                    <div className="donut-karti__kimlik">
                      <span className="donut-karti__yazan">{yazanAdi}</span>
                      {yeniMi && <span className="rozet rozet--yeni">Yeni</span>}
                    </div>
                    <span className="ikincil-yazi sayisal">
                      {zamanMetni(d.olusturma, simdi)}
                    </span>
                  </div>
                  <BaglantiliMetin metin={d.metin} className="donut-karti__metin" />
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
