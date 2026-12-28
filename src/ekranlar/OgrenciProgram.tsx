import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { GorevSatiri } from '../parcalar/GorevSatiri'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Donut, Gorev, Konu, Profil } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  haftaAraligiMetni,
  haftaEtiketi,
  haftaGunleri,
  haftaPazartesi,
  hataMetni,
  zamanMetni,
} from '../yardimcilar'

export function OgrenciProgram() {
  const { veri, profil } = useOturum()
  const location = useLocation()

  const simdi = bugun()
  const buHaftaBasi = haftaPazartesi(simdi)

  const [haftaBasi, setHaftaBasi] = useState(buHaftaBasi)
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [profiller, setProfiller] = useState<Profil[]>([])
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
      const [d, k, p, dn] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.profiller().catch(() => [] as Profil[]),
        veri.donutler(profil.id),
      ])
      setDersler(d)
      setKonular(k)
      setProfiller(p)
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
  const profilMap = new Map(profiller.map(p => [p.id, p.ad_soyad]))

  const gunler = haftaGunleri(haftaBasi, simdi)
  const gorevByGun = new Map<string, Gorev[]>()
  for (const g of gorevler) {
    const liste = gorevByGun.get(g.tarih)
    if (liste) liste.push(g)
    else gorevByGun.set(g.tarih, [g])
  }

  const bitenSayisi = gorevler.filter(g => g.tamamlandi !== null).length
  const goreceEtiket = haftaEtiketi(haftaBasi, simdi)

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Program</h1>
          <p className="ikincil-yazi">Haftalık görevlerin ve koçunun notları</p>
        </div>
      </section>

      <section className="optik-kagit bolum-kutu hafta-baslik-kutu" aria-label="Hafta seçimi">
        <div className="hafta-gezgin">
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={() => setHaftaBasi(onceki => gunEkle(onceki, -7))}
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
            onClick={() => setHaftaBasi(onceki => gunEkle(onceki, 7))}
            aria-label="Sonraki hafta"
          >
            Sonraki →
          </button>
        </div>

        <div className="hafta-ozet-satir">
          <span className="hafta-ozet-sayi sayisal">
            {bitenSayisi} / {gorevler.length} görev
          </span>
          {haftaBasi !== buHaftaBasi && (
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              onClick={() => setHaftaBasi(buHaftaBasi)}
            >
              Bu haftaya dön
            </button>
          )}
        </div>
      </section>

      {haftaYukleniyor ? (
        <Yukleniyor metin="Haftanın görevleri yükleniyor..." />
      ) : haftaHata ? (
        <HataKutusu ileti={haftaHata} tekrarDene={() => void haftayiYukle()} />
      ) : (
        <div className="hafta-gunleri">
          {gunler.map(gun => {
            const gunGorevleri = gorevByGun.get(gun.tarih) ?? []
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
                  </div>
                  {gunGorevleri.length > 0 && (
                    <span className="ikincil-yazi sayisal">
                      {gunGorevleri.filter(g => g.tamamlandi !== null).length} /{' '}
                      {gunGorevleri.length}
                    </span>
                  )}
                </div>

                {gunGorevleri.length === 0 ? (
                  <p className="program-gun__bos">Görev yok</p>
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
                  <p className="donut-karti__metin">{d.metin}</p>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
