import { bugun, gunEkle } from '../tarih'
import type {
  Ders,
  Hedef,
  Kayit,
  Kaynak,
  Konu,
  OgrenciOzet,
  Profil,
  Rol,
  VeriKaynagi,
  YeniHesap,
  YeniKayit,
} from './arayuz'

const DERSLER: readonly Ders[] = [
  { id: 1, ad: 'Türkçe', sira: 1 },
  { id: 2, ad: 'Matematik', sira: 2 },
  { id: 3, ad: 'Fen Bilimleri', sira: 3 },
  { id: 4, ad: 'T.C. İnkılap Tarihi ve Atatürkçülük', sira: 4 },
  { id: 5, ad: 'Din Kültürü ve Ahlak Bilgisi', sira: 5 },
  { id: 6, ad: 'İngilizce', sira: 6 },
]

const KONU_ADLARI: ReadonlyArray<[number, readonly string[]]> = [
  [1, [
    "Sözcükte Anlam",
    "Cümlede Anlam",
    "Paragrafta Konu ve Ana Düşünce",
    "Paragrafta Yardımcı Düşünce",
    "Paragrafın Yapısı",
    "Metinden Çıkarım ve Yorumlama",
    "Anlatım Biçimleri ve Düşünceyi Geliştirme",
    "Sözel Mantık ve Muhakeme",
    "Görsel, Grafik ve Tablo Okuma",
    "Metin Türleri ve Söz Sanatları",
    "Fiilimsiler",
    "Cümlenin Ögeleri",
    "Fiilde Çatı",
    "Cümle Türleri",
    "Anlatım Bozuklukları",
    "Yazım Kuralları",
    "Noktalama İşaretleri",
  ]],
  [2, [
    "Çarpanlar ve Katlar",
    "Üslü İfadeler",
    "Kareköklü İfadeler",
    "Veri Analizi",
    "Basit Olayların Olma Olasılığı",
    "Cebirsel İfadeler ve Özdeşlikler",
    "Doğrusal Denklemler",
    "Eşitsizlikler",
    "Üçgenler",
    "Eşlik ve Benzerlik",
    "Dönüşüm Geometrisi",
    "Geometrik Cisimler",
  ]],
  [3, [
    "Mevsimlerin Oluşumu",
    "İklim ve Hava Hareketleri",
    "DNA ve Genetik Kod",
    "Kalıtım",
    "Mutasyon ve Modifikasyon",
    "Adaptasyon",
    "Biyoteknoloji",
    "Basınç",
    "Periyodik Sistem",
    "Fiziksel ve Kimyasal Değişimler",
    "Kimyasal Tepkimeler",
    "Asitler ve Bazlar",
    "Maddenin Isı ile Etkileşimi",
    "Türkiye'de Kimya Endüstrisi",
    "Basit Makineler",
    "Besin Zinciri ve Enerji Akışı",
    "Enerji Dönüşümleri (Fotosentez ve Solunum)",
    "Madde Döngüleri ve Çevre Sorunları",
    "Sürdürülebilir Kalkınma",
    "Elektrik Yükleri ve Elektriklenme",
    "Elektrik Yüklü Cisimler",
    "Elektrik Enerjisinin Dönüşümü",
  ]],
  [4, [
    "Avrupa'daki Gelişmeler ve Osmanlı",
    "Mustafa Kemal'in Öğrenim ve Fikir Hayatı",
    "Mustafa Kemal'in Askerlik Hayatı",
    "I. Dünya Savaşı ve Osmanlı Cepheleri",
    "Mondros, İşgaller, Cemiyetler ve Kuvâ-yı Millîye",
    "Millî Mücadele Hazırlık (Genelge ve Kongreler)",
    "Misakımillî, TBMM, Ayaklanmalar ve Sevr",
    "Doğu ve Güney Cepheleri",
    "Batı Cephesi, Maarif Kongresi ve Tekâlif-i Millîye",
    "Mudanya, Lozan ve Millî Mücadele'de Sanat",
    "Atatürk İlkeleri",
    "Siyasi ve Hukuk Alanında İnkılaplar",
    "Eğitim, Kültür ve Toplumsal Alanda İnkılaplar",
    "Ekonomi ve Sağlık Alanında İnkılaplar",
    "Demokratikleşme Çabaları",
    "Atatürk Dönemi Türk Dış Politikası",
    "Atatürk'ün Ölümü ve Sonrası",
  ]],
  [5, [
    "Kader, Kaza ve Evrendeki Yasalar",
    "İnsanın İradesi, Sorumluluğu ve Kader Kavramları",
    "Hz. Musa ve Âyetü'l-Kürsî",
    "İslam'da Paylaşma ve Yardımlaşma",
    "Zekât ve Sadaka İbadeti ve Faydaları",
    "Hz. Şuayb ve Mâûn Suresi",
    "Din, Birey ve Toplum",
    "Dinin Temel Gayesi (Beş Temel Esas)",
    "Hz. Yusuf ve Asr Suresi",
    "Hz. Muhammed'in Doğruluğu, Merhameti ve İstişaresi",
    "Hz. Muhammed'in Cesaret, Hak Gözetme ve İnsana Değeri",
    "Kureyş Suresi ve Anlamı",
    "İslam Dininin Temel Kaynakları",
    "Kur'an-ı Kerim'in Ana Konuları ve Özellikleri",
    "Hz. Nuh (a.s.)",
  ]],
  [6, [
    "Friendship",
    "Teen Life",
    "In the Kitchen",
    "On the Phone",
    "The Internet",
    "Adventures",
    "Tourism",
    "Chores",
    "Science",
    "Natural Forces",
  ]],
]

