import { analizGirdisi } from '../analiz'
import { bugun, gunEkle } from '../tarih'
import { haftaPazartesi } from '../yardimcilar'
import type {
  Birim,
  Deneme,
  DenemeSonucu,
  Ders,
  Donut,
  Gorev,
  GunlukRutin,
  Hedef,
  Kayit,
  Kaynak,
  KaynakBilgisi,
  Konu,
  OgrenciOzet,
  Profil,
  Rol,
  VeriKaynagi,
  YeniDeneme,
  YeniGorev,
  YeniHesap,
  YeniKayit,
} from './arayuz'

const DERSLER: readonly Ders[] = [
  { id: 1, ad: 'Türkçe', sira: 1, deneme_soru: 20 },
  { id: 2, ad: 'Matematik', sira: 2, deneme_soru: 20 },
  { id: 3, ad: 'Fen Bilimleri', sira: 3, deneme_soru: 20 },
  { id: 4, ad: 'T.C. İnkılap Tarihi ve Atatürkçülük', sira: 4, deneme_soru: 10 },
  { id: 5, ad: 'Din Kültürü ve Ahlak Bilgisi', sira: 5, deneme_soru: 10 },
  { id: 6, ad: 'İngilizce', sira: 6, deneme_soru: 10 },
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

const KAYNAK_SABLONLARI: ReadonlyArray<{
  ders_id: number | null
  ad: string
  birim: Birim
  toplam: number | null
}> = [
  { ders_id: 2, ad: 'Örnek Matematik Soru Bankası', birim: 'test', toplam: 40 },
  { ders_id: 3, ad: 'Örnek Fen Bilimleri Test Kitabı', birim: 'sayfa', toplam: 220 },
  { ders_id: 1, ad: 'Örnek Türkçe Paragraf Bankası', birim: 'test', toplam: null },
  { ders_id: null, ad: 'Örnek LGS Genel Deneme Fasikülü', birim: 'deneme', toplam: 10 },
  { ders_id: 4, ad: 'Örnek İnkılap Tarihi Soru Bankası', birim: 'test', toplam: 25 },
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
const GECERLI_BIRIMLER: readonly Birim[] = ['test', 'sayfa', 'deneme']
const DENEME_EN_ERKEN = '2026-08-01'
const DENEME_YOK = 'Deneme değiştirilemedi. Silinmiş olabilir.'
const GOREV_YOK = 'Görev değiştirilemedi. Silinmiş olabilir ya da bu öğrencinin koçu değilsin.'

const GENEL_GOREV_SABLONLARI: ReadonlyArray<{
  baslik: string
  hedef_soru: number | null
  hedef_dk: number | null
  aciklama: string | null
}> = [
  {
    baslik: 'Yanlış defterini gözden geçir',
    hedef_soru: null,
    hedef_dk: 25,
    aciklama: 'Son bir haftadaki yanlış soruları tekrar çözmeden geçme.',
  },
  {
    baslik: 'Süre tutarak deneme çözümü',
    hedef_soru: 90,
    hedef_dk: 155,
    aciklama: 'Sınav saatine yakın bir saatte kesintisiz uygula.',
  },
  {
    baslik: 'Günlük paragraf rutini',
    hedef_soru: 25,
    hedef_dk: 30,
    aciklama: null,
  },
  {
    baslik: 'Haftalık konu tekrar notlarını oku',
    hedef_soru: null,
    hedef_dk: 20,
    aciklama: 'Eksik hissettiğin başlıkları kenara not al.',
  },
]

const ORNEK_GOREV_ACIKLAMALARI: readonly (string | null)[] = [
  null,
  null,
  'Süre tutarak çöz, yanlışları işaretle.',
  'Önce kısa özet oku, ardından soruları çöz.',
  'Takıldığın soruları bir sonraki görüşmede birlikte bakalım.',
]

const ORNEK_DONUTLER: readonly string[] = [
  'Bu hafta düzenli çalışma ritmini koruman çok güzel. Matematikte yanlış çıkan soruları ertesi gün tekrar etmeyi sürdürelim.',
  'Paragraf hızında belirgin bir artış var. Fen Bilimleri tekrarını hafta sonuna bırakmadan parçalara bölebilirsin.',
  'Birkaç gündür tempon biraz düşmüş olabilir, hiç sorun değil. Bugün kısa bir testle yeniden başlayalım.',
  'Geçen haftaki programın büyük bölümünü tamamlamışsın, emeğine sağlık. Bu hafta yeni nesil sorulara biraz daha yer açtım.',
]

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
      off_gun: null,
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
      off_gun: null,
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
      off_gun: i % 3 === 0 ? null : i % 2 === 0 ? 6 : 7,
    })
  }

  const sifreler = new Map<string, string>(profilListesi.map(p => [p.id, VARSAYILAN_SIFRE]))
  const kaynakListesi: Kaynak[] = []
  const denemeListesi: Deneme[] = []
  const kayitListesi: Kayit[] = []
  const hedefler = new Map<string, Hedef>()
  const demoEkler = new Map<string, string>()
  const rutinListesi: GunlukRutin[] = [
    { ogrenci_id: 'ogrenci-1', tarih: bugun(), kitap_dk: 25, ekran_dk: 45, uyku_saati: '23:00', zorlayan: null },
    { ogrenci_id: 'ogrenci-1', tarih: gunEkle(bugun(), -1), kitap_dk: 30, ekran_dk: 60, uyku_saati: '23:15', zorlayan: 'Yeni nesil üslü ifadeler' },
  ]
  const gorevListesi: Gorev[] = []
  const donutListesi: Donut[] = []

  // Öğrencilerin yarısında (13/26) uydurma hedef olsun: ogrenci1 dolu, ogrenci2 boş.
  for (let i = 1; i <= 26; i += 2) {
    const sablon = ORNEK_HEDEFLER[((i - 1) / 2) % ORNEK_HEDEFLER.length]
    if (sablon) hedefler.set(`ogrenci-${i}`, { ...sablon })
  }

  let sonrakiProfilNo = 1
  let sonrakiKaynakId = 1
  let sonrakiDenemeId = 1
  let sonrakiKayitId = 1
  let sonrakiGorevId = 1
  let sonrakiDonutId = 1

  for (let i = 1; i <= 26; i++) {
    const ogrenciId = `ogrenci-${i}`
    const duzen = ogrenciDuzeni(i)

    const ogrenciKaynaklari: Kaynak[] = []
    if (duzen !== 'kayitsiz') {
      const kaynakSayisi = i === 1 ? 5 : duzen === 'duzenli' ? 4 : 3
      for (let k = 0; k < kaynakSayisi; k++) {
        const sablon = KAYNAK_SABLONLARI[k]
        if (!sablon) continue

        let biten = 0
        let bitis: string | null = null
        if (i === 1) {
          if (k === 0) biten = 24
          else if (k === 1) biten = 145
          else if (k === 2) biten = 18
          else if (k === 3) biten = 6
          else {
            biten = sablon.toplam ?? 25
            bitis = gunEkle(simdi, -11)
          }
        } else {
          const bitmisMi = k === kaynakSayisi - 1 && (i % 3 === 0 || (duzen === 'duzenli' && i % 2 === 0))
          if (bitmisMi) {
            biten = sablon.toplam ?? tamSayi(18, 35)
            bitis = gunEkle(simdi, -tamSayi(3, 24))
          } else if (sablon.toplam !== null) {
            const oran = duzen === 'duzenli' ? 0.45 + rng() * 0.4 : 0.15 + rng() * 0.45
            biten = Math.min(sablon.toplam - 1, Math.max(1, Math.round(sablon.toplam * oran)))
          } else {
            biten = tamSayi(6, 28)
          }
        }

        const kaynak: Kaynak = {
          id: sonrakiKaynakId++,
          ogrenci_id: ogrenciId,
          ders_id: sablon.ders_id,
          ad: sablon.ad,
          birim: sablon.birim,
          toplam: sablon.toplam,
          biten,
          bitis,
        }
        kaynakListesi.push(kaynak)
        // ogrenci1'in bitmiş 5. kitabı çalışma kayıtlarında kullanılmasın (silme testi için)
        if (!(i === 1 && k === 4)) {
          ogrenciKaynaklari.push(kaynak)
        }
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

  // Uydurma denemeler: ogrenci1'de 6 deneme (5 genel + 1 branş), diğer öğrencilerin çoğunda 3-6 genel deneme, birkaçında branş denemesi.
  function denemeTarihi(geriGun: number): string {
    const t = gunEkle(simdi, -geriGun)
    return t < DENEME_EN_ERKEN ? DENEME_EN_ERKEN : t
  }

  function rastgeleDenemeSonucu(dersId: number, basariTabani: number): DenemeSonucu {
    const soru = DERSLER.find(d => d.id === dersId)?.deneme_soru ?? 10
    const oran = Math.min(0.95, Math.max(0.35, basariTabani + (rng() - 0.5) * 0.18))
    const dogru = Math.min(soru, Math.max(0, Math.round(soru * oran)))
    const kalan = soru - dogru
    const yanlis = Math.min(kalan, Math.round(kalan * (0.45 + rng() * 0.4)))
    const bos = kalan - yanlis
    return { ders_id: dersId, dogru, yanlis, bos }
  }

  const ogrenci1Denemeleri: ReadonlyArray<{
    geriGun: number
    ad: string
    aciklama: string | null
    sonuclar: readonly DenemeSonucu[]
  }> = [
    {
      geriGun: 56,
      ad: 'Örnek Kurumsal Deneme 1',
      aciklama: 'Süre yönetiminde matematik bölümünde biraz zorlandım.',
      sonuclar: [
        { ders_id: 1, dogru: 15, yanlis: 3, bos: 2 },
        { ders_id: 2, dogru: 12, yanlis: 4, bos: 4 },
        { ders_id: 3, dogru: 15, yanlis: 3, bos: 2 },
        { ders_id: 4, dogru: 8, yanlis: 1, bos: 1 },
        { ders_id: 5, dogru: 8, yanlis: 2, bos: 0 },
        { ders_id: 6, dogru: 7, yanlis: 2, bos: 1 },
      ],
    },
    {
      geriGun: 43,
      ad: 'Örnek Kurumsal Deneme 2',
      aciklama: null,
      sonuclar: [
        { ders_id: 1, dogru: 16, yanlis: 3, bos: 1 },
        { ders_id: 2, dogru: 13, yanlis: 3, bos: 4 },
        { ders_id: 3, dogru: 16, yanlis: 2, bos: 2 },
        { ders_id: 4, dogru: 8, yanlis: 2, bos: 0 },
        { ders_id: 5, dogru: 9, yanlis: 1, bos: 0 },
        { ders_id: 6, dogru: 8, yanlis: 1, bos: 1 },
      ],
    },
    {
      geriGun: 31,
      ad: 'Örnek Kurumsal Deneme 3',
      aciklama: 'Türkçe paragraf sorularını daha hızlı bitirdim.',
      sonuclar: [
        { ders_id: 1, dogru: 17, yanlis: 2, bos: 1 },
        { ders_id: 2, dogru: 14, yanlis: 3, bos: 3 },
        { ders_id: 3, dogru: 16, yanlis: 3, bos: 1 },
        { ders_id: 4, dogru: 9, yanlis: 1, bos: 0 },
        { ders_id: 5, dogru: 8, yanlis: 1, bos: 1 },
        { ders_id: 6, dogru: 8, yanlis: 1, bos: 1 },
      ],
    },
    {
      geriGun: 21,
      ad: 'Sayısal Branş Denemesi 1',
      aciklama: 'Yalnız Matematik ve Fen Bilimleri çözüldü.',
      sonuclar: [
        { ders_id: 2, dogru: 16, yanlis: 2, bos: 2 },
        { ders_id: 3, dogru: 17, yanlis: 2, bos: 1 },
      ],
    },
    {
      geriGun: 13,
      ad: 'Örnek Kurumsal Deneme 4',
      aciklama: 'Fen deney sorularındaki 2 yanlışı tekrar çözdüm.',
      sonuclar: [
        { ders_id: 1, dogru: 17, yanlis: 2, bos: 1 },
        { ders_id: 2, dogru: 15, yanlis: 3, bos: 2 },
        { ders_id: 3, dogru: 17, yanlis: 2, bos: 1 },
        { ders_id: 4, dogru: 9, yanlis: 1, bos: 0 },
        { ders_id: 5, dogru: 9, yanlis: 1, bos: 0 },
        { ders_id: 6, dogru: 8, yanlis: 2, bos: 0 },
      ],
    },
    {
      geriGun: 3,
      ad: 'Örnek Kurumsal Deneme 5',
      aciklama: 'Süreyi iyi kullandım, son 10 dakikada boşlara döndüm.',
      sonuclar: [
        { ders_id: 1, dogru: 18, yanlis: 1, bos: 1 },
        { ders_id: 2, dogru: 16, yanlis: 2, bos: 2 },
        { ders_id: 3, dogru: 18, yanlis: 2, bos: 0 },
        { ders_id: 4, dogru: 9, yanlis: 1, bos: 0 },
        { ders_id: 5, dogru: 9, yanlis: 0, bos: 1 },
        { ders_id: 6, dogru: 9, yanlis: 1, bos: 0 },
      ],
    },
  ]

  for (const d of ogrenci1Denemeleri) {
    denemeListesi.push({
      id: sonrakiDenemeId++,
      ogrenci_id: 'ogrenci-1',
      tarih: denemeTarihi(d.geriGun),
      ad: d.ad,
      aciklama: d.aciklama,
      sonuclar: d.sonuclar.map(s => ({ ...s })),
    })
  }

  for (let i = 2; i <= 23; i++) {
    const ogrenciId = `ogrenci-${i}`
    const duzen = ogrenciDuzeni(i)
    const taban = duzen === 'duzenli' ? 0.76 : duzen === 'orta' ? 0.65 : 0.56
    const genelSayi = duzen === 'duzenli' ? tamSayi(4, 6) : tamSayi(3, 5)

    for (let g = 0; g < genelSayi; g++) {
      const geriGun = (genelSayi - g) * 11 + tamSayi(0, 3)
      const ilerleme = g * 0.02
      denemeListesi.push({
        id: sonrakiDenemeId++,
        ogrenci_id: ogrenciId,
        tarih: denemeTarihi(geriGun),
        ad: `Örnek Genel Deneme ${g + 1}`,
        aciklama: g === genelSayi - 1 && i % 3 === 0 ? 'Yanlış soruları tekrar inceledim.' : null,
        sonuclar: DERSLER.map(d => rastgeleDenemeSonucu(d.id, taban + ilerleme)),
      })
    }

    if (i === 2 || i === 4 || i === 7 || i === 11 || i === 15) {
      const bransDersleri = i % 2 === 0 ? [2, 3] : [1, 4, 6]
      denemeListesi.push({
        id: sonrakiDenemeId++,
        ogrenci_id: ogrenciId,
        tarih: denemeTarihi(tamSayi(5, 16)),
        ad: i % 2 === 0 ? 'Sayısal Branş Denemesi' : 'Sözel Branş Denemesi',
        aciklama: null,
        sonuclar: bransDersleri.map(dersId => rastgeleDenemeSonucu(dersId, taban + 0.03)),
      })
    }
  }

  // Uydurma görevler: öğrencilerin çoğuna (1..24) bu hafta ve geçen hafta 5-8 görev.
  const buHaftaBasi = haftaPazartesi(simdi)
  const gecenHaftaBasi = gunEkle(buHaftaBasi, -7)

  function rastgeleGorevOlustur(
    ogrenciId: string,
    tarih: string,
    bittiOlasiligi: number,
    zorlaDurum?: boolean,
  ): Gorev {
    const genelMi = rng() < 0.18
    let ders_id: number | null = null
    let konu_id: number | null = null
    let baslik: string
    let hedef_soru: number | null
    let hedef_dk: number | null
    let aciklama: string | null

    if (genelMi) {
      const sablon = GENEL_GOREV_SABLONLARI[tamSayi(0, GENEL_GOREV_SABLONLARI.length - 1)]!
      baslik = sablon.baslik
      hedef_soru = sablon.hedef_soru
      hedef_dk = sablon.hedef_dk
      aciklama = sablon.aciklama
    } else {
      const dersHavuzu = [1, 1, 2, 2, 2, 3, 3, 4, 5, 6]
      ders_id = dersHavuzu[tamSayi(0, dersHavuzu.length - 1)] ?? 2
      const dersKonulari = KONU_BY_DERS.get(ders_id) ?? []
      const konu = dersKonulari[tamSayi(0, dersKonulari.length - 1)]
      const konuSecili = konu !== undefined && rng() < 0.82
      konu_id = konuSecili ? konu.id : null
      baslik = konuSecili
        ? `${konu.ad} soru çözümü`
        : `${DERSLER.find(d => d.id === ders_id)?.ad ?? 'Ders'} konu tekrarı`
      const soruSecenekleri = [20, 25, 30, 40, 50]
      const dkSecenekleri = [25, 30, 40, 45, 60]
      hedef_soru = rng() < 0.8 ? (soruSecenekleri[tamSayi(0, soruSecenekleri.length - 1)] ?? 30) : null
      hedef_dk = rng() < 0.65 ? (dkSecenekleri[tamSayi(0, dkSecenekleri.length - 1)] ?? 30) : null
      aciklama = ORNEK_GOREV_ACIKLAMALARI[tamSayi(0, ORNEK_GOREV_ACIKLAMALARI.length - 1)] ?? null
    }

    const tamamlandiMi =
      zorlaDurum !== undefined
        ? zorlaDurum
        : tarih <= simdi && rng() < bittiOlasiligi

    return {
      id: sonrakiGorevId++,
      ogrenci_id: ogrenciId,
      tarih,
      ders_id,
      konu_id,
      baslik,
      hedef_soru,
      hedef_dk,
      aciklama,
      tamamlandi: tamamlandiMi ? `${tarih}T17:30:00.000Z` : null,
    }
  }

  for (let i = 1; i <= 24; i++) {
    const ogrenciId = `ogrenci-${i}`
    const duzen = ogrenciDuzeni(i)
    const bittiOlasiligi =
      duzen === 'duzenli' ? 0.78
        : duzen === 'orta' ? 0.55
          : duzen === 'sari' ? 0.35
            : 0.2

    if (i === 1) {
      // ogrenci1: bugün 3 görev (1 bitmiş, 2 bekliyor), dün ve 3 gün önce 1'er bekleyen görev.
      gorevListesi.push(
        {
          id: sonrakiGorevId++,
          ogrenci_id: ogrenciId,
          tarih: simdi,
          ders_id: 2,
          konu_id: 202,
          baslik: 'Üslü İfadeler yeni nesil test',
          hedef_soru: 30,
          hedef_dk: 40,
          aciklama: 'Zorlandığın soruları işaretle, birlikte bakalım.',
          tamamlandi: `${simdi}T13:15:00.000Z`,
        },
        {
          id: sonrakiGorevId++,
          ogrenci_id: ogrenciId,
          tarih: simdi,
          ders_id: 1,
          konu_id: 103,
          baslik: 'Paragrafta Konu ve Ana Düşünce',
          hedef_soru: 25,
          hedef_dk: 30,
          aciklama: 'Süre tutarak tek oturuşta çöz.',
          tamamlandi: null,
        },
        {
          id: sonrakiGorevId++,
          ogrenci_id: ogrenciId,
          tarih: simdi,
          ders_id: 3,
          konu_id: 303,
          baslik: 'DNA ve Genetik Kod tekrar',
          hedef_soru: 20,
          hedef_dk: 25,
          aciklama: null,
          tamamlandi: null,
        },
      )

      const dun = gunEkle(simdi, -1)
      const ucGunOnce = gunEkle(simdi, -3)
      gorevListesi.push(
        {
          id: sonrakiGorevId++,
          ogrenci_id: ogrenciId,
          tarih: dun,
          ders_id: 4,
          konu_id: 405,
          baslik: 'Mondros ve Kuvâ-yı Millîye soruları',
          hedef_soru: 20,
          hedef_dk: 25,
          aciklama: 'Kronoloji notlarına kısaca göz at.',
          tamamlandi: null,
        },
        {
          id: sonrakiGorevId++,
          ogrenci_id: ogrenciId,
          tarih: ucGunOnce,
          ders_id: 6,
          konu_id: 602,
          baslik: 'Teen Life kelime ve okuma',
          hedef_soru: 15,
          hedef_dk: 20,
          aciklama: null,
          tamamlandi: null,
        },
      )

      // Bu hafta toplam ~7 görev, geçen hafta toplam ~6 görev olacak şekilde doldur.
      for (const offset of [1, 2, 4, 5]) {
        const t = gunEkle(buHaftaBasi, offset)
        if (t !== simdi && t !== dun && t !== ucGunOnce) {
          gorevListesi.push(rastgeleGorevOlustur(ogrenciId, t, 0.8))
        }
      }
      for (const offset of [0, 1, 2, 4, 5, 6]) {
        const t = gunEkle(gecenHaftaBasi, offset)
        if (t !== dun && t !== ucGunOnce) {
          gorevListesi.push(rastgeleGorevOlustur(ogrenciId, t, 0.85))
        }
      }
      continue
    }

    for (const haftaBasi of [gecenHaftaBasi, buHaftaBasi]) {
      const adet = tamSayi(5, 8)
      for (let g = 0; g < adet; g++) {
        const gunOffset = g < 7 ? g : tamSayi(0, 6)
        const tarih = gunEkle(haftaBasi, gunOffset)
        gorevListesi.push(rastgeleGorevOlustur(ogrenciId, tarih, bittiOlasiligi))
      }
    }
  }

  // Uydurma dönütler: ogrenci1'de 1 okunmamış + 2 okunmuş, başka öğrencilerde birkaç dönüt.
  donutListesi.push(
    {
      id: sonrakiDonutId++,
      ogrenci_id: 'ogrenci-1',
      yazan_id: 'ogretmen-1',
      metin:
        'Bu hafta matematik düzenin çok iyi gidiyor. Bugünkü üslü ifadeler testinde takıldığın soruları işaretleyip getirirsen birlikte inceleyelim.',
      okundu: null,
      olusturma: `${simdi}T08:15:00.000Z`,
    },
    {
      id: sonrakiDonutId++,
      ogrenci_id: 'ogrenci-1',
      yazan_id: 'ogretmen-1',
      metin:
        'Paragraf alışkanlığını her güne yayman harika olmuş. Fen Bilimleri tekrarlarını da kısa parçalara bölersek hafta sonu daha rahat geçer.',
      okundu: `${gunEkle(simdi, -4)}T16:40:00.000Z`,
      olusturma: `${gunEkle(simdi, -5)}T11:20:00.000Z`,
    },
    {
      id: sonrakiDonutId++,
      ogrenci_id: 'ogrenci-1',
      yazan_id: 'yonetici-1',
      metin: 'Düzenli kayıt girerek haftanı takip etmen çok değerli, aynı istikrarla devam.',
      okundu: `${gunEkle(simdi, -8)}T18:05:00.000Z`,
      olusturma: `${gunEkle(simdi, -9)}T09:30:00.000Z`,
    },
  )

  for (const [idx, ogrenciNo] of [2, 3, 4, 5, 6, 9].entries()) {
    const ogrenciId = `ogrenci-${ogrenciNo}`
    const kocId = kocIdBelirle(ogrenciNo)
    const metin = ORNEK_DONUTLER[idx % ORNEK_DONUTLER.length] ?? ORNEK_DONUTLER[0]!
    const okunmusMu = idx % 2 === 1
    const olusturmaGunu = gunEkle(simdi, -(idx + 1))
    donutListesi.push({
      id: sonrakiDonutId++,
      ogrenci_id: ogrenciId,
      yazan_id: kocId,
      metin,
      okundu: okunmusMu ? `${gunEkle(olusturmaGunu, 1)}T15:10:00.000Z` : null,
      olusturma: `${olusturmaGunu}T10:00:00.000Z`,
    })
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

  function kocuMu(ben: Profil, ogrenciId: string): boolean {
    const hedef = profilListesi.find(p => p.id === ogrenciId && p.rol === 'ogrenci')
    if (!hedef) return false
    return ben.rol === 'yonetici' || (ben.rol === 'ogretmen' && hedef.koc_id === ben.id)
  }

  function gecerliTarihMi(tarih: string): boolean {
    if (!TARIH_DESENI.test(tarih)) return false
    const d = new Date(`${tarih}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === tarih
  }

  function gorevDogrula(g: YeniGorev): void {
    if (!gecerliTarihMi(g.tarih)) {
      throw new Error('Geçerli bir tarih seç.')
    }
    const temizBaslik = typeof g.baslik === 'string' ? g.baslik.trim() : ''
    if (temizBaslik.length < 2 || temizBaslik.length > 150) {
      throw new Error('Görev başlığı 2 ile 150 karakter arasında olmalı.')
    }
    if (g.ders_id !== null && !DERSLER.some(d => d.id === g.ders_id)) {
      throw new Error('Seçilen ders geçersiz.')
    }
    if (g.konu_id !== null) {
      if (g.ders_id === null) {
        throw new Error('Konu seçmek için önce ders seçmelisin.')
      }
      const konu = KONU_BY_ID.get(g.konu_id)
      if (!konu || konu.ders_id !== g.ders_id) {
        throw new Error('Seçilen konu bu derse ait değil.')
      }
    }
    if (
      g.hedef_soru !== null &&
      (!Number.isInteger(g.hedef_soru) || g.hedef_soru < 1 || g.hedef_soru > 1000)
    ) {
      throw new Error('Hedef soru sayısı 1 ile 1000 arasında olmalı.')
    }
    if (
      g.hedef_dk !== null &&
      (!Number.isInteger(g.hedef_dk) || g.hedef_dk < 1 || g.hedef_dk > 720)
    ) {
      throw new Error('Hedef süre 1 ile 720 dakika arasında olmalı.')
    }
    if (g.aciklama !== null && g.aciklama.length > 500) {
      throw new Error('Açıklama en çok 500 karakter olabilir.')
    }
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

    async kaynakEkle(ad, dersId, ek) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const temiz = ad.trim()
      if (temiz.length < 2 || temiz.length > 100) {
        throw new Error('Kitap adı 2 ile 100 karakter arasında olmalı.')
      }
      if (dersId !== null && !DERSLER.some(d => d.id === dersId)) {
        throw new Error('Seçilen ders geçersiz.')
      }
      const birim: Birim = ek?.birim ?? 'test'
      if (!GECERLI_BIRIMLER.includes(birim)) {
        throw new Error('Geçersiz birim seçildi.')
      }
      const toplam = ek?.toplam ?? null
      if (toplam !== null && (!Number.isInteger(toplam) || toplam < 1 || toplam > 5000)) {
        throw new Error('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
      }
      const yeni: Kaynak = {
        id: sonrakiKaynakId++,
        ogrenci_id: ben.id,
        ders_id: dersId,
        ad: temiz,
        birim,
        toplam,
        biten: 0,
        bitis: null,
      }
      kaynakListesi.push(yeni)
      return { ...yeni }
    },

    async kaynakGuncelle(id, k: KaynakBilgisi) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const mevcut = kaynakListesi.find(x => x.id === id && x.ogrenci_id === ben.id)
      if (!mevcut) {
        throw new Error('Kitap değiştirilemedi. Silinmiş olabilir.')
      }
      const temizAd = typeof k.ad === 'string' ? k.ad.trim() : ''
      if (temizAd.length < 2 || temizAd.length > 100) {
        throw new Error('Kitap adı 2 ile 100 karakter arasında olmalı.')
      }
      if (k.ders_id !== null && !DERSLER.some(d => d.id === k.ders_id)) {
        throw new Error('Seçilen ders geçersiz.')
      }
      if (!GECERLI_BIRIMLER.includes(k.birim)) {
        throw new Error('Geçersiz birim seçildi.')
      }
      if (k.toplam !== null && (!Number.isInteger(k.toplam) || k.toplam < 1 || k.toplam > 5000)) {
        throw new Error('Toplam 1 ile 5000 arasında bir tam sayı olmalı.')
      }
      if (!Number.isInteger(k.biten) || k.biten < 0 || k.biten > 5000) {
        throw new Error('Biten sayı 0 ile 5000 arasında olmalı.')
      }
      if (k.toplam !== null && k.biten > k.toplam) {
        throw new Error('Biten sayı toplamdan büyük olamaz.')
      }
      if (k.bitis !== null) {
        if (!gecerliTarihMi(k.bitis) || k.bitis > bugun()) {
          throw new Error('Bitiş tarihi bugünden ileri olamaz.')
        }
      }
      mevcut.ad = temizAd
      mevcut.ders_id = k.ders_id
      mevcut.birim = k.birim
      mevcut.toplam = k.toplam
      mevcut.biten = k.biten
      mevcut.bitis = k.bitis
    },

    async kaynakSil(id) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const indeks = kaynakListesi.findIndex(x => x.id === id && x.ogrenci_id === ben.id)
      if (indeks < 0) {
        throw new Error('Kitap silinemedi. Zaten silinmiş olabilir.')
      }
      if (kayitListesi.some(k => k.kaynak_id === id)) {
        throw new Error('Bu kitap çalışma kayıtlarında kullanılıyor, silinemez.')
      }
      kaynakListesi.splice(indeks, 1)
    },

    async denemeler(ogrenciId) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return denemeListesi
        .filter(d => d.ogrenci_id === ogrenciId)
        .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id)
        .map(d => ({
          ...d,
          sonuclar: d.sonuclar.map(s => ({ ...s })),
        }))
    },

    async denemeKaydet(id, d: YeniDeneme) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const mevcut = id !== null
        ? denemeListesi.find(x => x.id === id && x.ogrenci_id === ben.id)
        : null
      if (id !== null && !mevcut) {
        throw new Error(DENEME_YOK)
      }
      const suAn = bugun()
      if (!gecerliTarihMi(d.tarih) || d.tarih < DENEME_EN_ERKEN || d.tarih > suAn) {
        throw new Error('Deneme tarihi 1 Ağustos 2026 ile bugün arasında olmalı.')
      }
      const temizAd = typeof d.ad === 'string' ? d.ad.trim() : ''
      if (temizAd.length < 2 || temizAd.length > 100) {
        throw new Error('Deneme adı 2 ile 100 karakter arasında olmalı.')
      }
      if (d.aciklama !== null && d.aciklama.length > 500) {
        throw new Error('Not en çok 500 karakter olabilir.')
      }
      if (!Array.isArray(d.sonuclar) || d.sonuclar.length === 0) {
        throw new Error('En az bir ders sonucu girmelisin.')
      }

      const gorulenDersler = new Set<number>()
      const temizSonuclar: DenemeSonucu[] = []
      for (const s of d.sonuclar) {
        const ders = DERSLER.find(x => x.id === s.ders_id)
        if (!ders || ders.deneme_soru === null) {
          throw new Error('Seçilen ders geçersiz.')
        }
        if (gorulenDersler.has(s.ders_id)) {
          throw new Error('Aynı ders bir denemede iki kez girilemez.')
        }
        gorulenDersler.add(s.ders_id)
        if (
          !Number.isInteger(s.dogru) || s.dogru < 0 ||
          !Number.isInteger(s.yanlis) || s.yanlis < 0 ||
          !Number.isInteger(s.bos) || s.bos < 0
        ) {
          throw new Error('Doğru, yanlış ve boş sayıları 0 ya da büyük tam sayı olmalı.')
        }
        if (s.dogru + s.yanlis + s.bos !== ders.deneme_soru) {
          throw new Error('Doğru, yanlış ve boş toplamı dersin soru sayısına eşit olmalı.')
        }
        temizSonuclar.push({
          ders_id: s.ders_id,
          dogru: s.dogru,
          yanlis: s.yanlis,
          bos: s.bos,
        })
      }

      if (mevcut) {
        mevcut.tarih = d.tarih
        mevcut.ad = temizAd
        mevcut.aciklama = d.aciklama
        mevcut.sonuclar = temizSonuclar
      } else {
        denemeListesi.push({
          id: sonrakiDenemeId++,
          ogrenci_id: ben.id,
          tarih: d.tarih,
          ad: temizAd,
          aciklama: d.aciklama,
          sonuclar: temizSonuclar,
        })
      }
    },

    async denemeSil(id) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const indeks = denemeListesi.findIndex(x => x.id === id && x.ogrenci_id === ben.id)
      if (indeks < 0) {
        throw new Error(DENEME_YOK)
      }
      denemeListesi.splice(indeks, 1)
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

    async rutinler(ogrenciId, baslangic) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return rutinListesi
        .filter(r => r.ogrenci_id === ogrenciId && r.tarih >= baslangic)
        .sort((a, b) => b.tarih.localeCompare(a.tarih))
        .map(r => ({ ...r }))
    },

    async rutinKaydet(r) {
      const ben = aktifKullanici()
      if (ben.rol !== 'ogrenci') {
        throw new Error('Bu işlem için yetkin yok.')
      }
      const indeks = rutinListesi.findIndex(x => x.ogrenci_id === ben.id && x.tarih === r.tarih)
      const yeni: GunlukRutin = { ...r, ogrenci_id: ben.id }
      if (indeks >= 0) rutinListesi[indeks] = yeni
      else rutinListesi.push(yeni)
    },

    async gorevler(ogrenciId, baslangic, bitis) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return gorevListesi
        .filter(g => g.ogrenci_id === ogrenciId && g.tarih >= baslangic && g.tarih <= bitis)
        .sort((a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id)
        .map(g => ({ ...g }))
    },

    async gorevEkle(ogrenciIdler, yeniGorevler) {
      await this.gorevDagit(ogrenciIdler.map(ogrenci_id => ({ ogrenci_id, gorevler: yeniGorevler })))
    },

    async gorevDagit(atamalar) {
      const ben = aktifKullanici()
      for (const { ogrenci_id: ogrenciId } of atamalar) {
        if (!kocuMu(ben, ogrenciId)) {
          throw new Error('Bu işlem için yetkin yok. Yalnız kendi öğrencine görev ekleyebilirsin.')
        }
      }
      for (const g of atamalar.flatMap(a => a.gorevler)) {
        gorevDogrula(g)
      }

      const eklenecekler: Gorev[] = []
      for (const { ogrenci_id: ogrenciId, gorevler } of atamalar) {
        for (const g of gorevler) {
          eklenecekler.push({
            id: sonrakiGorevId++,
            ogrenci_id: ogrenciId,
            tarih: g.tarih,
            ders_id: g.ders_id,
            konu_id: g.konu_id,
            baslik: g.baslik.trim(),
            hedef_soru: g.hedef_soru,
            hedef_dk: g.hedef_dk,
            aciklama: g.aciklama,
            tamamlandi: null,
          })
        }
      }
      gorevListesi.push(...eklenecekler)
    },

    async gorevGuncelle(id, g) {
      const ben = aktifKullanici()
      const mevcut = gorevListesi.find(x => x.id === id)
      if (!mevcut || !kocuMu(ben, mevcut.ogrenci_id)) {
        throw new Error(GOREV_YOK)
      }
      gorevDogrula(g)
      mevcut.tarih = g.tarih
      mevcut.ders_id = g.ders_id
      mevcut.konu_id = g.konu_id
      mevcut.baslik = g.baslik.trim()
      mevcut.hedef_soru = g.hedef_soru
      mevcut.hedef_dk = g.hedef_dk
      mevcut.aciklama = g.aciklama
    },

    async gorevSil(id) {
      const ben = aktifKullanici()
      const indeks = gorevListesi.findIndex(x => x.id === id)
      const mevcut = indeks >= 0 ? gorevListesi[indeks] : undefined
      if (!mevcut || !kocuMu(ben, mevcut.ogrenci_id)) {
        throw new Error(GOREV_YOK)
      }
      gorevListesi.splice(indeks, 1)
    },

    async gorevIsaretle(id, bitti) {
      const ben = aktifKullanici()
      const mevcut = gorevListesi.find(x => x.id === id)
      if (ben.rol !== 'ogrenci' || !mevcut || mevcut.ogrenci_id !== ben.id) {
        throw new Error(GOREV_YOK)
      }
      mevcut.tamamlandi = bitti ? (mevcut.tamamlandi ?? new Date().toISOString()) : null
    },

    async donutler(ogrenciId) {
      const ben = aktifKullanici()
      if (!personelMi(ben) && !(ben.rol === 'ogrenci' && ben.id === ogrenciId)) {
        return []
      }
      return donutListesi
        .filter(d => d.ogrenci_id === ogrenciId)
        .sort((a, b) => b.olusturma.localeCompare(a.olusturma) || b.id - a.id)
        .map(d => ({ ...d }))
    },

    async donutYaz(ogrenciId, metin, ekYol) {
      const ben = aktifKullanici()
      const ogrenciKendisi = ben.rol === 'ogrenci' && ben.id === ogrenciId
      if (!kocuMu(ben, ogrenciId) && !ogrenciKendisi) {
        throw new Error('Bu işlem için yetkin yok. Yalnız kendi öğrencine not yazabilirsin.')
      }
      const temiz = typeof metin === 'string' ? metin.trim() : ''
      if (temiz.length < 2 || temiz.length > 2000) {
        throw new Error('Not 2 ile 2000 karakter arasında olmalı.')
      }
      donutListesi.push({
        id: sonrakiDonutId++,
        ogrenci_id: ogrenciId,
        yazan_id: ben.id,
        metin: temiz,
        okundu: null,
        olusturma: new Date().toISOString(),
        ek_yol: ekYol ?? null,
      })
    },

    async ekYukle(ogrenciId, dosya) {
      const yol = `${ogrenciId}/${Date.now()}-${dosya.name}`
      demoEkler.set(yol, URL.createObjectURL(dosya))
      return yol
    },

    async ekBaglantisi(yol) {
      const mevcut = demoEkler.get(yol)
      if (!mevcut) throw new Error('Deneme sürümünde ek dosya yenilenince temizlenir.')
      return mevcut
    },

    async donutSil(id) {
      const ben = aktifKullanici()
      const indeks = donutListesi.findIndex(x => x.id === id)
      const mevcut = indeks >= 0 ? donutListesi[indeks] : undefined
      const izinli =
        mevcut &&
        mevcut.yazan_id === ben.id &&
        (kocuMu(ben, mevcut.ogrenci_id) || (ben.rol === 'ogrenci' && mevcut.ogrenci_id === ben.id))
      if (!izinli) {
        throw new Error('Dönüt silinemedi. Yalnız kendi yazdığını silebilirsin.')
      }
      donutListesi.splice(indeks, 1)
    },

    async donutOkundu(id) {
      const ben = aktifKullanici()
      const mevcut = donutListesi.find(x => x.id === id)
      if (ben.rol !== 'ogrenci' || !mevcut || mevcut.ogrenci_id !== ben.id) {
        throw new Error('Bu işlem için yetkin yok.')
      }
      mevcut.okundu = mevcut.okundu ?? new Date().toISOString()
    },

    async ogrenciOzetleri() {
      const ben = aktifKullanici()
      const suAn = bugun()
      const sinir = gunEkle(suAn, -7)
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

        let hafta_gorev = 0
        let hafta_gorev_biten = 0
        for (const g of gorevListesi) {
          if (g.ogrenci_id === p.id && g.tarih > sinir && g.tarih <= suAn) {
            hafta_gorev++
            if (g.tamamlandi !== null) hafta_gorev_biten++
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
          hafta_gorev,
          hafta_gorev_biten,
        }
      })

      return ozetler.sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))
    },

    async analizler() {
      const ben = aktifKullanici()
      return profilListesi
        .filter(p => p.rol === 'ogrenci' && p.aktif && (personelMi(ben) || p.id === ben.id))
        .map(p => analizGirdisi(
          p.id,
          kayitListesi.filter(k => k.ogrenci_id === p.id),
          denemeListesi.filter(d => d.ogrenci_id === p.id),
          DERSLER,
          bugun(),
        ))
    },

    async profiller() {
      const ben = aktifKullanici()
      return profilListesi
        .filter(p => p.id === ben.id || personelMi(ben))
        .sort((a, b) => a.ad_soyad.localeCompare(b.ad_soyad, 'tr'))
        .map(p => ({ ...p }))
    },

    async kocAdim() {
      const ben = aktifKullanici()
      if (!ben.koc_id) return null
      return profilListesi.find(p => p.id === ben.koc_id)?.ad_soyad ?? null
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
    },

    async offGunBelirle(ogrenciId, gun) {
      const ben = aktifKullanici()
      if (gun !== null && (!Number.isInteger(gun) || gun < 1 || gun > 7)) {
        throw new Error('Off günü 1 ile 7 arasında olmalı.')
      }
      const hedef = profilListesi.find(p => p.id === ogrenciId && p.rol === 'ogrenci' && p.aktif)
      const izinli =
        hedef &&
        (ben.rol === 'yonetici' ||
          (ben.rol === 'ogretmen' && hedef.koc_id === ben.id) ||
          (ben.rol === 'ogrenci' && hedef.id === ben.id))
      if (!izinli) {
        throw new Error('Off günü kaydedilemedi. Bu öğrenci için yetkin olmayabilir.')
      }
      hedef.off_gun = gun
    },

    async hesapDurumuDegistir(id, aktif) {
      const ben = aktifKullanici()
      if (ben.rol !== 'yonetici') {
        throw new Error('Bu işlem yalnız yöneticinin.')
      }
      if (id === ben.id && !aktif) {
        throw new Error('Kendi hesabını kapatamazsın.')
      }
      const hedef = profilListesi.find(p => p.id === id)
      if (!hedef) {
        throw new Error('Hesap durumu değiştirilemedi.')
      }
      hedef.aktif = aktif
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
        off_gun: null,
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
