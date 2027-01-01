import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Donut, Profil } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, zamanMetni } from '../yardimcilar'
import { baglantiCoz } from '../baglanti'
import { BaglantiliMetin } from './BaglantiliMetin'
import { EkGoruntule } from './EkGoruntule'

const HIZLI_MESAJLAR = [
  'Bugünkü çalışman çok iyi gidiyor, aynen devam!',
  'Bugün seni göremedim, her şey yolunda mı?',
  'Deneme netlerin yükseliyor, emeğine sağlık!',
  'Zorlandığın bir konu varsa yarın birlikte bakalım.',
] as const

export function KocMesajKutusu({
  ogrenci,
  profiller,
  simdi,
}: {
  ogrenci: Profil
  profiller: readonly Profil[]
  simdi: string
}) {
  const { veri, profil } = useOturum()

  const yazabilir = Boolean(
    profil &&
      (profil.rol === 'yonetici' ||
        (profil.rol === 'ogretmen' && ogrenci.koc_id === profil.id)),
  )

  const [donutler, setDonutler] = useState<Donut[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [metin, setMetin] = useState('')
  const [adres, setAdres] = useState('')
  const [dosya, setDosya] = useState<File | null>(null)
  const [gonderiyor, setGonderiyor] = useState(false)
  const [hata, setHata] = useState<string | null>(null)
  const [bilgi, setBilgi] = useState<string | null>(null)

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    try {
      const liste = await veri.donutler(ogrenci.id)
      setDonutler(liste)
    } catch {
      setDonutler([])
    } finally {
      setYukleniyor(false)
    }
  }, [veri, ogrenci.id])

  useEffect(() => {
    void yukle()
  }, [yukle])

  async function gonder(e: FormEvent) {
    e.preventDefault()
    if (!yazabilir || gonderiyor) return
    const baglanti = adres.trim() ? baglantiCoz(adres) : null
    if (adres.trim() && !baglanti) {
      setHata('Video bağlantısı geçerli görünmüyor. Videoda "Paylaş > Bağlantıyı kopyala" ile aldığın adresi yapıştır.')
      return
    }
    const yazi = metin.trim() || (baglanti ? 'Bunu senin için seçtim:' : dosya ? 'Ek dosya gönderildi.' : '')
    if (yazi.length < 2) {
      setHata('En az 2 karakterlik bir mesaj yaz ya da video, fotoğraf, PDF ekle.')
      return
    }
    const temiz = baglanti ? `${yazi}\n${baglanti.url}` : yazi
    if (temiz.length > 2000) {
      setHata('Mesaj ve bağlantı birlikte çok uzun. Mesajı ya da bağlantıyı kısalt.')
      return
    }
    setGonderiyor(true)
    setHata(null)
    setBilgi(null)
    try {
      const ekYol = dosya ? await veri.ekYukle(ogrenci.id, dosya) : null
      await veri.donutYaz(ogrenci.id, temiz, ekYol)
      setMetin('')
      setAdres('')
      setDosya(null)
      setBilgi('Mesajın gönderildi — öğrenci ana ekranında hemen görecek.')
      await yukle()
    } catch (err) {
      setHata(hataMetni(err, 'Mesaj gönderilemedi.'))
    } finally {
      setGonderiyor(false)
    }
  }

  const profilMap = new Map(profiller.map(p => [p.id, p.ad_soyad]))
  const sonMesajlar = donutler.slice(0, 3)

  return (
    <section className="optik-kagit bolum-kutu koc-mesaj-kutusu" aria-labelledby="hizli-mesaj-baslik">
      <div className="bolum-ust">
        <div>
          <h2 id="hizli-mesaj-baslik" className="bolum-baslik">
            Öğrenciye doğrudan mesaj / dönüt
          </h2>
          <p className="ikincil-yazi">
            Programı olmasa bile öğrencinin Bugün ekranında hemen görünür.
          </p>
        </div>
        <span className="ikincil-yazi sayisal">{donutler.length} mesaj</span>
      </div>

      {yazabilir ? (
        <form onSubmit={gonder} className="form-yigin" noValidate>
          <div className="ders-secici-satir" aria-label="Hızlı motivasyon mesajları">
            {HIZLI_MESAJLAR.map(m => (
              <button
                key={m}
                type="button"
                className="ders-hap"
                disabled={gonderiyor}
                onClick={() => {
                  setMetin(m)
                  setHata(null)
                  setBilgi(null)
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="alan">
            <label htmlFor="mesaj-video" className="alan__alt-etiket">
              Video bağlantısı (isteğe bağlı)
            </label>
            <input
              id="mesaj-video"
              type="url"
              inputMode="url"
              autoComplete="off"
              className="girdi"
              maxLength={900}
              value={adres}
              disabled={gonderiyor}
              placeholder="Beğendiğin videonun adresini yapıştır"
              onChange={e => {
                setAdres(e.target.value)
                setHata(null)
              }}
            />
          </div>

          <div className="mesaj-yaz-satir">
            <input
              type="text"
              className="girdi"
              maxLength={1000}
              value={metin}
              disabled={gonderiyor}
              placeholder={`${ogrenci.ad_soyad} için kısa dönüt veya motivasyon mesajı yaz...`}
              aria-label="Öğrenciye mesaj"
              onChange={e => {
                setMetin(e.target.value)
                setHata(null)
              }}
            />
            <label className="dugme dugme--ikincil dosya-sec-etiket">
              <input
                type="file"
                accept="image/*,application/pdf"
                disabled={gonderiyor}
                onChange={e => setDosya(e.target.files?.[0] ?? null)}
              />
              <span>{dosya ? '📎 Seçildi' : '📷 Ek'}</span>
            </label>
            <button type="submit" className="dugme dugme--ana" disabled={gonderiyor}>
              {gonderiyor ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </div>
          {dosya && (
            <div className="dosya-secili-satir">
              <span className="ikincil-yazi">Ek: {dosya.name}</span>
              <button
                type="button"
                className="baglanti-kucuk"
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                onClick={() => setDosya(null)}
              >
                Kaldır
              </button>
            </div>
          )}

          {hata && (
            <p className="metin-hata" role="alert">
              {hata}
            </p>
          )}
          {bilgi && (
            <p className="bilgi-kutusu" role="status">
              {bilgi}
            </p>
          )}
        </form>
      ) : (
        <p className="ikincil-yazi">Mesaj yazmayı yalnız öğrencinin kendi koçu yapabilir.</p>
      )}

      {!yukleniyor && sonMesajlar.length > 0 && (
        <div className="hizli-mesaj-gecmis">
          {sonMesajlar.map(d => {
            const yazan = d.yazan_id ? (profilMap.get(d.yazan_id) ?? 'Koç') : 'Koç'
            return (
              <div key={d.id} className="hizli-mesaj-satir">
                <div className="hizli-mesaj-satir__ust">
                  <span className="donut-karti__yazan">{yazan}</span>
                  <div className="hizli-mesaj-satir__meta">
                    <span className={d.okundu ? 'rozet rozet--tamam' : 'rozet rozet--notr'}>
                      {d.okundu ? 'Okundu' : 'Okunmadı'}
                    </span>
                    <span className="ikincil-yazi sayisal">{zamanMetni(d.olusturma, simdi)}</span>
                  </div>
                </div>
                <BaglantiliMetin metin={d.metin} className="hizli-mesaj-satir__metin" />
                {d.ek_yol && <EkGoruntule yol={d.ek_yol} />}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
