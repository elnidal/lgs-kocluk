import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { agirlikliNet, dersDagilimi, topla, uyarilar, yuzde } from '../analiz'
import type { Uyari } from '../analiz'
import { OZET_EN_AZ_GUN, haftaOzetiKur } from '../haftaOzeti'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { HaftaHikayesi } from '../parcalar/HaftaHikayesi'
import { UyariListesi } from '../parcalar/UyariListesi'
import { bugun, gunEkle } from '../tarih'
import type {
  AnalizGirdisi,
  Deneme,
  Ders,
  Donut,
  Gorev,
  Kayit,
  Kaynak,
  Konu,
  OgrenciOzet,
  Profil,
} from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  haftaAraligiMetni,
  haftaEtiketi,
  haftaPazartesi,
  hataMetni,
  kisaDersAdi,
  netHesapla,
  netMetni,
  sureBicimle,
  tarihKisaYil,
} from '../yardimcilar'

const TARIH_DESENI = /^\d{4}-\d{2}-\d{2}$/

function haftaParametresiCoz(ham: string | null, buHaftaBasi: string): string {
  if (!ham || !TARIH_DESENI.test(ham)) return buHaftaBasi
  const parcalar = ham.split('-').map(Number)
  const yil = parcalar[0] ?? 0
  const ay = parcalar[1] ?? 0
  const gun = parcalar[2] ?? 0
  if (yil < 2020 || ay < 1 || ay > 12 || gun < 1 || gun > 31) return buHaftaBasi
  const dt = new Date(Date.UTC(yil, ay - 1, gun))
  if (
    dt.getUTCFullYear() !== yil ||
    dt.getUTCMonth() !== ay - 1 ||
    dt.getUTCDate() !== gun
  ) {
    return buHaftaBasi
  }
  const pzt = haftaPazartesi(ham)
  if (pzt > buHaftaBasi) return buHaftaBasi
  return pzt
}

function birimEtiketi(birim: Kaynak['birim']): string {
  if (birim === 'sayfa') return 'sayfa'
  if (birim === 'deneme') return 'deneme'
  return 'test'
}

