import { useState } from 'react'
import type { FormEvent } from 'react'
import { gunEkle } from '../tarih'
import type { Ders, GorevAtamasi, Profil, YeniGorev } from '../veri/arayuz'
import { gorevGunleri, gunFarki, haftaPazartesi, hataMetni, kalanHaftaAraligi, kisaDersAdi, offGunAdi } from '../yardimcilar'

interface GorevTaslak {
  anahtar: number
  dersId: string
  baslik: string
  soru: string
  dk: string
}

const HAZIR_HAPLAR: ReadonlyArray<{ etiket: string; dersId: number | null; baslik: string; soru: string; dk: string }> = [
  { etiket: '+ 30 Paragraf', dersId: 1, baslik: 'Paragraf çöz', soru: '30', dk: '' },
  { etiket: '+ 40 Matematik', dersId: 2, baslik: 'Matematik çöz', soru: '40', dk: '' },
  { etiket: '+ 30 Fen', dersId: 3, baslik: 'Fen çöz', soru: '30', dk: '' },
  { etiket: '+ 20 İnkılap', dersId: 4, baslik: 'İnkılap çöz', soru: '20', dk: '' },
  { etiket: '+ 10 İngilizce', dersId: 6, baslik: 'İngilizce çöz', soru: '10', dk: '' },
  { etiket: '+ 10 Din', dersId: 5, baslik: 'Din Kültürü çöz', soru: '10', dk: '' },
  { etiket: '+ 30 dk Kitap', dersId: null, baslik: 'Kitap okuma', soru: '', dk: '30' },
]

let sonrakiAnahtar = 1
const yeniSatir = (ek?: Partial<Omit<GorevTaslak, 'anahtar'>>): GorevTaslak => ({
  anahtar: sonrakiAnahtar++,
  dersId: ek?.dersId ?? '',
  baslik: ek?.baslik ?? '',
  soru: ek?.soru ?? '',
  dk: ek?.dk ?? '',
})

