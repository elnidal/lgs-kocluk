import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { uyarilar } from '../analiz'
import type { Uyari } from '../analiz'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { OptikHafta } from '../parcalar/OptikHafta'
import { bugun } from '../tarih'
import type { AnalizGirdisi, Ders, Konu, OgrenciOzet, Profil } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, kisaTarih, sureBicimle, uyariDurumu } from '../yardimcilar'

export function OgretmenOgrenciler() {
  const { veri, profil } = useOturum()
  const [searchParams, setSearchParams] = useSearchParams()

  const sekme = searchParams.get('gorunum') === 'tumu' ? 'tumu' : 'benim'
  const [kocFiltre, setKocFiltre] = useState<string>('hepsi')
  const [durumFiltre, setDurumFiltre] = useState<'tumu' | 'acil' | 'kayitYok' | 'uyarili'>('tumu')
  const [arama, setArama] = useState<string>('')

  const [ozetler, setOzetler] = useState<OgrenciOzet[]>([])
  const [profiller, setProfiller] = useState<Profil[]>([])
  const [analizler, setAnalizler] = useState<AnalizGirdisi[]>([])
  const [dersler, setDersler] = useState<Ders[]>([])
  const [konular, setKonular] = useState<Konu[]>([])
  const [analizHatasi, setAnalizHatasi] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const simdi = bugun()

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)
    try {
      const [o, p, analizSonuc] = await Promise.all([
        veri.ogrenciOzetleri(),
        veri.profiller(),
        Promise.all([veri.analizler(), veri.dersler(), veri.konular()]).then(
          ([a, d, k]) => ({ ok: true as const, analizler: a, dersler: d, konular: k }),
          () => ({
            ok: false as const,
            analizler: [] as AnalizGirdisi[],
            dersler: [] as Ders[],
            konular: [] as Konu[],
          }),
        ),
      ])
      setOzetler(o)
      setProfiller(p)
      setAnalizler(analizSonuc.analizler)
      setDersler(analizSonuc.dersler)
      setKonular(analizSonuc.konular)
      setAnalizHatasi(!analizSonuc.ok)
    } catch (err) {
      setHata(hataMetni(err, 'Öğrenci listesi yüklenemedi.'))
    } finally {
      setYukleniyor(false)
    }
  }, [veri])

  useEffect(() => {
    void yukle()
  }, [yukle])

  function sekmeSec(hedef: 'benim' | 'tumu') {
    if (hedef === 'tumu') {
      setSearchParams({ gorunum: 'tumu' })
    } else {
      setSearchParams({})
    }
  }

  if (yukleniyor) return <Yukleniyor metin="Öğrenciler yükleniyor..." />
  if (hata) return <HataKutusu ileti={hata} tekrarDene={() => void yukle()} />

  const koclar = profiller
    .filter(p => p.rol === 'ogretmen' || p.rol === 'yonetici')
    .sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))
  const kocMap = new Map(koclar.map(k => [k.id, k.ad_soyad]))

  const benimSayisi = ozetler.filter(o => o.koc_id === profil?.id).length
  const aramaKucuk = arama.trim().toLocaleLowerCase('tr')

  const suzulen = ozetler.filter(o => {
    if (sekme === 'benim') {
      return o.koc_id === profil?.id
    }
    if (kocFiltre === 'kocsuz' && o.koc_id !== null) return false
    if (kocFiltre !== 'hepsi' && kocFiltre !== 'kocsuz' && o.koc_id !== kocFiltre) {
      return false
    }
    if (aramaKucuk && !o.ad_soyad.toLocaleLowerCase('tr').includes(aramaKucuk)) {
      return false
    }
    return true
  })

  const analizMap = new Map(analizler.map(a => [a.ogrenci_id, a]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))

  const sirali = [...suzulen]
    .map(o => {
      const uyari = uyariDurumu(o.son_kayit, simdi)
      const a = analizMap.get(o.ogrenci_id)
      const tumUyarilar: Uyari[] =
        !analizHatasi && a
          ? uyarilar(o, a, dersler, konuId => konuMap.get(konuId) ?? 'Konu', simdi)
          : []
      const digerUyarilar = tumUyarilar.filter(u => u.tur !== 'sessizlik')
      const kirmiziVar = analizHatasi
        ? uyari.seviye === 'kirmizi'
        : tumUyarilar.some(u => u.seviye === 'kirmizi')
      const uyariSayisi = analizHatasi
        ? uyari.seviye === 'normal'
          ? 0
          : 1
        : tumUyarilar.length
      return { ozet: o, uyari, digerUyarilar, kirmiziVar, uyariSayisi }
    })
    .sort((a, b) => {
      const aKirmizi = a.kirmiziVar ? 0 : 1
      const bKirmizi = b.kirmiziVar ? 0 : 1
      if (aKirmizi !== bKirmizi) return aKirmizi - bKirmizi
      if (a.uyariSayisi !== b.uyariSayisi) return b.uyariSayisi - a.uyariSayisi
      return a.ozet.ad_soyad.localeCompare(b.ozet.ad_soyad, 'tr')
    })

  const uyariSayisi = sirali.filter(x => x.uyariSayisi > 0).length
  const acilSayisi = sirali.filter(x => x.kirmiziVar).length
  const bugunKayitYokSayisi = sirali.filter(x => x.ozet.son_kayit !== simdi).length
  const bugunCalisanSayisi = sirali.length - bugunKayitYokSayisi
  const toplamHaftaSoru = sirali.reduce((t, x) => t + x.ozet.hafta_soru, 0)
  const toplamHaftaDk = sirali.reduce((t, x) => t + x.ozet.hafta_dk, 0)

  const gosterilen = sirali.filter(x => {
    if (durumFiltre === 'acil') return x.kirmiziVar
    if (durumFiltre === 'kayitYok') return x.ozet.son_kayit !== simdi
    if (durumFiltre === 'uyarili') return x.uyariSayisi > 0
    return true
  })

  function excelIndir() {
    const kacis = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
    const baslik = [
      'Öğrenci',
      'Koç',
      'Son 7 Gün Soru',
      'Son 7 Gün Süre (dk)',
      'Aktif Gün (7)',
      'Görev Biten',
      'Görev Toplam',
      'Son Kayıt',
      'Durum',
    ]
    const satirlar = gosterilen.map(({ ozet, uyari, digerUyarilar }) => {
      const kocAdi = ozet.koc_id ? (kocMap.get(ozet.koc_id) ?? '') : ''
      const durumlar = [
        uyari.seviye !== 'normal' ? uyari.metin : '',
        ...digerUyarilar.map(u => u.baslik),
      ]
        .filter(Boolean)
        .join(' | ')
      return [
        ozet.ad_soyad,
        kocAdi,
        ozet.hafta_soru,
        ozet.hafta_dk,
        ozet.hafta_gun,
        ozet.hafta_gorev_biten,
        ozet.hafta_gorev,
        ozet.son_kayit ?? 'Yok',
        durumlar || 'Normal',
      ]
        .map(kacis)
        .join(';')
    })
    const icerik = '\uFEFF' + [baslik.map(kacis).join(';'), ...satirlar].join('\r\n')
    const blob = new Blob([icerik], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lgs-kocluk-rapor-${simdi}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Öğrenciler</h1>
          <p className="ikincil-yazi sayisal">
            {sirali.length} öğrenci
            {acilSayisi > 0 ? ` · ${acilSayisi} acil` : ''}
            {!analizHatasi && uyariSayisi > 0 ? ` · ${uyariSayisi} öğrencide uyarı var` : ''}
          </p>
          {analizHatasi && (
            <p className="ikincil-yazi" role="status">
              Uyarılar yüklenemedi.
            </p>
          )}
        </div>
        {gosterilen.length > 0 && (
          <button
            type="button"
            className="dugme dugme--ikincil dugme--kucuk"
            onClick={excelIndir}
          >
            Excel indir (CSV)
          </button>
        )}
      </section>

      {sirali.length > 0 && (
        <section className="kpi-serit" aria-label="Grup özeti">
          <button
            type="button"
            className="kpi-kutu"
            onClick={() => setDurumFiltre(durumFiltre === 'kayitYok' ? 'tumu' : 'kayitYok')}
          >
            <span className="kpi-kutu__etiket">Bugün çalışan</span>
            <strong className="kpi-kutu__deger sayisal">
              {bugunCalisanSayisi} / {sirali.length}
            </strong>
            <span className="ikincil-yazi sayisal">{bugunKayitYokSayisi} kişi henüz girmedi</span>
          </button>
          <button
            type="button"
            className={acilSayisi > 0 ? 'kpi-kutu kpi-kutu--acil' : 'kpi-kutu'}
            onClick={() => setDurumFiltre(durumFiltre === 'acil' ? 'tumu' : 'acil')}
          >
            <span className="kpi-kutu__etiket">Acil takip</span>
            <strong className="kpi-kutu__deger sayisal">{acilSayisi} kişi</strong>
            <span className="ikincil-yazi">Tıklayıp süz</span>
          </button>
          <div className="kpi-kutu">
            <span className="kpi-kutu__etiket">Son 7 gün toplam</span>
            <strong className="kpi-kutu__deger sayisal">{toplamHaftaSoru} soru</strong>
            <span className="ikincil-yazi sayisal">{sureBicimle(toplamHaftaDk)}</span>
          </div>
        </section>
      )}

      <div className="sekme-cubugu" role="tablist" aria-label="Öğrenci listesi görünümü">
        <button
          type="button"
          role="tab"
          aria-selected={sekme === 'benim'}
          className={sekme === 'benim' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => sekmeSec('benim')}
        >
          Öğrencilerim ({benimSayisi})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sekme === 'tumu'}
          className={sekme === 'tumu' ? 'sekme sekme--aktif' : 'sekme'}
          onClick={() => sekmeSec('tumu')}
        >
          Tüm öğrenciler ({ozetler.length})
        </button>
      </div>

      <div className="ders-secici-satir" role="group" aria-label="Durum süzgeci">
        <button
          type="button"
          className={durumFiltre === 'tumu' ? 'ders-hap ders-hap--secili' : 'ders-hap'}
          aria-pressed={durumFiltre === 'tumu'}
          onClick={() => setDurumFiltre('tumu')}
        >
          Tümü ({sirali.length})
        </button>
        <button
          type="button"
          className={durumFiltre === 'acil' ? 'ders-hap ders-hap--secili' : 'ders-hap'}
          aria-pressed={durumFiltre === 'acil'}
          onClick={() => setDurumFiltre('acil')}
        >
          Acil ({acilSayisi})
        </button>
        <button
          type="button"
          className={durumFiltre === 'kayitYok' ? 'ders-hap ders-hap--secili' : 'ders-hap'}
          aria-pressed={durumFiltre === 'kayitYok'}
          onClick={() => setDurumFiltre('kayitYok')}
        >
          Bugün kayıt yok ({bugunKayitYokSayisi})
        </button>
        <button
          type="button"
          className={durumFiltre === 'uyarili' ? 'ders-hap ders-hap--secili' : 'ders-hap'}
          aria-pressed={durumFiltre === 'uyarili'}
          onClick={() => setDurumFiltre('uyarili')}
        >
          Uyarılı ({uyariSayisi})
        </button>
      </div>

      {sekme === 'tumu' && (
        <div className="filtre-satiri">
          <div className="alan filtre-satiri__alan">
            <label htmlFor="ogrenci-ara" className="alan__etiket">
              İsim ara
            </label>
            <input
              id="ogrenci-ara"
              type="search"
              className="girdi"
              value={arama}
              onChange={e => setArama(e.target.value)}
              placeholder="Öğrenci adı yaz..."
            />
          </div>
          <div className="alan filtre-satiri__alan">
            <label htmlFor="koc-suz" className="alan__etiket">
              Koç
            </label>
            <select
              id="koc-suz"
              className="girdi"
              value={kocFiltre}
              onChange={e => setKocFiltre(e.target.value)}
            >
              <option value="hepsi">Tüm koçlar</option>
              {koclar.map(k => (
                <option key={k.id} value={k.id}>
                  {k.ad_soyad}
                </option>
              ))}
              <option value="kocsuz">Koçu atanmamış</option>
            </select>
          </div>
        </div>
      )}

      {gosterilen.length === 0 ? (
        durumFiltre !== 'tumu' ? (
          <BosDurum
            baslik="Bu süzgeçte öğrenci yok."
            aciklama="Harika — seçtiğin durumda bekleyen öğrenci görünmüyor."
            eylem={
              <button
                type="button"
                className="dugme dugme--ikincil"
                onClick={() => setDurumFiltre('tumu')}
              >
                Tümünü göster
              </button>
            }
          />
        ) : sekme === 'benim' ? (
          <BosDurum
            baslik="Sana atanmış öğrenci görünmüyor."
            aciklama="Tüm öğrencileri görmek için diğer sekmeye geçebilirsin."
            eylem={
              <button
                type="button"
                className="dugme dugme--ana"
                onClick={() => sekmeSec('tumu')}
              >
                Tüm öğrencileri gör
              </button>
            }
          />
        ) : (
          <BosDurum
            baslik="Aramana uygun öğrenci bulunamadı."
            aciklama="Arama metnini veya koç seçimini temizleyip tekrar bakabilirsin."
            eylem={
              <button
                type="button"
                className="dugme dugme--ikincil"
                onClick={() => {
                  setArama('')
                  setKocFiltre('hepsi')
                }}
              >
                Süzmeyi temizle
              </button>
            }
          />
        )
      ) : (
        <div className="ogrenci-listesi">
          {gosterilen.map(({ ozet, uyari, digerUyarilar }) => {
            const kocAdi = ozet.koc_id ? kocMap.get(ozet.koc_id) : null
            const gorunenDiger = digerUyarilar.slice(0, 2)
            const kalanDiger = digerUyarilar.length - gorunenDiger.length
            return (
              <Link
                key={ozet.ogrenci_id}
                to={`/ogrenci/${ozet.ogrenci_id}`}
                className="ogrenci-satiri"
              >
                <div className="ogrenci-satiri__kimlik">
                  <div className="ogrenci-satiri__baslik">
                    <span className="ogrenci-satiri__ad">{ozet.ad_soyad}</span>
                    {uyari.seviye === 'kirmizi' && (
                      <span className="rozet rozet--kirmizi">{uyari.metin}</span>
                    )}
                    {uyari.seviye === 'sari' && (
                      <span className="rozet rozet--sari">{uyari.metin}</span>
                    )}
                  </div>
                  {!analizHatasi && gorunenDiger.length > 0 && (
                    <div className="ogrenci-satiri__uyarilar">
                      {gorunenDiger.map((u, idx) => (
                        <span
                          key={`${u.tur}-${idx}`}
                          className={
                            u.seviye === 'kirmizi'
                              ? 'rozet rozet--kirmizi rozet--kucuk'
                              : 'rozet rozet--sari rozet--kucuk'
                          }
                        >
                          {u.baslik}
                        </span>
                      ))}
                      {kalanDiger > 0 && (
                        <span className="rozet rozet--notr rozet--kucuk sayisal">
                          +{kalanDiger}
                        </span>
                      )}
                    </div>
                  )}
                  {sekme === 'tumu' && (
                    <span className="ikincil-yazi">
                      {kocAdi ? `Koç: ${kocAdi}` : 'Koç atanmamış'}
                    </span>
                  )}
                </div>

                <div className="ogrenci-satiri__optik">
                  <OptikHafta gunler={ozet.gunler} kompakt referansTarih={simdi} />
                </div>

                <div className="ogrenci-satiri__sayilar sayisal">
                  <div className="ogrenci-satiri__metrik">
                    <span className="ogrenci-satiri__deger">{ozet.hafta_soru}</span>
                    <span className="ogrenci-satiri__etiket">soru</span>
                  </div>
                  <div className="ogrenci-satiri__metrik">
                    <span className="ogrenci-satiri__deger">{sureBicimle(ozet.hafta_dk)}</span>
                    <span className="ogrenci-satiri__etiket">süre</span>
                  </div>
                  <div className="ogrenci-satiri__metrik">
                    <span className="ogrenci-satiri__deger">
                      {kisaTarih(ozet.son_kayit, simdi)}
                    </span>
                    <span className="ogrenci-satiri__etiket">son kayıt</span>
                  </div>
                  <div className="ogrenci-satiri__metrik">
                    <span className="ogrenci-satiri__deger">
                      {ozet.hafta_gorev > 0
                        ? `görev ${ozet.hafta_gorev_biten} / ${ozet.hafta_gorev}`
                        : 'görev yok'}
                    </span>
                    <span className="ogrenci-satiri__etiket">son 7 gün</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