const KONULAR: readonly Konu[] = KONU_ADLARI.flatMap(([ders_id, adlar]) =>
  adlar.map((ad, i) => ({ id: ders_id * 100 + i + 1, ders_id, ad, sira: i + 1 })),
)

const KONU_BY_ID = new Map<number, Konu>(KONULAR.map(k => [k.id, k]))
const KONU_BY_DERS = new Map<number, Konu[]>(
  DERSLER.map(d => [d.id, KONULAR.filter(k => k.ders_id === d.id)]),
)

const ORNEK_NOTLAR: readonly (string | null)[] = [
  null,
  null,
  null,
  'Yeni nesil sorularda süre tutarak çözdüm.',
  'Yanlış çıkan soruları tekrar inceledim.',
  'Konu özetini okuyup test çözdüm.',
  'Boş bıraktıklarımı koçuma soracağım.',
]

const KAYNAK_SABLONLARI: ReadonlyArray<{ ders_id: number | null; ad: string }> = [
  { ders_id: 2, ad: 'Örnek Matematik Soru Bankası' },
  { ders_id: 3, ad: 'Örnek Fen Bilimleri Test Kitabı' },
  { ders_id: 1, ad: 'Örnek Türkçe Paragraf Bankası' },
  { ders_id: null, ad: 'Örnek LGS Genel Deneme Fasikülü' },
]

const ORNEK_HEDEFLER: readonly Hedef[] = [
  {
    hayal: 'Bilgisayar mühendisi olup kendi uygulamalarımı geliştirmek.',
    lise: 'Örnek Fen Lisesi',
    puan: 472.5,
    soz: 'Her gün az da olsa masaya oturacağım, zorlandığım sorudan kaçmayacağım.',
  },
  {
    hayal: 'İyi bir lisede yeni arkadaşlar edinip bilim projelerine katılmak.',
    lise: 'Örnek Proje Anadolu Lisesi',
    puan: 455,
    soz: 'Yanlış çıkan soruları ertesi gün mutlaka tekrar çözeceğim.',
  },
  {
    hayal: 'Mimarlık okuyup doğayla uyumlu yapılar tasarlamak.',
    lise: 'Örnek Anadolu Lisesi',
    puan: 438.25,
    soz: 'Telefonu çalışma saatinde başka odada bırakacağım.',
  },
  {
    hayal: 'Doktor olup insanlara faydalı olmak.',
    lise: 'Örnek Fen Lisesi',
    puan: 481,
    soz: 'Eksik konularımı ertelemeden koçumla konuşacağım.',
  },
  {
    hayal: 'Yabancı dilimi geliştirip dünyayı gezmek ve çevirmen olmak.',
    lise: 'Örnek Sosyal Bilimler Lisesi',
    puan: 428.5,
    soz: 'Her gün en az bir paragraf testi çözeceğim.',
  },
  {
    hayal: 'Robotik ve elektrik alanında kendi tasarımlarımı üretmek.',
    lise: 'Örnek Mesleki ve Teknik Anadolu Lisesi',
    puan: 412,
    soz: 'Küçük adımlarla da olsa düzenimi bozmayacağım.',
  },
  {
    hayal: 'Kendi hızımda ilerleyip sınav günü elimden gelenin en iyisini yapmak.',
    lise: 'Örnek Anadolu Lisesi',
    puan: null,
    soz: 'Kendime güveneceğim ve dinlenmeyi de unutmayacağım.',
  },
]

