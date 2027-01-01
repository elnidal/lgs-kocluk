import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BosDurum, HataKutusu, OnayCubugu, Yukleniyor } from './Durumlar'
import { GorevSatiri } from './GorevSatiri'
import { BaglantiliMetin } from './BaglantiliMetin'
import { TopluGorevFormu } from './TopluGorevFormu'
import { bugun, gunEkle } from '../tarih'
import type { Ders, Donut, Gorev, Konu, Profil, YeniGorev } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import {
  HAFTA_GUN_SECENEKLERI,
  haftaAraligiMetni,
  haftaEtiketi,
  haftaGunleri,
  haftaPazartesi,
  hataMetni,
  isoHaftaGunu,
  offGunAdi,
  zamanMetni,
} from '../yardimcilar'

interface OgrenciProgramSekmesiProps {
  ogrenci: Profil
  dersler: readonly Ders[]
  konular: readonly Konu[]
  profiller: readonly Profil[]
}

type FormHedef =
  | { tip: 'ekle'; gunTarih: string }
  | { tip: 'duzenle'; gorev: Gorev }

type KopyaDurumu = 'bosta' | 'yukleniyor' | 'onay' | 'kopyalaniyor'

const TARIH_DESENI = /^\d{4}-\d{2}-\d{2}$/

