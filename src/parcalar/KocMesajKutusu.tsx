import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Donut, Profil } from '../veri/arayuz'
import { useOturum } from '../veri/baglam'
import { hataMetni, zamanMetni } from '../yardimcilar'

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
    const temiz = metin.trim()
    if (temiz.length < 2) {
      setHata('En az 2 karakterlik bir mesaj yaz.')
      return
    }
    setGonderiyor(true)
    setHata(null)
    setBilgi(null)
    try {
      await veri.donutYaz(ogrenci.id, temiz)
      setMetin('')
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
            <button type="submit" className="dugme dugme--ana" disabled={gonderiyor}>
              {gonderiyor ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </div>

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
                <p className="hizli-mesaj-satir__metin">{d.metin}</p>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
