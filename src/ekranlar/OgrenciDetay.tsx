import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { uyarilar } from '../analiz'
import type { Uyari } from '../analiz'
import { DenemeCizelgesi } from '../parcalar/DenemeCizelgesi'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { Gelisim } from '../parcalar/Gelisim'
import { KayitSatiri } from '../parcalar/KayitSatiri'
import { KitapKarti } from '../parcalar/KitapKarti'
import { KocMesajKutusu } from '../parcalar/KocMesajKutusu'
import { OgrenciProgramSekmesi } from '../parcalar/OgrenciProgramSekmesi'
import { OptikHafta } from '../parcalar/OptikHafta'
import { UyariListesi } from '../parcalar/UyariListesi'
import { bugun, gunEkle } from '../tarih'
import type {
  AnalizGirdisi,
  Deneme,
  Ders,
  GunlukRutin,
  Hedef,
  Kayit,
  Kaynak,
  Konu,
  OgrenciOzet,
  Profil,
} from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  hataMetni,
  hedefBosMu,
  kisaDersAdi,
  puanBicimle,
  sureBicimle,
  tarihBasligi,
  uyariDurumu,
} from '../yardimcilar'

type DetayBolumu = 'durum' | 'program' | 'denemeler' | 'kitaplar' | 'gelisim'