export function OgrenciProgramSekmesi({
  ogrenci,
  dersler,
  konular,
  profiller,
}: OgrenciProgramSekmesiProps) {
  const { veri, profil } = useOturum()

  const simdi = bugun()
  const buHaftaBasi = haftaPazartesi(simdi)

  const yazabilir = Boolean(
    profil &&
      (profil.rol === 'yonetici' ||
        (profil.rol === 'ogretmen' && ogrenci.koc_id === profil.id)),
  )

  const [haftaBasi, setHaftaBasi] = useState(buHaftaBasi)
  const [topluAcik, setTopluAcik] = useState(false)
  const [offGun, setOffGun] = useState<number | null>(ogrenci.off_gun)
  const [offKaydediyor, setOffKaydediyor] = useState(false)
  const [offHata, setOffHata] = useState<string | null>(null)
  const [gorevler, setGorevler] = useState<Gorev[]>([])

  useEffect(() => {
    setOffGun(ogrenci.off_gun)
    setOffHata(null)
  }, [ogrenci.id, ogrenci.off_gun])

  async function offGunuKaydet(deger: string) {
    if (!yazabilir || offKaydediyor) return
    const yeniGun = deger ? Number(deger) : null
    setOffKaydediyor(true)
    setOffHata(null)
    try {
      await veri.offGunBelirle(ogrenci.id, yeniGun)
      setOffGun(yeniGun)
    } catch (err) {
      setOffHata(hataMetni(err, 'Off günü kaydedilemedi.'))
    } finally {
      setOffKaydediyor(false)
    }
  }
  const [haftaYukleniyor, setHaftaYukleniyor] = useState(true)
  const [haftaHata, setHaftaHata] = useState<string | null>(null)

  // Görev ekleme / düzenleme formu
  const [formHedef, setFormHedef] = useState<FormHedef | null>(null)
  const [tarih, setTarih] = useState('')
  const [dersIdStr, setDersIdStr] = useState('')
  const [konuIdStr, setKonuIdStr] = useState('')
  const [baslik, setBaslik] = useState('')
  const [baslikElleYazildi, setBaslikElleYazildi] = useState(false)
  const [hedefSoruStr, setHedefSoruStr] = useState('')
  const [hedefDkStr, setHedefDkStr] = useState('')
  const [aciklama, setAciklama] = useState('')
  const [gorevDosya, setGorevDosya] = useState<File | null>(null)
  const [gorevEkYol, setGorevEkYol] = useState<string | null>(null)
  const [seciliOgrenciler, setSeciliOgrenciler] = useState<Set<string>>(() => new Set())
  const [formKaydediyor, setFormKaydediyor] = useState(false)
  const [formHatasi, setFormHatasi] = useState<string | null>(null)
  const [programBilgi, setProgramBilgi] = useState<string | null>(null)

  // Görev silme
  const [silOnayGorevId, setSilOnayGorevId] = useState<number | null>(null)
  const [silinenGorevId, setSilinenGorevId] = useState<number | null>(null)
  const [gorevSilHata, setGorevSilHata] = useState<{ id: number; ileti: string } | null>(null)

  // Geçen haftayı kopyala
  const [kopyaDurumu, setKopyaDurumu] = useState<KopyaDurumu>('bosta')
  const [kopyaAdaylari, setKopyaAdaylari] = useState<Gorev[]>([])
  const [kopyaHatasi, setKopyaHatasi] = useState<string | null>(null)
  const [kopyaBilgi, setKopyaBilgi] = useState<string | null>(null)
  const kopyaKilitRef = useRef(false)

  // Notlar (dönütler)
  const [donutler, setDonutler] = useState<Donut[]>([])
  const [donutYukleniyor, setDonutYukleniyor] = useState(true)
  const [donutHata, setDonutHata] = useState<string | null>(null)
  const [notMetni, setNotMetni] = useState('')
  const [notGonderiliyor, setNotGonderiliyor] = useState(false)
  const [notHatasi, setNotHatasi] = useState<string | null>(null)
  const [notBilgi, setNotBilgi] = useState<string | null>(null)
  const [silOnayDonutId, setSilOnayDonutId] = useState<number | null>(null)
  const [silinenDonutId, setSilinenDonutId] = useState<number | null>(null)
  const [donutSilHata, setDonutSilHata] = useState<{ id: number; ileti: string } | null>(null)

  // Hızlı hafta geçişinde geç gelen eski yanıt yeni haftanın üstüne yazmasın.
  const istekRef = useRef(0)
  const haftayiYukle = useCallback(
    async (hedefHafta: string) => {
      const istek = ++istekRef.current
      setHaftaYukleniyor(true)
      setHaftaHata(null)
      try {
        const liste = await veri.gorevler(ogrenci.id, hedefHafta, gunEkle(hedefHafta, 6))
        if (istek === istekRef.current) setGorevler(liste)
      } catch (err) {
        if (istek === istekRef.current) setHaftaHata(hataMetni(err, 'Haftalık görevler yüklenemedi.'))
      } finally {
        if (istek === istekRef.current) setHaftaYukleniyor(false)
      }
    },
    [veri, ogrenci.id],
  )

  const donutleriYukle = useCallback(async () => {
    setDonutYukleniyor(true)
    setDonutHata(null)
    try {
      const liste = await veri.donutler(ogrenci.id)
      setDonutler(liste)
    } catch (err) {
      setDonutHata(hataMetni(err, 'Notlar yüklenemedi.'))
    } finally {
      setDonutYukleniyor(false)
    }
  }, [veri, ogrenci.id])

  useEffect(() => {
    void haftayiYukle(haftaBasi)
  }, [haftayiYukle, haftaBasi])

  useEffect(() => {
    void donutleriYukle()
  }, [donutleriYukle])

  function haftaDegistir(yeniHafta: string) {
    setHaftaBasi(yeniHafta)
    setFormHedef(null)
    setFormHatasi(null)
    setProgramBilgi(null)
    setSilOnayGorevId(null)
    setGorevSilHata(null)
    setKopyaDurumu('bosta')
    setKopyaAdaylari([])
    setKopyaHatasi(null)
    setKopyaBilgi(null)
  }

  function ekleFormuAc(gunTarih: string) {
    setFormHedef({ tip: 'ekle', gunTarih })
    setTarih(gunTarih)
    setDersIdStr('')
    setKonuIdStr('')
    setBaslik('')
    setBaslikElleYazildi(false)
    setHedefSoruStr('')
    setHedefDkStr('')
    setAciklama('')
    setGorevDosya(null)
    setGorevEkYol(null)
    setSeciliOgrenciler(new Set())
    setFormHatasi(null)
    setProgramBilgi(null)
    setSilOnayGorevId(null)
  }

  function duzenleFormuAc(g: Gorev) {
    setFormHedef({ tip: 'duzenle', gorev: g })
    setTarih(g.tarih)
    setDersIdStr(g.ders_id !== null ? String(g.ders_id) : '')
    setKonuIdStr(g.konu_id !== null ? String(g.konu_id) : '')
    setBaslik(g.baslik)
    setBaslikElleYazildi(g.baslik.trim() !== '')
    setHedefSoruStr(g.hedef_soru !== null ? String(g.hedef_soru) : '')
    setHedefDkStr(g.hedef_dk !== null ? String(g.hedef_dk) : '')
    setAciklama(g.aciklama ?? '')
    setGorevDosya(null)
    setGorevEkYol(g.ek_yol ?? null)
    setSeciliOgrenciler(new Set())
    setFormHatasi(null)
    setProgramBilgi(null)
    setSilOnayGorevId(null)
  }

  function formKapat() {
    if (formKaydediyor) return
    setFormHedef(null)
    setFormHatasi(null)
  }

  function dersDegisti(yeniDersStr: string) {
    setDersIdStr(yeniDersStr)
    setKonuIdStr('')
  }

  function konuDegisti(yeniKonuStr: string) {
    setKonuIdStr(yeniKonuStr)
    if (yeniKonuStr !== '' && !baslikElleYazildi) {
      const secilenKonu = konular.find(k => String(k.id) === yeniKonuStr)
      if (secilenKonu) {
        setBaslik(secilenKonu.ad)
      }
    }
  }

  function baslikDegisti(yeniDeger: string) {
    setBaslik(yeniDeger)
    setBaslikElleYazildi(yeniDeger.trim() !== '')
  }

  function ogrenciSecimDegistir(id: string) {
    setSeciliOgrenciler(onceki => {
      const yeni = new Set(onceki)
      if (yeni.has(id)) yeni.delete(id)
      else yeni.add(id)
      return yeni
    })
  }

  function pozitifTamSayiOku(
    ham: string,
    min: number,
    max: number,
    etiket: string,
  ): { ok: true; deger: number | null } | { ok: false; hata: string } {
    const temiz = ham.trim()
    if (temiz === '') return { ok: true, deger: null }
    if (!/^\d+$/.test(temiz)) {
      return { ok: false, hata: `${etiket} ${min} ile ${max} arasında tam sayı olmalı.` }
    }
    const sayi = Number(temiz)
    if (!Number.isInteger(sayi) || sayi < min || sayi > max) {
      return { ok: false, hata: `${etiket} ${min} ile ${max} arasında olmalı.` }
    }
    return { ok: true, deger: sayi }
  }

  async function gorevKaydet(e: FormEvent) {
    e.preventDefault()
    if (formKaydediyor || !formHedef) return

    setFormHatasi(null)

    if (!TARIH_DESENI.test(tarih)) {
      setFormHatasi('Geçerli bir gün seç.')
      return
    }
    const temizBaslik = baslik.trim()
    if (temizBaslik.length < 2 || temizBaslik.length > 150) {
      setFormHatasi('Başlık en az 2, en çok 150 karakter olmalı.')
      return
    }
    const soruSonuc = pozitifTamSayiOku(hedefSoruStr, 1, 1000, 'Hedef soru')
    if (!soruSonuc.ok) {
      setFormHatasi(soruSonuc.hata)
      return
    }
    const dkSonuc = pozitifTamSayiOku(hedefDkStr, 1, 720, 'Hedef süre')
    if (!dkSonuc.ok) {
      setFormHatasi(dkSonuc.hata)
      return
    }
    const temizAciklama = aciklama.trim()
    if (temizAciklama.length > 500) {
      setFormHatasi('Açıklama en çok 500 karakter olabilir.')
      return
    }

    const ders_id = dersIdStr !== '' ? Number(dersIdStr) : null
    const konu_id = ders_id !== null && konuIdStr !== '' ? Number(konuIdStr) : null

    const govde: YeniGorev = {
      tarih,
      ders_id,
      konu_id,
      baslik: temizBaslik,
      hedef_soru: soruSonuc.deger,
      hedef_dk: dkSonuc.deger,
      aciklama: temizAciklama ? temizAciklama : null,
    }

    setFormKaydediyor(true)
    try {
      if (formHedef.tip === 'duzenle') {
        const yuklenenYol = gorevDosya ? await veri.ekYukle(ogrenci.id, gorevDosya) : gorevEkYol
        await veri.gorevGuncelle(formHedef.gorev.id, { ...govde, ek_yol: yuklenenYol })
        setFormHedef(null)
        setProgramBilgi('Görev güncellendi.')
      } else {
        const hedefOgrenciler = [ogrenci.id, ...Array.from(seciliOgrenciler)]
        if (gorevDosya) {
          for (const oid of hedefOgrenciler) {
            const yol = await veri.ekYukle(oid, gorevDosya)
            await veri.gorevEkle([oid], [{ ...govde, ek_yol: yol }])
          }
        } else {
          await veri.gorevEkle(hedefOgrenciler, [govde])
        }
        setFormHedef(null)
        setProgramBilgi(
          hedefOgrenciler.length > 1
            ? `Görev ${hedefOgrenciler.length} öğrenciye eklendi.`
            : 'Görev eklendi.',
        )
      }
      await haftayiYukle(haftaBasi)
    } catch (err) {
      setFormHatasi(hataMetni(err, 'Görev kaydedilemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      setFormKaydediyor(false)
    }
  }

  async function gorevSil(id: number) {
    setSilinenGorevId(id)
    setGorevSilHata(null)
    try {
      await veri.gorevSil(id)
      setGorevler(onceki => onceki.filter(x => x.id !== id))
      setSilOnayGorevId(null)
      if (formHedef?.tip === 'duzenle' && formHedef.gorev.id === id) {
        setFormHedef(null)
      }
    } catch (err) {
      setGorevSilHata({ id, ileti: hataMetni(err, 'Görev silinemedi.') })
    } finally {
      setSilinenGorevId(null)
    }
  }

  async function kopyaHazirla() {
    if (kopyaDurumu === 'yukleniyor' || kopyaDurumu === 'kopyalaniyor') return
    setKopyaDurumu('yukleniyor')
    setKopyaHatasi(null)
    setKopyaBilgi(null)
    try {
      const oncekiBasi = gunEkle(haftaBasi, -7)
      const oncekiSonu = gunEkle(haftaBasi, -1)
      const oncekiler = await veri.gorevler(ogrenci.id, oncekiBasi, oncekiSonu)
      if (oncekiler.length === 0) {
        setKopyaAdaylari([])
        setKopyaDurumu('bosta')
        setKopyaBilgi('Önceki haftada kopyalanacak görev yok.')
        return
      }
      setKopyaAdaylari(oncekiler)
      setKopyaDurumu('onay')
    } catch (err) {
      setKopyaDurumu('bosta')
      setKopyaHatasi(hataMetni(err, 'Önceki haftanın görevleri alınamadı.'))
    }
  }

  async function kopyayiOnayla() {
    if (kopyaKilitRef.current || kopyaDurumu !== 'onay' || kopyaAdaylari.length === 0) return
    kopyaKilitRef.current = true
    setKopyaDurumu('kopyalaniyor')
    setKopyaHatasi(null)
    try {
      const yeniGorevler: YeniGorev[] = kopyaAdaylari.map(g => ({
        tarih: gunEkle(g.tarih, 7),
        ders_id: g.ders_id,
        konu_id: g.konu_id,
        baslik: g.baslik,
        hedef_soru: g.hedef_soru,
        hedef_dk: g.hedef_dk,
        aciklama: g.aciklama,
      }))
      await veri.gorevEkle([ogrenci.id], yeniGorevler)
      setKopyaAdaylari([])
      setKopyaDurumu('bosta')
      setKopyaBilgi(`${yeniGorevler.length} görev bu haftaya eklendi.`)
      await haftayiYukle(haftaBasi)
    } catch (err) {
      setKopyaDurumu('onay')
      setKopyaHatasi(hataMetni(err, 'Görevler kopyalanamadı. Tekrar dene.'))
    } finally {
      kopyaKilitRef.current = false
    }
  }

  async function notGonder(e: FormEvent) {
    e.preventDefault()
    if (notGonderiliyor) return
    setNotHatasi(null)
    setNotBilgi(null)

    const temiz = notMetni.trim()
    if (temiz.length < 2) {
      setNotHatasi('Not en az 2 karakter olmalı.')
      return
    }
    if (temiz.length > 2000) {
      setNotHatasi('Not en çok 2000 karakter olabilir.')
      return
    }

    setNotGonderiliyor(true)
    try {
      await veri.donutYaz(ogrenci.id, temiz)
      setNotMetni('')
      setNotBilgi('Not gönderildi.')
      await donutleriYukle()
    } catch (err) {
      setNotHatasi(hataMetni(err, 'Not gönderilemedi. Yazdıkların duruyor, tekrar dene.'))
    } finally {
      setNotGonderiliyor(false)
    }
  }

  async function notSil(id: number) {
    setSilinenDonutId(id)
    setDonutSilHata(null)
    try {
      await veri.donutSil(id)
      setDonutler(onceki => onceki.filter(x => x.id !== id))
      setSilOnayDonutId(null)
    } catch (err) {
      setDonutSilHata({ id, ileti: hataMetni(err, 'Not silinemedi.') })
    } finally {
      setSilinenDonutId(null)
    }
  }

  const dersMap = new Map(dersler.map(d => [d.id, d.ad]))
  const konuMap = new Map(konular.map(k => [k.id, k.ad]))
  const profilMap = new Map(profiller.map(p => [p.id, p.ad_soyad]))

  const seciliDersKonulari =
    dersIdStr !== '' ? konular.filter(k => String(k.ders_id) === dersIdStr) : []

  const digerOgrenciler = profiller
    .filter(p => {
      if (p.rol !== 'ogrenci' || !p.aktif || p.id === ogrenci.id) return false
      if (profil?.rol === 'yonetici') return true
      return p.koc_id === profil?.id
    })
    .sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))

  const gunler = haftaGunleri(haftaBasi, simdi)
  const gorevByGun = new Map<string, Gorev[]>()
  for (const g of gorevler) {
    const liste = gorevByGun.get(g.tarih)
    if (liste) liste.push(g)
    else gorevByGun.set(g.tarih, [g])
  }

  const bitenSayisi = gorevler.filter(g => g.tamamlandi !== null).length
  const goreceEtiket = haftaEtiketi(haftaBasi, simdi)

  function gorevFormuRender() {
    if (!formHedef) return null
    const eklemeMi = formHedef.tip === 'ekle'
    const tumuSecili =
      digerOgrenciler.length > 0 && seciliOgrenciler.size === digerOgrenciler.length

    return (
      <form
        onSubmit={gorevKaydet}
        className="ic-panel gorev-form"
        aria-label={eklemeMi ? 'Yeni görev ekle' : 'Görevi düzenle'}
        noValidate
      >
        <p className="bolum-baslik">
          {eklemeMi ? 'Yeni görev' : 'Görevi düzenle'}
        </p>

        <div className="iki-sutun">
          <div className="alan">
            <label htmlFor="gorev-tarih" className="alan__alt-etiket">
              Gün
            </label>
            <input
              id="gorev-tarih"
              type="date"
              className="girdi sayisal"
              value={tarih}
              onChange={e => setTarih(e.target.value)}
              disabled={formKaydediyor}
            />
          </div>

          <div className="alan">
            <label htmlFor="gorev-ders" className="alan__alt-etiket">
              Ders (isteğe bağlı)
            </label>
            <select
              id="gorev-ders"
              className="girdi"
              value={dersIdStr}
              onChange={e => dersDegisti(e.target.value)}
              disabled={formKaydediyor}
            >
              <option value="">Ders seçilmedi</option>
              {dersler.map(d => (
                <option key={d.id} value={d.id}>
                  {d.ad}
                </option>
              ))}
            </select>
          </div>
        </div>

        {dersIdStr !== '' && (
          <div className="alan">
            <label htmlFor="gorev-konu" className="alan__alt-etiket">
              Konu (isteğe bağlı)
            </label>
            <select
              id="gorev-konu"
              className="girdi"
              value={konuIdStr}
              onChange={e => konuDegisti(e.target.value)}
              disabled={formKaydediyor}
            >
              <option value="">Konu seçilmedi</option>
              {seciliDersKonulari.map(k => (
                <option key={k.id} value={k.id}>
                  {k.ad}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="alan">
          <div className="alan-ust-satir">
            <label htmlFor="gorev-baslik" className="alan__alt-etiket">
              Başlık
            </label>
            <span className="ikincil-yazi sayisal">{baslik.length} / 150</span>
          </div>
          <input
            id="gorev-baslik"
            type="text"
            className="girdi"
            maxLength={150}
            value={baslik}
            onChange={e => baslikDegisti(e.target.value)}
            placeholder="Örnek: Üslü İfadeler 2 test"
            disabled={formKaydediyor}
          />
        </div>

        <div className="iki-sutun">
          <div className="alan">
            <label htmlFor="gorev-soru" className="alan__alt-etiket">
              Hedef soru (isteğe bağlı)
            </label>
            <input
              id="gorev-soru"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              className="girdi sayisal"
              value={hedefSoruStr}
              onChange={e => setHedefSoruStr(e.target.value)}
              placeholder="Örnek: 30"
              disabled={formKaydediyor}
            />
          </div>

          <div className="alan">
            <label htmlFor="gorev-dk" className="alan__alt-etiket">
              Hedef süre / dk (isteğe bağlı)
            </label>
            <input
              id="gorev-dk"
              type="number"
              inputMode="numeric"
              min={1}
              max={720}
              className="girdi sayisal"
              value={hedefDkStr}
              onChange={e => setHedefDkStr(e.target.value)}
              placeholder="Örnek: 40"
              disabled={formKaydediyor}
            />
          </div>
        </div>

        <div className="alan">
          <div className="alan-ust-satir">
            <label htmlFor="gorev-aciklama" className="alan__alt-etiket">
              Açıklama (isteğe bağlı)
            </label>
            <span className="ikincil-yazi sayisal">{aciklama.length} / 500</span>
          </div>
          <textarea
            id="gorev-aciklama"
            className="girdi girdi--metin"
            rows={2}
            maxLength={500}
            value={aciklama}
            onChange={e => setAciklama(e.target.value)}
            placeholder="Kısa yönlendirme yaz; istersen video adresi yapıştır..."
            disabled={formKaydediyor}
          />
        </div>

        <div className="alan">
          <span className="alan__alt-etiket">Çalışma kâğıdı / fotoğraf / PDF (isteğe bağlı)</span>
          <div className="satir-dugmeler">
            <label className="dugme dugme--ikincil dugme--kucuk dosya-sec-etiket">
              <input
                type="file"
                accept="image/*,application/pdf"
                disabled={formKaydediyor}
                onChange={e => setGorevDosya(e.target.files?.[0] ?? null)}
              />
              <span>{gorevDosya ? '📎 Dosya değiştir' : '📷 Fotoğraf / PDF ekle'}</span>
            </label>
            {gorevDosya ? (
              <>
                <span className="ikincil-yazi">{gorevDosya.name}</span>
                <button
                  type="button"
                  className="baglanti-kucuk"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  onClick={() => setGorevDosya(null)}
                >
                  Kaldır
                </button>
              </>
            ) : gorevEkYol ? (
              <>
                <span className="ikincil-yazi">Mevcut ek var</span>
                <button
                  type="button"
                  className="baglanti-kucuk"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  onClick={() => setGorevEkYol(null)}
                >
                  Eki kaldır
                </button>
              </>
            ) : null}
          </div>
        </div>

        {eklemeMi && digerOgrenciler.length > 0 && (
          <fieldset className="alan-grubu">
            <div className="alan-ust-satir">
              <legend className="alan__alt-etiket">
                Başka öğrencilere de ver
              </legend>
              {digerOgrenciler.length > 3 && (
                <button
                  type="button"
                  className="baglanti-dugme"
                  disabled={formKaydediyor}
                  onClick={() => {
                    if (tumuSecili) {
                      setSeciliOgrenciler(new Set())
                    } else {
                      setSeciliOgrenciler(new Set(digerOgrenciler.map(o => o.id)))
                    }
                  }}
                >
                  {tumuSecili ? 'Seçimi temizle' : 'Tümünü seç'}
                </button>
              )}
            </div>
            <div className="coklu-ogrenci-liste">
              {digerOgrenciler.map(o => (
                <label key={o.id} className="onay-kutusu coklu-ogrenci-oge">
                  <input
                    type="checkbox"
                    checked={seciliOgrenciler.has(o.id)}
                    onChange={() => ogrenciSecimDegistir(o.id)}
                    disabled={formKaydediyor}
                  />
                  <span>{o.ad_soyad}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="form-islem-satiri">
          <div className="satir-dugmeler">
            <button
              type="submit"
              className="dugme dugme--ana"
              disabled={formKaydediyor}
            >
              {formKaydediyor
                ? 'Kaydediliyor...'
                : eklemeMi
                  ? 'Görevi ekle'
                  : 'Değişiklikleri kaydet'}
            </button>
            <button
              type="button"
              className="dugme dugme--ikincil"
              disabled={formKaydediyor}
              onClick={formKapat}
            >
              Vazgeç
            </button>
          </div>
          {formHatasi && (
            <p className="metin-hata" role="alert">
              {formHatasi}
            </p>
          )}
        </div>
      </form>
    )
  }

  return (
    <div className="sayfa-yigin">
      {!yazabilir && (
        <p className="bilgi-kutusu" role="note">
          Görev ve not yazmayı yalnız koçu yapabilir.
        </p>
      )}

      <section className="optik-kagit bolum-kutu hafta-baslik-kutu" aria-label="Haftalık program kontrolü">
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

        <div className="hafta-ozet-satir">
          <span className="hafta-ozet-sayi sayisal">
            {bitenSayisi} / {gorevler.length} görev
          </span>
          <div className="satir-dugmeler">
            {yazabilir ? (
              <label className="off-gun-secici">
                <span className="ikincil-yazi">Off günü:</span>
                <select
                  className="girdi girdi--kucuk"
                  value={offGun ?? ''}
                  disabled={offKaydediyor}
                  aria-label={`${ogrenci.ad_soyad} off günü`}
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
            ) : (
              offGun && (
                <span className="rozet rozet--off">Off: {offGunAdi(offGun)}</span>
              )
            )}
            {haftaBasi !== buHaftaBasi && (
              <button
                type="button"
                className="dugme dugme--ikincil dugme--kucuk"
                onClick={() => haftaDegistir(buHaftaBasi)}
              >
                Bu haftaya dön
              </button>
            )}
            {yazabilir && (
              <>
                <button
                  type="button"
                  className="dugme dugme--ana dugme--kucuk"
                  aria-expanded={topluAcik}
                  onClick={() => {
                    setTopluAcik(v => !v)
                    setFormHedef(null)
                    setProgramBilgi(null)
                  }}
                >
                  {topluAcik ? 'Hızlı eklemeyi kapat' : '+ Tarih aralığına görev ver'}
                </button>
                <button
                  type="button"
                  className="dugme dugme--ikincil dugme--kucuk"
                  disabled={kopyaDurumu === 'yukleniyor' || kopyaDurumu === 'kopyalaniyor'}
                  onClick={() => void kopyaHazirla()}
                >
                  {kopyaDurumu === 'yukleniyor'
                    ? 'Kontrol ediliyor...'
                    : 'Geçen haftayı kopyala'}
                </button>
              </>
            )}
          </div>
        </div>

        {offHata && (
          <p className="metin-hata" role="alert">
            {offHata}
          </p>
        )}

        {kopyaHatasi && (
          <p className="metin-hata" role="alert">
            {kopyaHatasi}
          </p>
        )}

        {kopyaBilgi && (
          <p className="bilgi-kutusu" role="status">
            {kopyaBilgi}
          </p>
        )}

        {(kopyaDurumu === 'onay' || kopyaDurumu === 'kopyalaniyor') && (
          <div className="onay-cubugu onay-cubugu--notr" role="alertdialog" aria-label="Geçen haftayı kopyala onayı">
            <p className="onay-cubugu__soru onay-cubugu__soru--notr">
              {gorevler.length > 0
                ? `Bu haftada zaten ${gorevler.length} görev var. Önceki haftadan ${kopyaAdaylari.length} görev eklenecek.`
                : `Önceki haftadan ${kopyaAdaylari.length} görev eklenecek.`}
            </p>
            <div className="onay-cubugu__dugmeler">
              <button
                type="button"
                className="dugme dugme--ana"
                disabled={kopyaDurumu === 'kopyalaniyor'}
                onClick={() => void kopyayiOnayla()}
              >
                {kopyaDurumu === 'kopyalaniyor' ? 'Kopyalanıyor...' : 'Evet, kopyala'}
              </button>
              <button
                type="button"
                className="dugme dugme--ikincil"
                disabled={kopyaDurumu === 'kopyalaniyor'}
                onClick={() => {
                  setKopyaDurumu('bosta')
                  setKopyaAdaylari([])
                  setKopyaHatasi(null)
                }}
              >
                Vazgeç
              </button>
            </div>
          </div>
        )}

        {programBilgi && (
          <p className="bilgi-kutusu" role="status">
            {programBilgi}
          </p>
        )}
      </section>

      {yazabilir && topluAcik && (
        <TopluGorevFormu
          ogrenci={ogrenci}
          offGun={offGun}
          dersler={dersler}
          digerOgrenciler={digerOgrenciler}
          simdi={simdi}
          haftaBasi={haftaBasi}
          onKaydet={async atamalar => {
            await veri.gorevDagit(atamalar)
            await haftayiYukle(haftaBasi)
            setProgramBilgi(
              `${atamalar.length > 1 ? `${atamalar.length} öğrenciye toplam ` : ''}${atamalar.reduce((t, a) => t + a.gorevler.length, 0)} görev eklendi.`,
            )
          }}
          onKapat={() => setTopluAcik(false)}
        />
      )}

      {haftaYukleniyor ? (
        <Yukleniyor metin="Haftalık program yükleniyor..." />
      ) : haftaHata ? (
        <HataKutusu ileti={haftaHata} tekrarDene={() => void haftayiYukle(haftaBasi)} />
      ) : (
        <div className="hafta-gunleri">
          {gunler.map(gun => {
            const gunGorevleri = gorevByGun.get(gun.tarih) ?? []
            const buGuneEkleniyor =
              formHedef?.tip === 'ekle' && formHedef.gunTarih === gun.tarih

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
                    {offGun === isoHaftaGunu(gun.tarih) && (
                      <span className="rozet rozet--off">Off günü</span>
                    )}
                  </div>
                  {yazabilir && (
                    <button
                      type="button"
                      className="dugme dugme--ikincil dugme--kucuk"
                      onClick={() => ekleFormuAc(gun.tarih)}
                    >
                      + Görev ekle
                    </button>
                  )}
                </div>

                {buGuneEkleniyor && gorevFormuRender()}

                {gunGorevleri.length === 0 ? (
                  !buGuneEkleniyor && <p className="program-gun__bos">Görev yok</p>
                ) : (
                  <div className="gorev-listesi">
                    {gunGorevleri.map(g => (
                      <div key={g.id} className="gorev-kapsayici">
                        <GorevSatiri
                          gorev={g}
                          dersAdi={g.ders_id ? (dersMap.get(g.ders_id) ?? null) : null}
                          konuAdi={g.konu_id ? (konuMap.get(g.konu_id) ?? null) : null}
                          duzenlenebilir={yazabilir}
                          onDuzenle={duzenleFormuAc}
                          silOnayAcik={silOnayGorevId === g.id}
                          siliniyor={silinenGorevId === g.id}
                          onSilBaslat={() => {
                            setSilOnayGorevId(g.id)
                            setGorevSilHata(null)
                          }}
                          onSilOnayla={() => void gorevSil(g.id)}
                          onSilVazgec={() => setSilOnayGorevId(null)}
                          hata={gorevSilHata?.id === g.id ? gorevSilHata.ileti : null}
                        />
                        {formHedef?.tip === 'duzenle' &&
                          formHedef.gorev.id === g.id &&
                          gorevFormuRender()}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <section className="bolum" aria-labelledby="ogrenci-notlar-baslik">
        <div className="bolum-ust">
          <h2 id="ogrenci-notlar-baslik" className="bolum-baslik">
            Notlar
          </h2>
          <span className="ikincil-yazi sayisal">{donutler.length} not</span>
        </div>

        {yazabilir && (
          <form onSubmit={notGonder} className="optik-kagit bolum-kutu form-yigin" noValidate>
            <div className="alan">
              <div className="alan-ust-satir">
                <label htmlFor="donut-metin" className="alan__etiket">
                  Öğrenciye not yaz
                </label>
                <span className="ikincil-yazi sayisal">{notMetni.length} / 2000</span>
              </div>
              <textarea
                id="donut-metin"
                className="girdi girdi--metin"
                rows={3}
                maxLength={2000}
                value={notMetni}
                onChange={e => setNotMetni(e.target.value)}
                placeholder="Haftalık değerlendirmeni veya yönlendirmeni yaz..."
                disabled={notGonderiliyor}
              />
            </div>

            <div className="form-islem-satiri">
              <div className="satir-dugmeler satir-dugmeler--hizali">
                <button
                  type="submit"
                  className="dugme dugme--ana"
                  disabled={notGonderiliyor}
                >
                  {notGonderiliyor ? 'Gönderiliyor...' : 'Notu gönder'}
                </button>
                {notHatasi && (
                  <p className="metin-hata" role="alert">
                    {notHatasi}
                  </p>
                )}
              </div>
              {notBilgi && (
                <p className="bilgi-kutusu" role="status">
                  {notBilgi}
                </p>
              )}
            </div>
          </form>
        )}

        {donutYukleniyor ? (
          <Yukleniyor metin="Notlar yükleniyor..." />
        ) : donutHata ? (
          <HataKutusu ileti={donutHata} tekrarDene={() => void donutleriYukle()} />
        ) : donutler.length === 0 ? (
          <BosDurum baslik="Henüz not yazılmamış." />
        ) : (
          <div className="donut-listesi">
            {donutler.map(d => {
              const yazanAdi = d.yazan_id
                ? (profilMap.get(d.yazan_id) ?? 'Koç')
                : 'Koç'
              const silebilir = Boolean(yazabilir && profil && d.yazan_id === profil.id)
              return (
                <article key={d.id} className="donut-karti">
                  <div className="donut-karti__ust">
                    <div className="donut-karti__kimlik">
                      <span className="donut-karti__yazan">{yazanAdi}</span>
                      {d.okundu ? (
                        <span
                          className="rozet rozet--tamam"
                          title={`Okunma: ${zamanMetni(d.okundu, simdi)}`}
                        >
                          Okundu
                        </span>
                      ) : (
                        <span className="rozet rozet--notr">Okunmadı</span>
                      )}
                    </div>
                    <span className="ikincil-yazi sayisal">
                      {zamanMetni(d.olusturma, simdi)}
                    </span>
                  </div>

                  <BaglantiliMetin metin={d.metin} className="donut-karti__metin" />

                  {silebilir && (
                    <div className="donut-karti__alt">
                      <button
                        type="button"
                        className="dugme dugme--metin-tehlike dugme--kucuk"
                        onClick={() => {
                          setSilOnayDonutId(d.id)
                          setDonutSilHata(null)
                        }}
                      >
                        Sil
                      </button>
                    </div>
                  )}

                  {donutSilHata?.id === d.id && (
                    <p className="metin-hata" role="alert">
                      {donutSilHata.ileti}
                    </p>
                  )}

                  {silOnayDonutId === d.id && (
                    <OnayCubugu
                      soru="Bu notu silmek istediğine emin misin?"
                      onayMetni="Evet, sil"
                      bekliyor={silinenDonutId === d.id}
                      onayla={() => void notSil(d.id)}
                      vazgec={() => setSilOnayDonutId(null)}
                    />
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
