import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnaEkranaEkle } from '../parcalar/AnaEkranaEkle'
import { BaglantiliMetin } from '../parcalar/BaglantiliMetin'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { EkGoruntule } from '../parcalar/EkGoruntule'
import { GorevSatiri } from '../parcalar/GorevSatiri'
import { GunlukRutinKarti } from '../parcalar/GunlukRutinKarti'
import { Karsilama } from '../parcalar/Karsilama'
import { KayitSatiri } from '../parcalar/KayitSatiri'
import { OkulSinaviKarti } from '../parcalar/OkulSinaviKarti'
import { OptikHafta } from '../parcalar/OptikHafta'
import { kayitHatirlatmasi, turkiyeSaati } from '../hatirlatma'
import { acilisSozu, sonGosterilenSoz } from '../sozler'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Donut, Gorev, GunlukRutin, Hedef, Kayit, Kaynak, Konu } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  gorevTarihEtiketi,
  hataMetni,
  isoHaftaGunu,
  lgsKalanGun,
  motivasyonCumlesi,
  puanBicimle,
  sureBicimle,
  tarihBasligi,
  ustUsteGunSayisi,
  zamanMetni,
} from '../yardimcilar'

export function OgrenciBugun() {
  const { veri, profil } = useOturum()

  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [gorevler, setGorevler] = useState<Gorev[]>([])
  // Telefonda arka planda kalan sayfa öne gelince saat ve gün yeniden hesaplansın.
  const [, yenile] = useState(0)
  useEffect(() => {
    const oneGeldi = () => { if (!document.hidden) yenile(n => n + 1) }
    document.addEventListener('visibilitychange', oneGeldi)
    return () => document.removeEventListener('visibilitychange', oneGeldi)
  }, [])
  const [donutler, setDonutler] = useState<Donut[]>([])
  const [kocAdi, setKocAdi] = useState<string | null>(null)
  const [okunduIslenenId, setOkunduIslenenId] = useState<number | null>(null)
  const [soruFormuAcik, setSoruFormuAcik] = useState(false)
  const [soruMetin, setSoruMetin] = useState('')
  const [soruDosya, setSoruDosya] = useState<File | null>(null)
  const [soruGonderiyor, setSoruGonderiyor] = useState(false)
  const [soruHata, setSoruHata] = useState<string | null>(null)
  const [soruBilgi, setSoruBilgi] = useState<string | null>(null)
  const [soz, setSoz] = useState<string>(() => acilisSozu(sonGosterilenSoz()))
  const [hedef, setHedef] = useState<Hedef | null>(null)
  const [hedefGoster, setHedefGoster] = useState(false)
  const [bugunRutin, setBugunRutin] = useState<GunlukRutin | null>(null)
  const [okulSinaviAcik, setOkulSinaviAcik] = useState(false)
  const [okulSinaviMesaj, setOkulSinaviMesaj] = useState<string | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const [isaretlenenIdler, setIsaretlenenIdler] = useState<Set<number>>(() => new Set())
  const isaretlenenRef = useRef<Set<number>>(new Set())
  const [gorevHatalari, setGorevHatalari] = useState<Record<number, string>>({})
  const [bekleyenDegisenIdler, setBekleyenDegisenIdler] = useState<Set<number>>(() => new Set())

  const [silOnayId, setSilOnayId] = useState<number | null>(null)
  const [siliniyorId, setSiliniyorId] = useState<number | null>(null)
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null)

  const simdi = bugun()
  const haftaBaslangic = gunEkle(simdi, -6)
  const bekleyenBaslangic = gunEkle(simdi, -7)
  const otuzGunBaslangic = gunEkle(simdi, -29)

  const yukle = useCallback(async () => {
    if (!profil) return
    setYukleniyor(true)
    setHata(null)
    try {
      const [d, k, ky, ka, gv, hedefSonuc, donutSonuc, rutinSonuc, kocSonuc] = await Promise.all([
        veri.dersler(),
        veri.konular(),
        veri.kaynaklar(profil.id),
        veri.kayitlar(profil.id, otuzGunBaslangic),
        veri.gorevler(profil.id, bekleyenBaslangic, simdi),
        veri.hedef(profil.id).then(
          veriHedef => ({ ok: true as const, veri: veriHedef }),
          () => ({ ok: false as const, veri: null }),
        ),
        veri.donutler(profil.id).then(
          liste => liste,
          () => [] as Donut[],
        ),
        veri.rutinler(profil.id, simdi).then(
          liste => liste.find(x => x.tarih === simdi) ?? null,
          () => null,
        ),
        veri.kocAdim().catch(() => null),
      ])
      setDersler(d)
      setKonular(k)
      setKaynaklar(ky)
      setKayitlar(ka)
      setGorevler(gv)
      setHedef(hedefSonuc.veri)
      setHedefGoster(hedefSonuc.ok)
      setBugunRutin(rutinSonuc)
      setDonutler(donutSonuc)
      setKocAdi(kocSonuc)
      setBekleyenDegisenIdler(new Set())
      setGorevHatalari({})
    } catch (err) {
      setHata(hataMetni(err, 'Bugünkü kayıtların yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, profil, otuzGunBaslangic, bekleyenBaslangic, simdi])

  useEffect(() => {
    void yukle()
  }, [yukle])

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
      if (gorev.tarih < simdi) {
        setBekleyenDegisenIdler(onceki => {
          const yeni = new Set(onceki)
          yeni.add(gorev.id)
          return yeni
        })
      }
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

  const bugunkuGorevler = gorevler.filter(g => g.tarih === simdi)
  const bugunBitenGorev = bugunkuGorevler.filter(g => g.tamamlandi !== null).length
  const bekleyenGorevler = gorevler
    .filter(
      g =>
        g.tarih >= bekleyenBaslangic &&
        g.tarih < simdi &&
        (g.tamamlandi === null || bekleyenDegisenIdler.has(g.id)),
    )
    .sort((a, b) => b.tarih.localeCompare(a.tarih) || a.id - b.id)
  const kalanBekleyenSayisi = bekleyenGorevler.filter(g => g.tamamlandi === null).length

  const bugunOffMu = profil?.off_gun === isoHaftaGunu(simdi)
  const hamHatirlatma = kayitHatirlatmasi(kayitlar.map(k => k.tarih), simdi, turkiyeSaati())
  const hatirlatma =
    hamHatirlatma && !(bugunOffMu && hamHatirlatma.tarih === simdi) ? hamHatirlatma : null

  const kalanGun = lgsKalanGun(simdi)
  const hedefMetni =
    hedef?.lise?.trim() ||
    hedef?.hayal?.trim() ||
    (hedef?.puan !== null && hedef?.puan !== undefined
      ? `Hedef puanım: ${puanBicimle(hedef.puan)}`
      : null) ||
    hedef?.soz?.trim() ||
    null

  const okunmamislar = donutler.filter(x => x.okundu === null && x.yazan_id !== profil?.id)
  const gosterilenMesajlar =
    okunmamislar.length > 0
      ? okunmamislar.slice(0, 3)
      : donutler.slice(0, 2)

  async function kocaFotoGonder() {
    if (!profil || soruGonderiyor) return
    const temiz = soruMetin.trim() || (soruDosya ? 'Çözüm / soru fotoğrafı gönderdim.' : '')
    if (temiz.length < 2) {
      setSoruHata('Kısa bir not yaz ya da fotoğraf ekle.')
      return
    }
    setSoruGonderiyor(true)
    setSoruHata(null)
    setSoruBilgi(null)
    try {
      const ekYol = soruDosya ? await veri.ekYukle(profil.id, soruDosya) : null
      await veri.donutYaz(profil.id, temiz, ekYol)
      setSoruMetin('')
      setSoruDosya(null)
      setSoruFormuAcik(false)
      setSoruBilgi('Koçuna gönderildi.')
      await yukle()
    } catch (err) {
      setSoruHata(hataMetni(err, 'Gönderilemedi.'))
    } finally {
      setSoruGonderiyor(false)
    }
  }

  async function mesajOkundu(donutId: number) {
    if (okunduIslenenId !== null) return
    setOkunduIslenenId(donutId)
    try {
      await veri.donutOkundu(donutId)
      setDonutler(onceki =>
        onceki.map(d => (d.id === donutId ? { ...d, okundu: new Date().toISOString() } : d)),
      )
    } catch {
      // Sessizce geç, tekrar denenebilir.
    } finally {
      setOkunduIslenenId(null)
    }
  }

  return (
    <div className="sayfa-yigin">
      {profil && (
        <Karsilama
          ogrenciId={profil.id}
          adSoyad={profil.ad_soyad}
          tarih={simdi}
          yeniMesaj={okunmamislar.length}
        />
      )}
      <section className="sayfa-ust">
        <div>
          <p className="ikincil-yazi">{tarihBasligi(simdi, simdi)}</p>
          <h1 className="sayfa-baslik">Bugün</h1>
        </div>
        <div className="satir-dugmeler">
          <Link to="/ekle" className="dugme dugme--ana">
            + Çalışma ekle
          </Link>
          <button
            type="button"
            className="dugme dugme--ikincil"
            aria-expanded={okulSinaviAcik}
            onClick={() => {
              setOkulSinaviAcik(v => !v)
              setOkulSinaviMesaj(null)
            }}
          >
            Okul sınavına çalıştım
          </button>
          <AnaEkranaEkle kompakt />
        </div>
      </section>

      {okulSinaviMesaj && !okulSinaviAcik && (
        <p className="bilgi-kutusu" role="status">
          {okulSinaviMesaj}
        </p>
      )}

      {okulSinaviAcik && (
        <OkulSinaviKarti
          tarih={simdi}
          dersler={dersler}
          konular={konular}
          onKaydet={async k => {
            await veri.kayitEkle(k)
            setOkulSinaviMesaj('Okul sınavı çalışman kaydedildi — serin devam ediyor!')
            await yukle()
          }}
          onKapat={() => setOkulSinaviAcik(false)}
        />
      )}

      <figure className="acilis-soz-karti" aria-label="Motivasyon sözü">
        <p className="acilis-soz-karti__metin">“{soz}”</p>
        <button
          type="button"
          className="acilis-soz-karti__yenile"
          aria-label="Başka söz göster"
          title="Başka söz göster"
          onClick={() => setSoz(onceki => acilisSozu(onceki))}
        >
          ↻
        </button>
      </figure>

      <section className="optik-kagit bolum-kutu koc-mesaj-panel" aria-label="Koçundan mesajlar ve soru gönderme">
        <div className="koc-mesaj-panel__ust">
          <div className="donut-karti__kimlik">
            <span className="ders-etiketi">Koçumla mesajlar</span>
            {kocAdi && <span className="donut-karti__yazan">{kocAdi}</span>}
            {okunmamislar.length > 0 && (
              <span className="rozet rozet--yeni sayisal">{okunmamislar.length} yeni</span>
            )}
          </div>
          <div className="satir-dugmeler">
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              aria-expanded={soruFormuAcik}
              onClick={() => {
                setSoruFormuAcik(v => !v)
                setSoruHata(null)
                setSoruBilgi(null)
              }}
            >
              {soruFormuAcik ? 'Kapat' : '📷 Soru / fotoğraf gönder'}
            </button>
            {donutler.length > 2 && (
              <Link to="/program#notlar" className="baglanti-kucuk">
                Tümü ({donutler.length}) →
              </Link>
            )}
          </div>
        </div>

        {soruBilgi && !soruFormuAcik && (
          <p className="bilgi-kutusu" role="status">
            {soruBilgi}
          </p>
        )}

        {soruFormuAcik && (
          <div className="form-yigin">
            <div className="mesaj-yaz-satir">
              <input
                type="text"
                className="girdi"
                maxLength={500}
                value={soruMetin}
                disabled={soruGonderiyor}
                placeholder="Yapamadığın soru ya da çözdüğün sayfa hakkında kısa not..."
                aria-label="Koçuna not"
                onChange={e => setSoruMetin(e.target.value)}
              />
              <label className="dugme dugme--ikincil dosya-sec-etiket">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  capture="environment"
                  disabled={soruGonderiyor}
                  onChange={e => setSoruDosya(e.target.files?.[0] ?? null)}
                />
                <span>{soruDosya ? '📎 Seçildi' : '📷 Kamera / Dosya'}</span>
              </label>
              <button
                type="button"
                className="dugme dugme--ana"
                disabled={soruGonderiyor}
                onClick={() => void kocaFotoGonder()}
              >
                {soruGonderiyor ? 'Gönderiliyor...' : 'Gönder'}
              </button>
            </div>
            {soruDosya && (
              <div className="dosya-secili-satir">
                <span className="ikincil-yazi">Seçilen: {soruDosya.name}</span>
                <button
                  type="button"
                  className="baglanti-kucuk"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  onClick={() => setSoruDosya(null)}
                >
                  Kaldır
                </button>
              </div>
            )}
            {soruHata && (
              <p className="metin-hata" role="alert">
                {soruHata}
              </p>
            )}
          </div>
        )}

        {gosterilenMesajlar.length > 0 && (
          <div className="koc-mesaj-listesi">
            {gosterilenMesajlar.map(m => {
              const benimMi = m.yazan_id === profil?.id
              const yeniMi = m.okundu === null && !benimMi
              return (
                <div
                  key={m.id}
                  className={yeniMi ? 'koc-mesaj-item koc-mesaj-item--yeni' : 'koc-mesaj-item'}
                >
                  <BaglantiliMetin
                    metin={m.metin}
                    className="koc-mesaj-item__metin"
                    once={benimMi ? <strong>Sen: </strong> : undefined}
                  />
                  {m.ek_yol && <EkGoruntule yol={m.ek_yol} />}
                  <div className="koc-mesaj-item__alt">
                    <span className="ikincil-yazi sayisal">{zamanMetni(m.olusturma, simdi)}</span>
                    {yeniMi && (
                      <button
                        type="button"
                        className="dugme dugme--ana dugme--kucuk"
                        disabled={okunduIslenenId === m.id}
                        onClick={() => void mesajOkundu(m.id)}
                      >
                        {okunduIslenenId === m.id ? 'İşaretleniyor...' : 'Okudum ✓'}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {bugunSoru > 0 && (
        <div className="tempo-serit" role="status">
          <span className="sayisal">
            Bugün <strong>{bugunSoru} soru</strong> ({sureBicimle(bugunDk)}) çalıştın — harika tempo!
          </span>
          {ustUsteGun >= 3 && <span className="ders-etiketi sayisal">{ustUsteGun} günlük seri</span>}
        </div>
      )}

      {bugunOffMu && (
        <div className="off-gun-serit" role="status">
          <span>
            <strong>Bugün off (dinlenme) günün.</strong> Zihnini tazele; istersen hafif tekrar
            yapabilirsin.
          </span>
          <Link to="/program" className="off-gun-serit__baglanti">
            Değiştir →
          </Link>
        </div>
      )}

      {hatirlatma && (
        <Link to="/ekle" state={{ tarih: hatirlatma.tarih }} className="yeni-not-serit hatirlatma-serit">
          <span className="yeni-not-serit__metin">{hatirlatma.metin}</span>
          <span className="yeni-not-serit__ok">Ekle →</span>
        </Link>
      )}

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

      <GunlukRutinKarti
        tarih={simdi}
        mevcut={bugunRutin}
        onKaydet={async r => {
          await veri.rutinKaydet(r)
          setBugunRutin({ ...r, ogrenci_id: profil!.id })
        }}
      />

      <section className="bolum" aria-labelledby="bugun-gorevler-baslik">
        <div className="bolum-ust">
          <h2 id="bugun-gorevler-baslik" className="bolum-baslik">
            Bugünün görevleri
          </h2>
          {bugunkuGorevler.length > 0 ? (
            <span className="ikincil-yazi sayisal">
              {bugunBitenGorev} / {bugunkuGorevler.length} görev
            </span>
          ) : (
            <Link to="/program" className="baglanti-kucuk">
              Haftalık program →
            </Link>
          )}
        </div>

        {bugunkuGorevler.length === 0 ? (
          <div className="gorev-bos-satir">
            <p className="ikincil-yazi">Bugün için verilmiş görev yok.</p>
          </div>
        ) : (
          <div className="gorev-listesi">
            {bugunkuGorevler.map(g => (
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

        {bekleyenGorevler.length > 0 && (
          <details className="bekleyen-acilir">
            <summary className="bekleyen-acilir__baslik">
              <span>Bekleyen görevler</span>
              <span className="rozet rozet--notr sayisal">{kalanBekleyenSayisi}</span>
            </summary>
            <div className="bekleyen-acilir__ic">
              <p className="ikincil-yazi">Dünden geriye son 7 günün bekleyen görevleri.</p>
              <div className="gorev-listesi">
                {bekleyenGorevler.map(g => (
                  <GorevSatiri
                    key={g.id}
                    gorev={g}
                    dersAdi={g.ders_id ? (dersMap.get(g.ders_id) ?? null) : null}
                    konuAdi={g.konu_id ? (konuMap.get(g.konu_id) ?? null) : null}
                    tarihEtiketi={gorevTarihEtiketi(g.tarih, simdi)}
                    isaretlenebilir
                    isaretleniyor={isaretlenenIdler.has(g.id)}
                    onIsaretle={gorevIsaretle}
                    hata={gorevHatalari[g.id] ?? null}
                  />
                ))}
              </div>
            </div>
          </details>
        )}
      </section>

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

      <Link
        to="/ekle"
        state={{ donus: '/bugun' }}
        className="dugme dugme--ana dugme--buyuk dugme--tam"
      >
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

        <div className="bolum-alt-baglanti">
          <Link to="/gelisim" className="baglanti-kucuk">
            Gelişimim →
          </Link>
          <Link to="/gecmis" className="baglanti-kucuk">
            Bütün kayıtlarım →
          </Link>
        </div>
      </section>
    </div>
  )
}