export function OgrenciDetay() {
  const { veri } = useOturum()
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const hamBolum = searchParams.get('bolum')
  const bolum: DetayBolumu =
    hamBolum === 'program' ||
    hamBolum === 'denemeler' ||
    hamBolum === 'kitaplar' ||
    hamBolum === 'gelisim'
      ? hamBolum
      : 'durum'

  const [ogrenci, setOgrenci] = useState<Profil | null>(null)
  const [profiller, setProfiller] = useState<Profil[]>([])
  const [kocAdi, setKocAdi] = useState<string | null>(null)
  const [ozet, setOzet] = useState<OgrenciOzet | null>(null)
  const [analiz, setAnaliz] = useState<AnalizGirdisi | null>(null)
  const [analizHatasi, setAnalizHatasi] = useState(false)
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [kaynaklar, setKaynaklar] = useState<Kaynak[]>([])
  const [denemeler, setDenemeler] = useState<Deneme[]>([])
  const [denemeHatasi, setDenemeHatasi] = useState<string | null>(null)
  const [kayitlar, setKayitlar] = useState<Kayit[]>([])
  const [hedef, setHedef] = useState<Hedef | null>(null)
  const [hedefHatasi, setHedefHatasi] = useState(false)
  const [rutinler, setRutinler] = useState<GunlukRutin[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const simdi = bugun()
  const baslangic = gunEkle(simdi, -29)

  const yukle = useCallback(async () => {
    if (!id) {
      setOgrenci(null)
      setYukleniyor(false)
      return
    }
    setYukleniyor(true)
    setHata(null)
    try {
      const [prf, ozetler, d, k, ky, ka, hedefSonuc, denemeSonuc, analizSonuc, rutinSonuc] = await Promise.all([
        veri.profiller(),
        veri.ogrenciOzetleri(),
        veri.dersler(),
        veri.konular(),
        veri.kaynaklar(id),
        veri.kayitlar(id, baslangic),
        veri.hedef(id).then(
          veriHedef => ({ ok: true as const, veri: veriHedef }),
          () => ({ ok: false as const, veri: null }),
        ),
        veri.denemeler(id).then(
          liste => ({ ok: true as const, veri: liste, hata: null }),
          err => ({ ok: false as const, veri: [] as Deneme[], hata: hataMetni(err, 'Denemeler yüklenemedi.') }),
        ),
        veri.analizler().then(
          liste => ({ ok: true as const, veri: liste.find(a => a.ogrenci_id === id) ?? null }),
          () => ({ ok: false as const, veri: null }),
        ),
        veri.rutinler(id, gunEkle(simdi, -6)).catch(() => [] as GunlukRutin[]),
      ])
      const bulunan = prf.find(p => p.id === id && p.rol === 'ogrenci') ?? null
      setProfiller(prf)
      setOgrenci(bulunan)
      if (bulunan?.koc_id) {
        const koc = prf.find(p => p.id === bulunan.koc_id)
        setKocAdi(koc ? koc.ad_soyad : null)
      } else {
        setKocAdi(null)
      }
      setOzet(ozetler.find(o => o.ogrenci_id === id) ?? null)
      setAnaliz(analizSonuc.veri)
      setAnalizHatasi(!analizSonuc.ok)
      setDersler(d)
      setKonular(k)
      setKaynaklar(ky)
      setKayitlar(ka)
      setHedef(hedefSonuc.veri)
      setHedefHatasi(!hedefSonuc.ok)
      setDenemeler(denemeSonuc.veri)
      setDenemeHatasi(denemeSonuc.ok ? null : denemeSonuc.hata)
      setRutinler(rutinSonuc)
    } catch (err) {
      setHata(hataMetni(err, 'Öğrenci bilgileri yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri, id, baslangic])

  useEffect(() => {
    void yukle()
  }, [yukle])

  if (yukleniyor) return <Yukleniyor metin="Öğrenci sayfası yükleniyor..." />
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

  const dersMap = new Map(dersler.map(d => [d.id, d.ad]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const kaynakMap = new Map(kaynaklar.map(k => [k.id, k.ad]))

  const sonKayit = ozet?.son_kayit ?? (kayitlar[0]?.tarih ?? null)
  const uyari = uyariDurumu(sonKayit, simdi)
  let uyariListesi: Uyari[] = []
  let uyariBilgiYok: string | null = null
  if (!analizHatasi) {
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
  const haftaSiniri = gunEkle(simdi, -7)
  const haftaGunleri =
    ozet?.gunler ??
    Array.from(new Set(kayitlar.filter(k => k.tarih > haftaSiniri).map(k => k.tarih)))

  const toplamDogru = kayitlar.reduce((t, k) => t + k.dogru, 0)
  const toplamYanlis = kayitlar.reduce((t, k) => t + k.yanlis, 0)
  const toplamBos = kayitlar.reduce((t, k) => t + k.bos, 0)
  const toplamSoru = toplamDogru + toplamYanlis + toplamBos
  const toplamDk = kayitlar.reduce((t, k) => t + k.sure_dk, 0)
  const aktifGunSayisi = new Set(kayitlar.map(k => k.tarih)).size
  const genelDogruluk =
    toplamSoru > 0 ? `%${Math.round((toplamDogru / toplamSoru) * 100)}` : '—'

  const dersOzeti = dersler.map(d => {
    const dersKayitlari = kayitlar.filter(k => k.ders_id === d.id)
    const dogru = dersKayitlari.reduce((t, k) => t + k.dogru, 0)
    const soru = dersKayitlari.reduce((t, k) => t + k.dogru + k.yanlis + k.bos, 0)
    const sure = dersKayitlari.reduce((t, k) => t + k.sure_dk, 0)
    const dogruluk = soru > 0 ? `%${Math.round((dogru / soru) * 100)}` : '—'
    return { ders: d, soru, sure, dogruluk }
  })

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
          <Link to="/ogrenciler" className="geri-baglantisi">
            ← Öğrencilere dön
          </Link>
          <div className="baslik-satiri">
            <h1 className="sayfa-baslik">{ogrenci.ad_soyad}</h1>
            {!ogrenci.aktif && <span className="rozet rozet--notr">Kapalı hesap</span>}
            {uyari.seviye === 'kirmizi' && (
              <span className="rozet rozet--kirmizi">{uyari.metin}</span>
            )}
            {uyari.seviye === 'sari' && (
              <span className="rozet rozet--sari">{uyari.metin}</span>
            )}
          </div>
          <p className="ikincil-yazi">
            {kocAdi ? `Koç: ${kocAdi}` : 'Koç atanmamış'} · @{ogrenci.kullanici_adi}
          </p>
        </div>
        <Link to={`/ogrenci/${ogrenci.id}/ozet`} className="dugme dugme--ikincil dugme--kucuk">
          Haftalık özet
        </Link>
      </section>

      <div className="sekme-cubugu sekme-cubugu--bes" role="tablist" aria-label="Öğrenci sayfası bölümleri">
        <button
          type="button"
          role="tab"
          aria-selected={bolum === 'durum'}
          className={bolum === 'durum' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => setSearchParams({})}
        >
          Durum
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bolum === 'program'}
          className={bolum === 'program' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => setSearchParams({ bolum: 'program' })}
        >
          Program
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bolum === 'denemeler'}
          className={bolum === 'denemeler' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => setSearchParams({ bolum: 'denemeler' })}
        >
          Denemeler
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bolum === 'kitaplar'}
          className={bolum === 'kitaplar' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => setSearchParams({ bolum: 'kitaplar' })}
        >
          Kitaplar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={bolum === 'gelisim'}
          className={bolum === 'gelisim' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => setSearchParams({ bolum: 'gelisim' })}
        >
          Gelişim
        </button>
      </div>

      {bolum === 'gelisim' ? (
        <Gelisim ogrenciId={ogrenci.id} />
      ) : bolum === 'program' ? (
        <OgrenciProgramSekmesi
          key={ogrenci.id}
          ogrenci={ogrenci}
          dersler={dersler}
          konular={konular}
          profiller={profiller}
        />
      ) : bolum === 'denemeler' ? (
        denemeHatasi ? (
          <HataKutusu ileti={denemeHatasi} tekrarDene={() => void yukle()} />
        ) : (
          <DenemeCizelgesi
            denemeler={denemeler}
            dersler={dersler}
            saltOkunur
            bosAciklama="Öğrenci deneme sonucu girdiğinde çizelge burada görünecek."
          />
        )
      ) : bolum === 'kitaplar' ? (
        kaynaklar.length === 0 ? (
          <BosDurum
            baslik="Henüz kitap kaydı yok."
            aciklama="Öğrenci kitap eklediğinde ilerlemesi burada görünecek."
          />
        ) : (
          <div className="sayfa-yigin">
            {(() => {
              const devamEdenler = kaynaklar.filter(k => k.bitis === null)
              const bitenler = kaynaklar
                .filter(k => k.bitis !== null)
                .sort(
                  (a, b) =>
                    (b.bitis ?? '').localeCompare(a.bitis ?? '') ||
                    a.ad.localeCompare(b.ad, 'tr'),
                )
              return (
                <>
                  <section className="bolum" aria-labelledby="detay-devam-kitaplar">
                    <div className="bolum-ust">
                      <h2 id="detay-devam-kitaplar" className="bolum-baslik">
                        Devam edenler
                      </h2>
                      <span className="ikincil-yazi sayisal">{devamEdenler.length} kitap</span>
                    </div>
                    {devamEdenler.length === 0 ? (
                      <div className="gorev-bos-satir">
                        <p className="ikincil-yazi">Devam eden kitap yok.</p>
                      </div>
                    ) : (
                      <div className="kitap-listesi">
                        {devamEdenler.map(k => (
                          <KitapKarti
                            key={k.id}
                            kaynak={k}
                            dersler={dersler}
                            saltOkunur
                          />
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="bolum" aria-labelledby="detay-biten-kitaplar">
                    <div className="bolum-ust">
                      <h2 id="detay-biten-kitaplar" className="bolum-baslik">
                        Bitenler
                      </h2>
                      <span className="ikincil-yazi sayisal">{bitenler.length} kitap</span>
                    </div>
                    {bitenler.length === 0 ? (
                      <div className="gorev-bos-satir">
                        <p className="ikincil-yazi">Henüz bitmiş kitap yok.</p>
                      </div>
                    ) : (
                      <div className="kitap-listesi">
                        {bitenler.map(k => (
                          <KitapKarti
                            key={k.id}
                            kaynak={k}
                            dersler={dersler}
                            saltOkunur
                          />
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )
            })()}
          </div>
        )
      ) : (
        <>
          <UyariListesi
            liste={uyariListesi}
            hata={analizHatasi}
            bilgiYok={uyariBilgiYok}
          />

          <KocMesajKutusu
            ogrenci={ogrenci}
            profiller={profiller}
            simdi={simdi}
          />

          <section className="optik-kagit bolum-kutu" aria-label="Son 30 gün toplamları">
        <div className="optik-bolum-ust">
          <h2 className="bolum-baslik">Son 7 gün</h2>
          <span className="ikincil-yazi sayisal">{haftaGunleri.length} / 7 gün</span>
        </div>
        <OptikHafta gunler={haftaGunleri} referansTarih={simdi} />

        <h2 className="bolum-baslik bolum-baslik--ara">Son 30 gün toplamları</h2>
        <div className="ozet-serit ozet-serit--dort">
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{toplamSoru}</span>
            <span className="ozet-kutu__etiket">Soru</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{sureBicimle(toplamDk)}</span>
            <span className="ozet-kutu__etiket">Süre</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{aktifGunSayisi}</span>
            <span className="ozet-kutu__etiket">Çalışılan gün</span>
          </div>
          <div className="ozet-kutu">
            <span className="ozet-kutu__deger sayisal">{genelDogruluk}</span>
            <span className="ozet-kutu__etiket">Doğruluk</span>
          </div>
        </div>
      </section>

      <section className="optik-kagit bolum-kutu hedef-kart" aria-labelledby="ogrenci-hedef-baslik">
        <h2 id="ogrenci-hedef-baslik" className="bolum-baslik">
          Hedefi
        </h2>
        {hedefHatasi ? (
          <p className="ikincil-yazi">Hedef bilgisi yüklenemedi.</p>
        ) : hedefBosMu(hedef) ? (
          <p className="ikincil-yazi">Henüz hedef yazmamış.</p>
        ) : (
          <>
            {hedef?.hayal?.trim() && (
              <div className="hedef-blok">
                <span className="hedef-etiket">Hayali</span>
                <p className="hedef-hayal hedef-hayal--kucuk">{hedef.hayal}</p>
              </div>
            )}
            {(hedef?.lise?.trim() || (hedef?.puan !== null && hedef?.puan !== undefined)) && (
              <div
                className={
                  Boolean(hedef?.lise?.trim()) &&
                  hedef?.puan !== null &&
                  hedef?.puan !== undefined
                    ? 'hedef-meta hedef-meta--iki'
                    : 'hedef-meta'
                }
              >
                {hedef?.lise?.trim() && (
                  <div className="ozet-kutu">
                    <span className="ozet-kutu__etiket">İstediği lise</span>
                    <span className="hedef-deger">{hedef.lise}</span>
                  </div>
                )}
                {hedef?.puan !== null && hedef?.puan !== undefined && (
                  <div className="ozet-kutu">
                    <span className="ozet-kutu__etiket">Hedef puanı</span>
                    <span className="hedef-deger hedef-deger--puan sayisal">
                      {puanBicimle(hedef.puan)}
                    </span>
                  </div>
                )}
              </div>
            )}
            {hedef?.soz?.trim() && (
              <div className="hedef-blok">
                <span className="hedef-etiket">Kendine sözü</span>
                <p className="hedef-soz">{hedef.soz}</p>
              </div>
            )}
          </>
        )}
      </section>

      <section className="optik-kagit bolum-kutu" aria-labelledby="ders-tablo-baslik">
        <h2 id="ders-tablo-baslik" className="bolum-baslik">
          Derslere göre son 30 gün
        </h2>
        <div className="tablo-sarici">
          <table className="tablo">
            <thead>
              <tr>
                <th scope="col">Ders</th>
                <th scope="col" className="tablo__sayi">
                  Soru
                </th>
                <th scope="col" className="tablo__sayi">
                  Süre
                </th>
                <th scope="col" className="tablo__sayi">
                  Doğruluk
                </th>
              </tr>
            </thead>
            <tbody>
              {dersOzeti.map(({ ders, soru, sure, dogruluk }) => (
                <tr key={ders.id}>
                  <td title={ders.ad}>{kisaDersAdi(ders)}</td>
                  <td className="tablo__sayi sayisal">{soru}</td>
                  <td className="tablo__sayi sayisal">{sure > 0 ? sureBicimle(sure) : '—'}</td>
                  <td className="tablo__sayi sayisal">{dogruluk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {rutinler.length > 0 && (
        <section className="optik-kagit bolum-kutu" aria-labelledby="detay-rutin-baslik">
          <div className="bolum-ust">
            <h2 id="detay-rutin-baslik" className="bolum-baslik">
              Son 7 gün rutin takibi
            </h2>
            <span className="ikincil-yazi sayisal">
              Ort. kitap {Math.round(rutinler.reduce((t, r) => t + r.kitap_dk, 0) / rutinler.length)} dk ·
              Ort. ekran {Math.round(rutinler.reduce((t, r) => t + r.ekran_dk, 0) / rutinler.length)} dk
            </span>
          </div>
          <div className="rutin-ozet-listesi">
            {rutinler.map(r => (
              <div key={r.tarih} className="rutin-ozet-satir">
                <span className="rutin-ozet-satir__tarih">{tarihBasligi(r.tarih, simdi)}</span>
                <span className="sayisal">
                  Kitap {r.kitap_dk} dk · Ekran {r.ekran_dk} dk
                  {r.uyku_saati ? ` · Uyku ${r.uyku_saati}` : ''}
                </span>
                {r.zorlayan && <span className="ikincil-yazi">Zorlayan: {r.zorlayan}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bolum" aria-labelledby="detay-kayitlar-baslik">
        <div className="bolum-ust">
          <h2 id="detay-kayitlar-baslik" className="bolum-baslik">
            Son 30 gün kayıtları
          </h2>
          <span className="ikincil-yazi sayisal">{kayitlar.length} kayıt</span>
        </div>

        {tarihListesi.length === 0 ? (
          <BosDurum baslik="Son 30 günde çalışma kaydı yok." />
        ) : (
          <div className="gun-gruplari">
            {tarihListesi.map(gun => {
              const gunKayitlari = gruplar.get(gun) ?? []
              const gunSoru = gunKayitlari.reduce(
                (t, k) => t + k.dogru + k.yanlis + k.bos,
                0,
              )
              const gunDk = gunKayitlari.reduce((t, k) => t + k.sure_dk, 0)
              return (
                <section key={gun} className="gun-grubu" aria-label={tarihBasligi(gun, simdi)}>
                  <div className="gun-grubu__baslik">
                    <h3 className="gun-grubu__tarih">{tarihBasligi(gun, simdi)}</h3>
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
                        saltOkunur
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </section>
        </>
      )}
    </div>
  )
}
