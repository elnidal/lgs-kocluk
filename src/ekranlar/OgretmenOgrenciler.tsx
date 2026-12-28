import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BosDurum, HataKutusu, Yukleniyor } from '../parcalar/Durumlar'
import { OptikHafta } from '../parcalar/OptikHafta'
import { bugun } from '../tarih'
import type { OgrenciOzet, Profil } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, kisaTarih, sureBicimle, uyariDurumu } from '../yardimcilar'

export function OgretmenOgrenciler() {
  const { veri, profil } = useOturum()
  const [searchParams, setSearchParams] = useSearchParams()

  const sekme = searchParams.get('gorunum') === 'tumu' ? 'tumu' : 'benim'
  const [kocFiltre, setKocFiltre] = useState<string>('hepsi')
  const [arama, setArama] = useState<string>('')

  const [ozetler, setOzetler] = useState<OgrenciOzet[]>([])
  const [profiller, setProfiller] = useState<Profil[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [hata, setHata] = useState<string | null>(null)

  const simdi = bugun()

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    setHata(null)
    try {
      const [o, p] = await Promise.all([veri.ogrenciOzetleri(), veri.profiller()])
      setOzetler(o)
      setProfiller(p)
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

  const sirali = [...suzulen]
    .map(o => ({ ozet: o, uyari: uyariDurumu(o.son_kayit, simdi) }))
    .sort((a, b) => {
      if (a.uyari.oncelik !== b.uyari.oncelik) return a.uyari.oncelik - b.uyari.oncelik
      if (a.uyari.seviye !== 'normal' && a.uyari.sessizGun !== b.uyari.sessizGun) {
        return b.uyari.sessizGun - a.uyari.sessizGun
      }
      return a.ozet.ad_soyad.localeCompare(b.ozet.ad_soyad, 'tr')
    })

  const uyariSayisi = sirali.filter(x => x.uyari.seviye !== 'normal').length

  return (
    <div className="sayfa-yigin">
      <section className="sayfa-ust">
        <div>
          <h1 className="sayfa-baslik">Öğrenciler</h1>
          <p className="ikincil-yazi sayisal">
            {sirali.length} öğrenci
            {uyariSayisi > 0 ? ` · ${uyariSayisi} öğrencide kayıt aksaması var` : ''}
          </p>
        </div>
      </section>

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

      {sirali.length === 0 ? (
        sekme === 'benim' ? (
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
          {sirali.map(({ ozet, uyari }) => {
            const kocAdi = ozet.koc_id ? kocMap.get(ozet.koc_id) : null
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