const VARSAYILAN_SIFRE = 'deneme123'
const KULLANICI_ADI_DESENI = /^[a-z0-9._]{3,30}$/
const TARIH_DESENI = /^\d{4}-\d{2}-\d{2}$/
const GECERLI_ROLLER: readonly Rol[] = ['ogrenci', 'ogretmen', 'yonetici']

type OgrenciDuzeni = 'duzenli' | 'orta' | 'sari' | 'kirmizi' | 'kayitsiz'

function rastgeleUretici(tohum: number): () => number {
  let s = tohum >>> 0
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

function personelMi(p: Profil): boolean {
  return p.rol === 'ogretmen' || p.rol === 'yonetici'
}

function ogrenciDuzeni(siraNo: number): OgrenciDuzeni {
  if (siraNo === 26) return 'kayitsiz'
  if (siraNo === 1) return 'duzenli'
  if (siraNo === 2) return 'sari'
  if (siraNo === 3) return 'kirmizi'
  if (siraNo === 4) return 'orta'
  if (siraNo % 7 === 0) return 'kirmizi'
  if (siraNo % 5 === 0) return 'sari'
  if (siraNo % 3 === 0) return 'orta'
  return 'duzenli'
}

function kocIdBelirle(ogrenciNo: number): string {
  // İlk 5 öğretmene 4'er, son 2 öğretmene 3'er öğrenci (toplam 26).
  if (ogrenciNo <= 20) return `ogretmen-${Math.ceil(ogrenciNo / 4)}`
  return `ogretmen-${5 + Math.ceil((ogrenciNo - 20) / 3)}`
}

export function demoKaynagi(): VeriKaynagi {
  const simdi = bugun()
  const rng = rastgeleUretici(20261228)
  const tamSayi = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  const profilListesi: Profil[] = [
    {
      id: 'yonetici-1',
      ad_soyad: 'Örnek Yönetici',
      kullanici_adi: 'yonetici',
      rol: 'yonetici',
      koc_id: null,
      aktif: true,
    },
  ]

  for (let i = 1; i <= 7; i++) {
    profilListesi.push({
      id: `ogretmen-${i}`,
      ad_soyad: `Örnek Öğretmen ${i}`,
      kullanici_adi: `ogretmen${i}`,
      rol: 'ogretmen',
      koc_id: null,
      aktif: true,
    })
  }

  for (let i = 1; i <= 26; i++) {
    profilListesi.push({
      id: `ogrenci-${i}`,
      ad_soyad: `Örnek Öğrenci ${i}`,
      kullanici_adi: `ogrenci${i}`,
      rol: 'ogrenci',
      koc_id: kocIdBelirle(i),
      aktif: true,
    })
  }

  const sifreler = new Map<string, string>(profilListesi.map(p => [p.id, VARSAYILAN_SIFRE]))
  const kaynakListesi: Kaynak[] = []
  const kayitListesi: Kayit[] = []
  const hedefler = new Map<string, Hedef>()

  // Öğrencilerin yarısında (13/26) uydurma hedef olsun: ogrenci1 dolu, ogrenci2 boş.
  for (let i = 1; i <= 26; i += 2) {
    const sablon = ORNEK_HEDEFLER[((i - 1) / 2) % ORNEK_HEDEFLER.length]
    if (sablon) hedefler.set(`ogrenci-${i}`, { ...sablon })
  }

  let sonrakiProfilNo = 1
  let sonrakiKaynakId = 1
  let sonrakiKayitId = 1

  for (let i = 1; i <= 26; i++) {
    const ogrenciId = `ogrenci-${i}`
    const duzen = ogrenciDuzeni(i)

    const ogrenciKaynaklari: Kaynak[] = []
    if (duzen !== 'kayitsiz') {
      const kaynakSayisi = duzen === 'duzenli' ? 4 : 3
      for (let k = 0; k < kaynakSayisi; k++) {
        const sablon = KAYNAK_SABLONLARI[k]
        if (!sablon) continue
        const kaynak: Kaynak = {
          id: sonrakiKaynakId++,
          ogrenci_id: ogrenciId,
          ders_id: sablon.ders_id,
          ad: sablon.ad,
        }
        kaynakListesi.push(kaynak)
        ogrenciKaynaklari.push(kaynak)
      }
    }

    if (duzen === 'kayitsiz') continue

    const baslangicGeri =
      duzen === 'sari' ? (i === 2 ? 2 : tamSayi(2, 3))
        : duzen === 'kirmizi' ? (i === 3 ? 5 : tamSayi(4, 9))
          : 0

    for (let geri = 29; geri >= baslangicGeri; geri--) {
      const tarih = gunEkle(simdi, -geri)
      const zorunluGun =
        (i === 1 && (geri === 0 || geri === 1 || geri === 2 || geri === 4 || geri === 5 || geri === 10)) ||
        (geri === baslangicGeri && (duzen === 'sari' || duzen === 'kirmizi'))

      const olasilik =
        duzen === 'duzenli' ? 0.82
          : duzen === 'orta' ? 0.52
            : duzen === 'sari' ? 0.48
              : 0.34

      if (!zorunluGun && rng() > olasilik) continue

      const kayitAdedi =
        i === 1 && geri === 0 ? 2
          : duzen === 'duzenli' && rng() < 0.45 ? 2
            : 1

      for (let c = 0; c < kayitAdedi; c++) {
        // Ana dersler (Türkçe, Matematik, Fen) biraz daha sık seçilir.
        const dersHavuzu = [1, 1, 2, 2, 2, 3, 3, 4, 5, 6]
        const dersId = dersHavuzu[tamSayi(0, dersHavuzu.length - 1)] ?? 2
        const dersKonulari = KONU_BY_DERS.get(dersId) ?? []
        const konu = dersKonulari[tamSayi(0, dersKonulari.length - 1)]
        if (!konu) continue

        const uygunKaynaklar = ogrenciKaynaklari.filter(
          k => k.ders_id === dersId || k.ders_id === null,
        )
        const secilenKaynak =
          uygunKaynaklar.length > 0 && rng() < 0.75
            ? uygunKaynaklar[tamSayi(0, uygunKaynaklar.length - 1)] ?? null
            : null

        const sureSecenekleri = [20, 25, 30, 40, 45, 50, 60]
        const sure_dk = sureSecenekleri[tamSayi(0, sureSecenekleri.length - 1)] ?? 30
        const toplamSoru = Math.max(10, Math.round((sure_dk / 30) * tamSayi(14, 24)))
        const dogrulukOrani = duzen === 'duzenli' ? 0.72 + rng() * 0.2 : 0.55 + rng() * 0.28
        const dogru = Math.min(toplamSoru, Math.round(toplamSoru * dogrulukOrani))
        const kalan = toplamSoru - dogru
        const yanlis = Math.round(kalan * (0.5 + rng() * 0.35))
        const bos = kalan - yanlis
        const aciklama = ORNEK_NOTLAR[tamSayi(0, ORNEK_NOTLAR.length - 1)] ?? null

        kayitListesi.push({
          id: sonrakiKayitId++,
          ogrenci_id: ogrenciId,
          tarih,
          ders_id: dersId,
          konu_id: konu.id,
          kaynak_id: secilenKaynak ? secilenKaynak.id : null,
          sure_dk,
          dogru,
          yanlis,
          bos,
          aciklama,
        })
      }
    }
  }

  let aktifId: string | null = null

  function aktifKullanici(): Profil {
    if (!aktifId) throw new Error('Önce giriş yap.')
    const p = profilListesi.find(x => x.id === aktifId)
    if (!p || !p.aktif) {
      aktifId = null
      throw new Error('Bu hesap kullanıma kapalı. Yöneticiye başvur.')
    }
    return p
  }

  function tarihAraligindaMi(tarih: string): boolean {
    if (!TARIH_DESENI.test(tarih)) return false
    const suAn = bugun()
    return tarih >= gunEkle(suAn, -7) && tarih <= suAn
  }

  function kayitDogrula(ogrenciId: string, k: YeniKayit): void {
    if (!tarihAraligindaMi(k.tarih)) {
      throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
    }
    const konu = KONU_BY_ID.get(k.konu_id)
    if (!konu || konu.ders_id !== k.ders_id) {
      throw new Error('Seçilen konu bu derse ait değil.')
    }
    if (k.kaynak_id !== null) {
      const kaynak = kaynakListesi.find(x => x.id === k.kaynak_id && x.ogrenci_id === ogrenciId)
      if (!kaynak) throw new Error('Bu bilgi başka bir kayıtta kullanılıyor ya da artık yok.')
    }
    if (!Number.isInteger(k.sure_dk) || k.sure_dk < 1 || k.sure_dk > 720) {
      throw new Error('Süre 1 ile 720 dakika arasında olmalı.')
    }
    for (const [etiket, deger] of [
      ['Doğru', k.dogru],
      ['Yanlış', k.yanlis],
      ['Boş', k.bos],
    ] as const) {
      if (!Number.isInteger(deger) || deger < 0 || deger > 1000) {
        throw new Error(`${etiket} sayısı 0 ile 1000 arasında olmalı.`)
      }
    }
    if (k.aciklama !== null && k.aciklama.length > 500) {
      throw new Error('Not en çok 500 karakter olabilir.')
    }
  }

  return {
    async oturum() {
      if (!aktifId) return null
      return { ...aktifKullanici() }
    },

    async giris(kullaniciAdi, sifre) {
      const ad = kullaniciAdi.trim().replace(/İ/g, 'i').toLowerCase()
      const p = profilListesi.find(x => x.kullanici_adi === ad)
      if (!p || sifreler.get(p.id) !== sifre) {
        throw new Error('Kullanıcı adı ya da şifre yanlış.')
      }
      if (!p.aktif) {
        throw new Error('Bu hesap kullanıma kapalı. Yöneticiye başvur.')
      }
      aktifId = p.id
      return { ...p }
    },

    async cikis() {
      aktifId = null
    },

    async sifreDegistir(yeni) {
      const ben = aktifKullanici()
      if (typeof yeni !== 'string' || yeni.length < 8 || yeni === sifreler.get(ben.id)) {
        throw new Error('Şifre değiştirilemedi. En az 8 karakterli, eskisinden farklı bir şifre dene.')
      }
      sifreler.set(ben.id, yeni)
    },

    async dersler() {
      aktifKullanici()
      return DERSLER.map(d => ({ ...d }))
    },

    async konular() {
      aktifKullanici()
      return KONULAR.map(k => ({ ...k }))
    },

    async kaynaklar(ogrenciId) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return kaynakListesi
        .filter(k => k.ogrenci_id === ogrenciId)
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
        .map(k => ({ ...k }))
    },

    async kaynakEkle(ad, dersId) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
      }
      const temiz = ad.trim()
      if (temiz.length < 2 || temiz.length > 100) {
        throw new Error('Kaynak adı 2 ile 100 karakter arasında olmalı.')
      }
      if (dersId !== null && !DERSLER.some(d => d.id === dersId)) {
        throw new Error('Bu bilgi başka bir kayıtta kullanılıyor ya da artık yok.')
      }
      const yeni: Kaynak = {
        id: sonrakiKaynakId++,
        ogrenci_id: ben.id,
        ders_id: dersId,
        ad: temiz,
      }
      kaynakListesi.push(yeni)
      return { ...yeni }
    },

    async kayitlar(ogrenciId, baslangic) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return kayitListesi
        .filter(k => k.ogrenci_id === ogrenciId && k.tarih >= baslangic)
        .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id)
        .map(k => ({ ...k }))
    },

    async kayitEkle(k) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
      }
      kayitDogrula(ben.id, k)
      kayitListesi.push({
        ...k,
        id: sonrakiKayitId++,
        ogrenci_id: ben.id,
      })
    },

    async kayitGuncelle(id, k) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
      }
      const mevcut = kayitListesi.find(x => x.id === id && x.ogrenci_id === ben.id)
      if (!mevcut || !tarihAraligindaMi(mevcut.tarih)) {
        throw new Error('Kayıt değiştirilemedi. 7 günden eski kayıtlar kilitlidir.')
      }
      kayitDogrula(ben.id, k)
      mevcut.tarih = k.tarih
      mevcut.ders_id = k.ders_id
      mevcut.konu_id = k.konu_id
      mevcut.kaynak_id = k.kaynak_id
      mevcut.sure_dk = k.sure_dk
      mevcut.dogru = k.dogru
      mevcut.yanlis = k.yanlis
      mevcut.bos = k.bos
      mevcut.aciklama = k.aciklama
    },

    async kayitSil(id) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
      }
      const indeks = kayitListesi.findIndex(x => x.id === id && x.ogrenci_id === ben.id)
      const mevcut = indeks >= 0 ? kayitListesi[indeks] : undefined
      if (!mevcut || !tarihAraligindaMi(mevcut.tarih)) {
        throw new Error('Kayıt değiştirilemedi. 7 günden eski kayıtlar kilitlidir.')
      }
      kayitListesi.splice(indeks, 1)
    },

    async hedef(ogrenciId) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return null
      }
      const mevcut = hedefler.get(ogrenciId)
      return mevcut ? { ...mevcut } : null
    },

    async hedefKaydet(h) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      if (h.hayal !== null && h.hayal.length > 300) {
        throw new Error('Hayalin en çok 300 karakter olabilir.')
      }
      if (h.lise !== null && h.lise.length > 120) {
        throw new Error('Lise adı en çok 120 karakter olabilir.')
      }
      if (h.soz !== null && h.soz.length > 200) {
        throw new Error('Kendine sözün en çok 200 karakter olabilir.')
      }
      if (
        h.puan !== null &&
        (typeof h.puan !== 'number' || !Number.isFinite(h.puan) || h.puan < 100 || h.puan > 500)
      ) {
        throw new Error('Hedef puanı 100 ile 500 arasında olmalı.')
      }
      hedefler.set(ben.id, {
        hayal: h.hayal,
        lise: h.lise,
        puan: h.puan === null ? null : Math.round(h.puan * 100) / 100,
        soz: h.soz,
      })
    },

    async ogrenciOzetleri() {
      const ben = aktifKullanici()
      const sinir = gunEkle(bugun(), -7)
      const gorunenOgrenciler = profilListesi.filter(
        p => p.rol === 'ogrenci' && p.aktif && (personelMi(ben) || p.id === ben.id),
      )

      const ozetler: OgrenciOzet[] = gorunenOgrenciler.map(p => {
        const ogrenciKayitlari = kayitListesi.filter(k => k.ogrenci_id === p.id)
        let hafta_soru = 0
        let hafta_dk = 0
        const gunSeti = new Set<string>()
        let son_kayit: string | null = null

        for (const k of ogrenciKayitlari) {
          if (son_kayit === null || k.tarih > son_kayit) son_kayit = k.tarih
          if (k.tarih > sinir) {
            hafta_soru += k.dogru + k.yanlis + k.bos
            hafta_dk += k.sure_dk
            gunSeti.add(k.tarih)
          }
        }

        const gunler = Array.from(gunSeti).sort()
        return {
          ogrenci_id: p.id,
          ad_soyad: p.ad_soyad,
          koc_id: p.koc_id,
          hafta_soru,
          hafta_dk,
          hafta_gun: gunler.length,
          gunler,
          son_kayit,
        }
      })

      return ozetler.sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))
    },

    async profiller() {
      const ben = aktifKullanici()
      return profilListesi
        .filter(p => p.id === ben.id || p.id === ben.koc_id || personelMi(ben))
        .sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))
        .map(p => ({ ...p }))
    },

    async profilGuncelle(id, d) {
      const ben = aktifKullanici()
      if (ben.rol !== 'yonetici') {
        throw new Error('Bu işlem için yetkin yok ya da tarih 7 günden eski.')
      }
      const hedef = profilListesi.find(p => p.id === id)
      if (!hedef) {
        throw new Error('Kayıt değiştirilemedi. 7 günden eski kayıtlar kilitlidir.')
      }
      if (id === ben.id && d.aktif === false) {
        throw new Error('Kendi hesabını kapatamazsın.')
      }
      if (d.ad_soyad !== undefined) {
        const temiz = d.ad_soyad.trim()
        if (temiz.length < 2 || temiz.length > 80) {
          throw new Error('Ad soyad 2 ile 80 karakter arasında olmalı.')
        }
      }
      if (d.koc_id !== undefined && d.koc_id !== null) {
        if (hedef.rol !== 'ogrenci') {
          throw new Error('Yalnız öğrenciye koç atanabilir.')
        }
        const koc = profilListesi.find(
          p => p.id === d.koc_id && (p.rol === 'ogretmen' || p.rol === 'yonetici'),
        )
        if (!koc) {
          throw new Error('Koç, öğretmen ya da yönetici olmalı.')
        }
      }
      if (d.ad_soyad !== undefined) hedef.ad_soyad = d.ad_soyad.trim()
      if (d.koc_id !== undefined) hedef.koc_id = d.koc_id
      if (d.aktif !== undefined) hedef.aktif = d.aktif
    },

    async hesapOlustur(h: YeniHesap) {
      const ben = aktifKullanici()
      if (ben.rol !== 'yonetici') {
        throw new Error('Bu işlem yalnız yöneticinin.')
      }
      if (typeof h.sifre !== 'string' || h.sifre.length < 8) {
        throw new Error('Şifre en az 8 karakter olmalı.')
      }
      if (typeof h.kullanici_adi !== 'string' || !KULLANICI_ADI_DESENI.test(h.kullanici_adi)) {
        throw new Error(
          'Kullanıcı adı 3-30 karakter olmalı; küçük harf, rakam, nokta ve alt çizgi kullan (Türkçe harf olmaz).',
        )
      }
      if (!GECERLI_ROLLER.includes(h.rol)) {
        throw new Error('Rol geçersiz.')
      }
      if (profilListesi.some(p => p.kullanici_adi === h.kullanici_adi)) {
        throw new Error('Bu kullanıcı adı alınmış.')
      }
      const adSoyad = h.ad_soyad.trim()
      if (adSoyad.length < 2 || adSoyad.length > 80) {
        throw new Error('Hesap açılamadı. Ad soyadı ve koçu kontrol et.')
      }
      const kocId = h.rol === 'ogrenci' ? (h.koc_id ?? null) : null
      if (kocId !== null) {
        const koc = profilListesi.find(
          p => p.id === kocId && (p.rol === 'ogretmen' || p.rol === 'yonetici'),
        )
        if (!koc) {
          throw new Error('Hesap açılamadı. Ad soyadı ve koçu kontrol et.')
        }
      }
      const yeniId = `hesap-${sonrakiProfilNo++}`
      profilListesi.push({
        id: yeniId,
        ad_soyad: adSoyad,
        kullanici_adi: h.kullanici_adi,
        rol: h.rol,
        koc_id: kocId,
        aktif: true,
      })
      sifreler.set(yeniId, h.sifre)
    },

    async sifreSifirla(id, sifre) {
      const ben = aktifKullanici()
      if (ben.rol !== 'yonetici') {
        throw new Error('Bu işlem yalnız yöneticinin.')
      }
      if (typeof sifre !== 'string' || sifre.length < 8) {
        throw new Error('Şifre en az 8 karakter olmalı.')
      }
      if (!profilListesi.some(p => p.id === id)) {
        throw new Error('Şifre sıfırlanamadı.')
      }
      sifreler.set(id, sifre)
    },
  }
}