export function HaftalikOzet() {
  const { veri, profil } = useOturum()
  const { id } = useParams<{ id?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()

  const simdi = bugun()
  const buHaftaBasi = haftaPazartesi(simdi)
  const haftaBasi = haftaParametresiCoz(searchParams.get('hafta'), buHaftaBasi)
  const haftaSonu = gunEkle(haftaBasi, 6)
  const oncekiHaftaBasi = gunEkle(haftaBasi, -7)
  const oncekiHaftaSonu = gunEkle(haftaBasi, -1)

  const ogrenciGorunumu = profil?.rol === 'ogrenci'
  const hedefOgrenciId = ogrenciGorunumu ? (profil?.id ?? null) : (id ?? null)

  const [ogrenci, setOgrenci] = useState<Profil | null>(null)
  const [kocAdi, setKocAdi] = useState<string | null>(null)
  const [profiller, setProfiller] = useState<Profil[]>([])
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [gorevler, setGorevler] = useState<Gorev[]>([])
  const [denemeler, setDenemeler] = useState<Deneme[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [donutler, setDonutler] = useState<Donut[]>([])
  const [ozet, setOzet] = useState<OgrenciOzet | null>(null)
  const [analiz, setAnaliz] = useState<AnalizGirdisi | null>(null)
  const [analizHatasi, setAnalizHatasi] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)
  const [kartlarAcik, setKartlarAcik] = useState(false)

  const istekRef = useRef(0)

  const yukle = useCallback(async () => {
    if (!hedefOgrenciId || !profil) {
      setOgrenci(null)
      setYukleniyor(false)
      return
    }
    const istek = ++istekRef.current
    setYukleniyor(true)
    setHata(null)
    try {
      const [prf, ogrenciKocAdi, d, k, ka, gv, dn, ky, dnt, ekAnaliz] = await Promise.all([
        ogrenciGorunumu ? Promise.resolve([] as Profil[]) : veri.profiller(),
        ogrenciGorunumu ? veri.kocAdim().catch(() => null) : Promise.resolve(null as string | null),
        veri.dersler(),
        veri.konular(),
        veri.kayitlar(hedefOgrenciId, oncekiHaftaBasi),
        veri.gorevler(hedefOgrenciId, haftaBasi, haftaSonu),
        veri.denemeler(hedefOgrenciId),
        veri.kaynaklar(hedefOgrenciId),
        veri.donutler(hedefOgrenciId),
        ogrenciGorunumu
          ? Promise.resolve({
              ok: true as const,
              ozet: null as OgrenciOzet | null,
              analiz: null as AnalizGirdisi | null,
            })
          : Promise.all([veri.ogrenciOzetleri(), veri.analizler()]).then(
              ([ozetler, analizler]) => ({
                ok: true as const,
                ozet: ozetler.find(o => o.ogrenci_id === hedefOgrenciId) ?? null,
                analiz: analizler.find(a => a.ogrenci_id === hedefOgrenciId) ?? null,
              }),
              () => ({
                ok: false as const,
                ozet: null as OgrenciOzet | null,
                analiz: null as AnalizGirdisi | null,
              }),
            ),
      ])

      if (istek !== istekRef.current) return

      const bulunan = ogrenciGorunumu
        ? profil
        : (prf.find(p => p.id === hedefOgrenciId && p.rol === 'ogrenci') ?? null)
      setProfiller(prf)
      setOgrenci(bulunan)
      if (ogrenciGorunumu) {
        setKocAdi(ogrenciKocAdi)
      } else if (bulunan?.koc_id) {
        const koc = prf.find(p => p.id === bulunan.koc_id)
        setKocAdi(koc ? koc.ad_soyad : null)
      } else {
        setKocAdi(null)
      }
      setDersler(d)
      setKonular(k)
      setKayitlar(ka)
      setGorevler(gv)
      setDenemeler(dn)
      setKaynaklar(ky)
      setDonutler(dnt)
      setOzet(ekAnaliz.ozet)
      setAnaliz(ekAnaliz.analiz)
      setAnalizHatasi(!ekAnaliz.ok)
    } catch (err) {
      if (istek === istekRef.current) {
        setHata(hataMetni(err, 'Haftalık özet yüklenemedi.'))
      }
    } finally {
      if (istek === istekRef.current) setYukleniyor(false)
    }
  }, [veri, profil, hedefOgrenciId, ogrenciGorunumu, oncekiHaftaBasi, haftaBasi, haftaSonu])

  useEffect(() => {
    void yukle()
  }, [yukle])

  function haftaSec(hedefPazartesi: string) {
    if (hedefPazartesi >= buHaftaBasi) {
      setSearchParams({})
    } else {
      setSearchParams({ hafta: hedefPazartesi })
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Haftalık özet hazırlanıyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />
  if (!ogrenci) {
    return (
      <BosDurum
        baslik="Öğrenci bulunamadı."
        aciklama="Listeye dönüp başka bir öğrenci seçebilirsin."
        eylem={
          <Link to="/ogrenciler" className="dugme dugme--ana">
            Öğrencilere dön
          </Link>
        }
      />
    )
  }

  const dersMap = new Map(dersler.map(d => [d.id, d]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const profilMap = new Map(profiller.map(p => [p.id, p.ad_soyad]))
  if (ogrenci.koc_id && kocAdi && !profilMap.has(ogrenci.koc_id)) {
    profilMap.set(ogrenci.koc_id, kocAdi)
  }

  const buHaftaKayitlari = kayitlar.filter(
    k => k.tarih >= haftaBasi && k.tarih <= haftaSonu,
  )
  const oncekiHaftaKayitlari = kayitlar.filter(
    k => k.tarih >= oncekiHaftaBasi && k.tarih <= oncekiHaftaSonu,
  )

  const buToplam = topla(buHaftaKayitlari)
  const oncekiToplam = topla(oncekiHaftaKayitlari)
  const dersOzetleri = dersDagilimi(buHaftaKayitlari, dersler)

  const haftaDenemeleri = denemeler
    .filter(d => d.tarih >= haftaBasi && d.tarih <= haftaSonu)
    .sort((a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id)

  const bitirilenKitaplar = kaynaklar
    .filter(k => k.bitis !== null && k.bitis >= haftaBasi && k.bitis <= haftaSonu)
    .sort((a, b) => (a.bitis ?? '').localeCompare(b.bitis ?? '') || a.ad.localeCompare(b.ad, 'tr'))

  const haftaNotlari = donutler
    .filter(d => {
      const dt = new Date(d.olusturma)
      if (Number.isNaN(dt.getTime())) return false
      const tarih = bugun(dt)
      return tarih >= haftaBasi && tarih <= haftaSonu
    })
    .sort((a, b) => a.olusturma.localeCompare(b.olusturma))

  const bitenGorevSayisi = gorevler.filter(g => g.tamamlandi !== null).length
  const goreceEtiket = haftaEtiketi(haftaBasi, simdi)
  const sonrakiDevreDisi = haftaBasi >= buHaftaBasi
  // Az kayıtlı eski haftada gösterecek kart yok.
  const kartlarVar = ogrenciGorunumu && (haftaBasi === buHaftaBasi || buToplam.gun >= OZET_EN_AZ_GUN)

  let uyariListesi: Uyari[] = []
  let uyariBilgiYok: string | null = null
  if (!ogrenciGorunumu && !analizHatasi) {
    if (ozet && analiz) {
      uyariListesi = uyarilar(
        ozet,
        analiz,
        dersler,
        konuId => konuMap.get(konuId) ?? 'Konu',
        simdi,
      )
    } else if (!ogrenci.aktif) {
      uyariBilgiYok = 'Kapalı hesap için uyarı hesaplanmıyor.'
    } else {
      uyariBilgiYok = 'Uyarı verisi bulunamadı.'
    }
  }

  return (
    <div className="sayfa-yigin ozet-ekran">
      <div className="ozet-ust-kontroller yazdirma-gizli">
        <div className="sayfa-ust">
          <div>
            <Link
              to={ogrenciGorunumu ? '/gelisim' : `/ogrenci/${ogrenci.id}`}
              className="geri-baglantisi"
            >
              {ogrenciGorunumu ? '← Gelişimime dön' : `← ${ogrenci.ad_soyad}`}
            </Link>
            <h1 className="sayfa-baslik">Haftalık özet</h1>
          </div>
          <button
            type="button"
            className="dugme dugme--ana dugme--kucuk"
            onClick={() => window.print()}
          >
            Yazdır / PDF
          </button>
        </div>

        <section className="optik-kagit bolum-kutu" aria-label="Hafta seçimi">
          <div className="hafta-gezgin">
            <button
              type="button"
              className="dugme dugme--ikincil dugme--kucuk"
              onClick={() => haftaSec(gunEkle(haftaBasi, -7))}
              aria-label="Önceki hafta"
            >
              ← Önceki hafta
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
              disabled={sonrakiDevreDisi}
              onClick={() => haftaSec(gunEkle(haftaBasi, 7))}
              aria-label="Sonraki hafta"
            >
              Sonraki hafta →
            </button>
          </div>
          {kartlarVar && (
            <button type="button" className="dugme dugme--ana ozet-kartlar-dugme" onClick={() => setKartlarAcik(true)}>
              Haftanı kartlarla izle
            </button>
          )}
        </section>
      </div>

      {kartlarAcik && (
        <HaftaHikayesi
          hafta={haftaOzetiKur({
            ogrenci, pazartesi: haftaBasi, simdi, kayitlar, dersler, gorevler, donutler,
            adBul: kisi => profilMap.get(kisi) ?? null,
          })}
          onKapat={() => setKartlarAcik(false)}
        />
      )}

      {!ogrenciGorunumu && (
        <UyariListesi
          baslik="Bugünkü uyarılar"
          liste={uyariListesi}
          hata={analizHatasi}
          bilgiYok={uyariBilgiYok}
          sinifAdi="yazdirma-gizli"
        />
      )}

      <article className="optik-kagit ozet-sayfa" aria-label="Haftalık özet sayfası">
        <header className="ozet-sayfa__baslik">
          <div>
            <p className="ozet-sayfa__ust-etiket">LGS Koçluk · Haftalık Özet</p>
            <h2 className="ozet-sayfa__ad">{ogrenci.ad_soyad}</h2>
            <p className="ozet-sayfa__meta">
              {kocAdi ? `Koç: ${kocAdi}` : 'Koç atanmamış'}
            </p>
          </div>
          <div className="ozet-sayfa__tarih-kutu sayisal">
            <span className="ozet-sayfa__aralik">{haftaAraligiMetni(haftaBasi)}</span>
            {goreceEtiket && <span className="ozet-sayfa__etiket yazdirma-gizli">{goreceEtiket}</span>}
          </div>
        </header>

        <section className="ozet-bolum" aria-label="Haftalık toplamlar">
          <div className="ozet-serit ozet-serit--dort">
            <div className="ozet-kutu">
              <span className="ozet-kutu__etiket">Soru</span>
              <span className="ozet-kutu__deger sayisal">{buToplam.soru}</span>
              <span className="ozet-kutu__onceki sayisal">
                Önceki hafta: {oncekiToplam.soru}
              </span>
            </div>
            <div className="ozet-kutu">
              <span className="ozet-kutu__etiket">Süre</span>
              <span className="ozet-kutu__deger sayisal">{sureBicimle(buToplam.dk)}</span>
              <span className="ozet-kutu__onceki sayisal">
                Önceki hafta: {sureBicimle(oncekiToplam.dk)}
              </span>
            </div>
            <div className="ozet-kutu">
              <span className="ozet-kutu__etiket">Çalışılan gün</span>
              <span className="ozet-kutu__deger sayisal">{buToplam.gun} / 7</span>
              <span className="ozet-kutu__onceki sayisal">
                Önceki hafta: {oncekiToplam.gun} / 7
              </span>
            </div>
            <div className="ozet-kutu">
              <span className="ozet-kutu__etiket">Doğruluk</span>
              <span className="ozet-kutu__deger sayisal">
                {buToplam.soru > 0 ? `%${yuzde(buToplam.dogru, buToplam.soru)}` : '-'}
              </span>
              <span className="ozet-kutu__onceki sayisal">
                Önceki hafta:{' '}
                {oncekiToplam.soru > 0
                  ? `%${yuzde(oncekiToplam.dogru, oncekiToplam.soru)}`
                  : '-'}
              </span>
            </div>
          </div>
        </section>

        <section className="ozet-bolum" aria-labelledby="ozet-ders-baslik">
          <h3 id="ozet-ders-baslik" className="ozet-bolum__baslik">
            Derslere göre çalışma
          </h3>
          <div className="tablo-sarici">
            <table className="tablo ozet-tablo">
              <thead>
                <tr>
                  <th scope="col">Ders</th>
                  <th scope="col" className="tablo__sayi">
                    Soru
                  </th>
                  <th scope="col" className="tablo__sayi">
                    Doğru
                  </th>
                  <th scope="col" className="tablo__sayi">
                    Doğruluk
                  </th>
                  <th scope="col" className="tablo__sayi">
                    Süre
                  </th>
                </tr>
              </thead>
              <tbody>
                {dersOzetleri.map(d => (
                  <tr key={d.ders.id}>
                    <td title={d.ders.ad}>{kisaDersAdi(d.ders)}</td>
                    <td className="tablo__sayi sayisal">{d.soru}</td>
                    <td className="tablo__sayi sayisal">{d.dogru}</td>
                    <td className="tablo__sayi sayisal">
                      {d.soru > 0 ? `%${yuzde(d.dogru, d.soru)}` : '-'}
                    </td>
                    <td className="tablo__sayi sayisal">
                      {d.dk > 0 ? sureBicimle(d.dk) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ozet-bolum" aria-labelledby="ozet-gorev-baslik">
          <div className="ozet-bolum__ust">
            <h3 id="ozet-gorev-baslik" className="ozet-bolum__baslik">
              Haftanın görevleri
            </h3>
            <span className="ikincil-yazi sayisal">
              {bitenGorevSayisi} / {gorevler.length} bitti
            </span>
          </div>
          {gorevler.length === 0 ? (
            <p className="ikincil-yazi">Bu hafta için görev yok.</p>
          ) : (
            <ul className="ozet-liste">
              {gorevler.map(g => {
                const ders = g.ders_id ? dersMap.get(g.ders_id) : undefined
                const bitti = g.tamamlandi !== null
                return (
                  <li key={g.id} className="ozet-liste-oge">
                    <span className="ozet-liste-oge__durum">
                      {bitti ? 'Bitti' : 'Bekliyor'}
                    </span>
                    <span className="ozet-liste-oge__govde">
                      <strong>{g.baslik}</strong>
                      {ders ? ` (${kisaDersAdi(ders)})` : ''}
                    </span>
                    <span className="ozet-liste-oge__yan sayisal">
                      {tarihKisaYil(g.tarih)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="ozet-bolum" aria-labelledby="ozet-deneme-baslik">
          <h3 id="ozet-deneme-baslik" className="ozet-bolum__baslik">
            Denemeler
          </h3>
          {haftaDenemeleri.length === 0 ? (
            <p className="ikincil-yazi">Bu hafta deneme kaydı yok.</p>
          ) : (
            <div className="tablo-sarici">
              <table className="tablo ozet-tablo">
                <thead>
                  <tr>
                    <th scope="col">Tarih</th>
                    <th scope="col">Deneme</th>
                    <th scope="col" className="tablo__sayi">
                      Toplam net
                    </th>
                    <th scope="col" className="tablo__sayi">
                      Ağırlıklı net
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {haftaDenemeleri.map(d => {
                    const net = netHesapla(d.sonuclar)
                    const ag = agirlikliNet(d.sonuclar, dersler)
                    return (
                      <tr key={d.id}>
                        <td className="sayisal">{tarihKisaYil(d.tarih)}</td>
                        <td>{d.ad}</td>
                        <td className="tablo__sayi sayisal">{netMetni(net)}</td>
                        <td className="tablo__sayi sayisal">
                          {ag ? `${netMetni(ag.net)} / ${ag.enCok}` : 'Branş'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="ozet-ikili-bolum">
          <section className="ozet-bolum" aria-labelledby="ozet-kitap-baslik">
            <h3 id="ozet-kitap-baslik" className="ozet-bolum__baslik">
              Bitirilen kitaplar
            </h3>
            {bitirilenKitaplar.length === 0 ? (
              <p className="ikincil-yazi">Bu hafta bitirilen kitap yok.</p>
            ) : (
              <ul className="ozet-liste">
                {bitirilenKitaplar.map(k => {
                  const ders = k.ders_id ? dersMap.get(k.ders_id) : undefined
                  return (
                    <li key={k.id} className="ozet-liste-oge">
                      <span className="ozet-liste-oge__govde">
                        <strong>{k.ad}</strong>
                        {ders ? ` (${kisaDersAdi(ders)})` : ''}
                      </span>
                      <span className="ozet-liste-oge__yan sayisal">
                        {k.biten} {birimEtiketi(k.birim)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="ozet-bolum" aria-labelledby="ozet-not-baslik">
            <h3 id="ozet-not-baslik" className="ozet-bolum__baslik">
              Koç notları
            </h3>
            {haftaNotlari.length === 0 ? (
              <p className="ikincil-yazi">Bu hafta koç notu yok.</p>
            ) : (
              <ul className="ozet-not-listesi">
                {haftaNotlari.map(n => {
                  const yazan = n.yazan_id
                    ? (profilMap.get(n.yazan_id) ?? 'Koç')
                    : 'Koç'
                  const tarih = tarihKisaYil(bugun(new Date(n.olusturma)))
                  return (
                    <li key={n.id} className="ozet-not-oge">
                      <span className="ozet-not-oge__ust sayisal">
                        {yazan} · {tarih}
                      </span>
                      <p className="ozet-not-oge__metin">{n.metin}</p>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        <section className="ozet-bolum ozet-el-notu" aria-label="Koç notu el yazısı alanı">
          <h3 className="ozet-bolum__baslik">Koç notu</h3>
          <div className="ozet-bos-satirlar" aria-hidden="true">
            <span className="ozet-bos-satir" />
            <span className="ozet-bos-satir" />
            <span className="ozet-bos-satir" />
          </div>
        </section>
      </article>
    </div>
  )
}