export function TopluGorevFormu({
  ogrenci,
  offGun,
  dersler,
  digerOgrenciler,
  simdi,
  haftaBasi,
  onKaydet,
  onKapat,
}: {
  ogrenci: Profil
  offGun: number | null
  dersler: readonly Ders[]
  digerOgrenciler: readonly Profil[]
  simdi: string
  haftaBasi: string
  onKaydet: (atamalar: GorevAtamasi[]) => Promise<void>
  onKapat: () => void
}) {
  const [baslangic, setBaslangic] = useState(simdi)
  const [bitis, setBitis] = useState(gunEkle(haftaBasi, 6))
  const [offAtla, setOffAtla] = useState(true)
  const [satirlar, setSatirlar] = useState<GorevTaslak[]>(() => [
    yeniSatir({ dersId: '1', baslik: 'Paragraf çöz', soru: '30' }),
    yeniSatir({ dersId: '2', baslik: 'Matematik çöz', soru: '40' }),
  ])
  const [seciliDiger, setSeciliDiger] = useState<Set<string>>(() => new Set())
  const [kaydediyor, setKaydediyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)

  const buPazartesi = haftaPazartesi(simdi)

  const seciliOgrenciler = [
    { id: ogrenci.id, ad: ogrenci.ad_soyad, offGun },
    ...digerOgrenciler
      .filter(o => seciliDiger.has(o.id))
      .map(o => ({ id: o.id, ad: o.ad_soyad, offGun: o.off_gun ?? null })),
  ]
  const offluOgrenciler = seciliOgrenciler.filter(o => o.offGun)
  // Her öğrencinin off günü ayrı olabilir; gün listesi öğrenci bazında çıkar.
  const plan = seciliOgrenciler.map(o => ({
    ogrenciId: o.id,
    gunler: gorevGunleri(baslangic, bitis, offAtla ? o.offGun : null),
  }))
  const toplamGun = plan.reduce((t, p) => t + p.gunler.length, 0)
  const gecerliSatirSayisi = satirlar.filter(s => s.baslik.trim().length >= 2).length
  const toplamGorev = toplamGun * gecerliSatirSayisi
  const gunSayilari = new Set(plan.map(p => p.gunler.length))

  function aralikSec(a: { baslangic: string; bitis: string }) {
    setBaslangic(a.baslangic)
    setBitis(a.bitis)
  }

  function hapEkle(h: (typeof HAZIR_HAPLAR)[number]) {
    setHata(null)
    setSatirlar(onceki => {
      const bosVarsa = onceki.length === 1 && !onceki[0]!.baslik.trim() && !onceki[0]!.soru
      const ek = yeniSatir({
        dersId: h.dersId === null ? '' : String(h.dersId),
        baslik: h.baslik,
        soru: h.soru,
        dk: h.dk,
      })
      return bosVarsa ? [ek] : [...onceki, ek]
    })
  }

  function satirGuncelle(anahtar: number, parca: Partial<GorevTaslak>) {
    setSatirlar(onceki => onceki.map(s => (s.anahtar === anahtar ? { ...s, ...parca } : s)))
  }

  function satirSil(anahtar: number) {
    setSatirlar(onceki => (onceki.length > 1 ? onceki.filter(s => s.anahtar !== anahtar) : [yeniSatir()]))
  }

  async function gonder(e: FormEvent) {
    e.preventDefault()
    if (kaydediyor) return
    setHata(null)

    if (!baslangic || !bitis || bitis < baslangic) {
      setHata('Bitiş tarihi başlangıç tarihinden önce olamaz.')
      return
    }
    if (gunFarki(baslangic, bitis) > 30) {
      setHata('Tek seferde en çok 31 günlük tarih aralığı seçebilirsin.')
      return
    }
    if (toplamGun === 0) {
      setHata('Seçili aralıkta görev eklenecek gün kalmadı (off gününü kontrol et).')
      return
    }

    const temizGorevler: Omit<YeniGorev, 'tarih'>[] = []
    for (const s of satirlar) {
      const baslik = s.baslik.trim()
      if (!baslik && !s.soru.trim() && !s.dk.trim()) continue
      if (baslik.length < 2 || baslik.length > 150) {
        setHata('Her görev başlığı 2 ile 150 karakter arasında olmalı.')
        return
      }
      const soru = s.soru.trim() === '' ? null : Number(s.soru)
      if (soru !== null && (!Number.isInteger(soru) || soru < 1 || soru > 1000)) {
        setHata('Soru sayısı 1 ile 1000 arasında bir tam sayı olmalı.')
        return
      }
      const dk = s.dk.trim() === '' ? null : Number(s.dk)
      if (dk !== null && (!Number.isInteger(dk) || dk < 1 || dk > 720)) {
        setHata('Süre 1 ile 720 dakika arasında bir tam sayı olmalı.')
        return
      }
      temizGorevler.push({
        ders_id: s.dersId ? Number(s.dersId) : null,
        konu_id: null,
        baslik,
        hedef_soru: soru,
        hedef_dk: dk,
        aciklama: null,
      })
    }

    if (temizGorevler.length === 0) {
      setHata('En az bir görev satırı ekle.')
      return
    }

    const atamalar: GorevAtamasi[] = plan
      .filter(p => p.gunler.length > 0)
      .map(p => ({
        ogrenci_id: p.ogrenciId,
        gorevler: p.gunler.flatMap(tarih => temizGorevler.map(g => ({ ...g, tarih }))),
      }))

    setKaydediyor(true)
    try {
      await onKaydet(atamalar)
      onKapat()
    } catch (err) {
      setHata(hataMetni(err, 'Görevler eklenemedi.'))
    } finally {
      setKaydediyor(false)
    }
  }

  return (
    <form onSubmit={gonder} className="optik-kagit bolum-kutu form-yigin toplu-gorev-form" noValidate>
      <div className="toplu-gorev__ust">
        <div>
          <h2 className="bolum-baslik">Hızlı görev &amp; tarih aralığı ekle</h2>
          <p className="ikincil-yazi">
            Günleri seç, tek dokunuşla görev satırlarını ekle (örn. 30 paragraf + 10 İngilizce + 40 Matematik).
          </p>
        </div>
        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          disabled={kaydediyor}
          onClick={onKapat}
        >
          Kapat
        </button>
      </div>

      <div className="toplu-aralik-kisayollar">
        <button
          type="button"
          className="ders-hap"
          onClick={() => {
            setBaslangic(simdi)
            setBitis(simdi)
          }}
        >
          Sadece bugün
        </button>
        <button
          type="button"
          className="ders-hap"
          onClick={() => aralikSec(kalanHaftaAraligi(simdi, 5))}
        >
          Hafta içi (cumaya kadar)
        </button>
        <button
          type="button"
          className="ders-hap"
          onClick={() => aralikSec(kalanHaftaAraligi(simdi, 7))}
        >
          Bu hafta (pazara kadar)
        </button>
        <button
          type="button"
          className="ders-hap"
          onClick={() => {
            const gelecekPzt = gunEkle(buPazartesi, 7)
            setBaslangic(gelecekPzt)
            setBitis(gunEkle(gelecekPzt, 6))
          }}
        >
          Gelecek hafta
        </button>
      </div>

      <div className="iki-sutun">
        <div className="alan">
          <label htmlFor="toplu-baslangic" className="alan__alt-etiket">
            Başlangıç tarihi
          </label>
          <input
            id="toplu-baslangic"
            type="date"
            className="girdi sayisal"
            value={baslangic}
            onChange={e => setBaslangic(e.target.value)}
            disabled={kaydediyor}
          />
        </div>
        <div className="alan">
          <label htmlFor="toplu-bitis" className="alan__alt-etiket">
            Bitiş tarihi
          </label>
          <input
            id="toplu-bitis"
            type="date"
            className="girdi sayisal"
            value={bitis}
            onChange={e => setBitis(e.target.value)}
            disabled={kaydediyor}
          />
        </div>
      </div>

      {offluOgrenciler.length > 0 && (
        <label className="toplu-off-onay">
          <input
            type="checkbox"
            checked={offAtla}
            onChange={e => setOffAtla(e.target.checked)}
            disabled={kaydediyor}
          />
          <span>
            Off günlerini otomatik atla (
            <strong>{offluOgrenciler.map(o => `${o.ad}: ${offGunAdi(o.offGun)}`).join(', ')}</strong>)
          </span>
        </label>
      )}

      <div className="toplu-haplar">
        <span className="alan__alt-etiket">Hızlı ekle:</span>
        <div className="ders-secici-satir">
          {HAZIR_HAPLAR.map(h => (
            <button
              key={h.etiket}
              type="button"
              className="ders-hap"
              disabled={kaydediyor}
              onClick={() => hapEkle(h)}
            >
              {h.etiket}
            </button>
          ))}
        </div>
      </div>

      <div className="toplu-satirlar">
        {satirlar.map((s, idx) => (
          <div key={s.anahtar} className="toplu-satir">
            <select
              className="girdi"
              aria-label={`Görev ${idx + 1} dersi`}
              value={s.dersId}
              disabled={kaydediyor}
              onChange={e => {
                const yeniDersId = e.target.value
                const ders = dersler.find(d => String(d.id) === yeniDersId)
                satirGuncelle(s.anahtar, {
                  dersId: yeniDersId,
                  baslik: !s.baslik.trim() && ders ? `${kisaDersAdi(ders)} çöz` : s.baslik,
                })
              }}
            >
              <option value="">Genel</option>
              {dersler.map(d => (
                <option key={d.id} value={d.id}>
                  {kisaDersAdi(d)}
                </option>
              ))}
            </select>

            <input
              type="text"
              className="girdi"
              aria-label={`Görev ${idx + 1} başlığı`}
              placeholder="Örn. 30 paragraf çöz"
              maxLength={150}
              value={s.baslik}
              disabled={kaydediyor}
              onChange={e => satirGuncelle(s.anahtar, { baslik: e.target.value })}
            />

            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              className="girdi sayisal"
              aria-label={`Görev ${idx + 1} soru sayısı`}
              placeholder="Soru"
              value={s.soru}
              disabled={kaydediyor}
              onChange={e => satirGuncelle(s.anahtar, { soru: e.target.value })}
            />

            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={720}
              className="girdi sayisal"
              aria-label={`Görev ${idx + 1} süre (dk)`}
              placeholder="dk"
              value={s.dk}
              disabled={kaydediyor}
              onChange={e => satirGuncelle(s.anahtar, { dk: e.target.value })}
            />

            <button
              type="button"
              className="dugme dugme--metin-tehlike dugme--kucuk"
              aria-label={`Görev ${idx + 1} satırını kaldır`}
              disabled={kaydediyor}
              onClick={() => satirSil(s.anahtar)}
            >
              ✕
            </button>
          </div>
        ))}

        <button
          type="button"
          className="dugme dugme--ikincil dugme--kucuk"
          disabled={kaydediyor}
          onClick={() => setSatirlar(onceki => [...onceki, yeniSatir()])}
        >
          + Yeni satır ekle
        </button>
      </div>

      {digerOgrenciler.length > 0 && (
        <div className="toplu-diger-ogrenciler">
          <span className="alan__alt-etiket">Diğer öğrencilerime de aynı paketi uygula:</span>
          <div className="ders-secici-satir">
            {digerOgrenciler.map(o => {
              const secili = seciliDiger.has(o.id)
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={secili}
                  className={secili ? 'ders-hap ders-hap--secili' : 'ders-hap'}
                  disabled={kaydediyor}
                  onClick={() =>
                    setSeciliDiger(onceki => {
                      const yeni = new Set(onceki)
                      if (yeni.has(o.id)) yeni.delete(o.id)
                      else yeni.add(o.id)
                      return yeni
                    })
                  }
                >
                  {secili ? '✓ ' : '+ '}
                  {o.ad_soyad}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <p className="bilgi-kutusu sayisal" role="status">
        {gunSayilari.size === 1
          ? `${plan[0]!.gunler.length} gün × ${gecerliSatirSayisi} görev${plan.length > 1 ? ` × ${plan.length} öğrenci` : ''}`
          : `${plan.length} öğrenci, off günlerine göre ayrı günler`}{' '}
        = <strong>{toplamGorev} görev</strong> eklenecek
        {offAtla && offluOgrenciler.length > 0 ? ' (off günleri atlanır).' : '.'}
      </p>

      {hata && (
        <p className="metin-hata" role="alert">
          {hata}
        </p>
      )}

      <div className="satir-dugmeler">
        <button
          type="submit"
          className="dugme dugme--ana"
          disabled={kaydediyor || toplamGorev === 0}
        >
          {kaydediyor
            ? 'Görevler ekleniyor...'
            : `${toplamGorev} görevi kaydet`}
        </button>
        <button
          type="button"
          className="dugme dugme--ikincil"
          disabled={kaydediyor}
          onClick={onKapat}
        >
          Vazgeç
        </button>
      </div>
    </form>
  )
}
