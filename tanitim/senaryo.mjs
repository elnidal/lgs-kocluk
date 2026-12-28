// LGS Koçluk Takip tanıtım videosu senaryosu.
// Tüm seçiciler src/ekranlar ve src/parcalar dosyalarından doğrulanmıştır.

async function ogrenciOlarakHazirla(s) {
  await s.git('/giris?demo')
  await s.bas('.demo-ipucu__dugmeler button:text-is("Öğrenci")')
  await s.goster('h1.sayfa-baslik:text-is("Bugün")')
}

async function ogretmenOlarakHazirla(s) {
  await s.git('/giris?demo')
  await s.bas('.demo-ipucu__dugmeler button:text-is("Öğretmen")')
  await s.goster('h1.sayfa-baslik:text-is("Öğrenciler")')
}

async function ogretmenOgrenci1Hazirla(s) {
  await ogretmenOlarakHazirla(s)
  await s.bas('a.ogrenci-satiri[href="/ogrenci/ogrenci-1"]')
  await s.goster('h1.sayfa-baslik:text-is("Örnek Öğrenci 1")')
}

export const sahneler = [
  {
    id: 'acilis',
    bolum: null,
    baslik: 'lgs.dersdinliyorum.com',
    altBilgi: 'Deneme sürümü: lgs.dersdinliyorum.com/giris?demo',
    anlatim:
      'LGS Koçluk Takip, öğrencinin günlük çalışmasını kaydettiği, öğretmeninin düzenli takip ettiği sade bir çalışma defteridir.',
    duzen: 'yazi',
    adimlar: async (s) => {
      await s.bekle(300)
    },
  },

  {
    id: 'ogrenci-giris',
    bolum: 'ogrenci',
    baslik: 'Giriş yap',
    anlatim:
      'Telefondan kendi hesabınla ya da deneme sürümündeki Öğrenci düğmesiyle giriş yaparsın. Açılan ilk ekran Bugün sayfasıdır.',
    duzen: 'telefon',
    adimlar: async (s) => {
      await s.git('/giris?demo')
      await s.goster('.demo-ipucu__dugmeler button:text-is("Öğrenci")')
      await s.bekle(650)
      await s.bas('.demo-ipucu__dugmeler button:text-is("Öğrenci")')
      await s.goster('h1.sayfa-baslik:text-is("Bugün")')
      await s.bekle(700)
    },
  },

  {
    id: 'ogrenci-bugun',
    bolum: 'ogrenci',
    baslik: 'Bugün ve görevler',
    anlatim:
      'Bugünün görevlerini burada görür, bitirdiğin görevin kabarcığına basıp yaptım olarak işaretlersin. Altında son yedi günün çalışma kabarcıkları görünür.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.goster('#bugun-gorevler-baslik')
      await s.bekle(800)
      await s.bas(
        'section[aria-labelledby="bugun-gorevler-baslik"] .gorev-satiri:has-text("Paragrafta Konu ve Ana Düşünce") button.gorev-kabarcik-dugme',
      )
      await s.bekle(900)
      await s.goster('section[aria-label="Son 7 gün çalışma özeti"]')
      await s.bekle(900)
    },
  },

  {
    id: 'ogrenci-calisma-ekle',
    bolum: 'ogrenci',
    baslik: 'Çalışma ekle',
    anlatim:
      'Çalışma ekle düğmesine basıp ders, konu, süre ile doğru ve yanlış sayılarını girersin. Çalışmayı kaydet deyince kayıt Bugünkü kayıtların listesine eklenir.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('a[href="/ekle"]:has-text("+ Çalışma ekle")')
      await s.goster('h1.sayfa-baslik:text-is("Çalışma ekle")')
      await s.bas('.ders-izgara button[aria-label="Matematik"]')
      await s.sec('#form-konu', 'Üslü İfadeler')
      await s.bas('.hazir-sureler button:text-is("30 dk")')
      await s.yaz('#form-dogru', '18')
      await s.yaz('#form-yanlis', '2')
      await s.yaz('#form-bos', '0')
      await s.bekle(500)
      await s.bas('button[type="submit"]:text-is("Çalışmayı kaydet")')
      await s.goster('#bugun-kayitlar-baslik')
      await s.goster('section[aria-labelledby="bugun-kayitlar-baslik"] .kayit-listesi')
      await s.bekle(900)
    },
  },

  {
    id: 'ogrenci-denemeler',
    bolum: 'ogrenci',
    baslik: 'Denemeler',
    anlatim:
      'Denemeler sekmesinde Deneme ekle deyip doğru ve yanlışları yazarsın, net kendiliğinden hesaplanır. Denemeyi kaydet ile sonuç çizelgeye eklenir.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('nav.alt-menu a[href="/denemeler"]')
      await s.goster('h1.sayfa-baslik:text-is("Denemeler")')
      await s.bas('button:text-is("+ Deneme ekle")')
      await s.yaz('#deneme-ad', 'Örnek Kurumsal Deneme 6')
      await s.yaz('#deneme-d-1', '18')
      await s.yaz('#deneme-y-1', '1')
      await s.yaz('#deneme-d-2', '16')
      await s.yaz('#deneme-y-2', '3')
      await s.yaz('#deneme-d-3', '18')
      await s.yaz('#deneme-y-3', '2')
      await s.goster('.deneme-form-toplam')
      await s.bekle(1100)
      await s.bas('button[type="submit"]:text-is("Denemeyi kaydet")')
      await s.goster('section[aria-label="Son deneme özeti"]')
      await s.bekle(900)
    },
  },

  {
    id: 'ogrenci-kitaplar',
    bolum: 'ogrenci',
    baslik: 'Kitaplar',
    anlatim:
      'Kitaplar sekmesinde çözdüğün soru bankalarını görürsün. Kaçıncı testte kaldığını yazıp Kaydet düğmesine basınca ilerleme çubuğu güncellenir.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('nav.alt-menu a[href="/kitaplar"]')
      await s.goster('#devam-eden-kitaplar-baslik')
      await s.bekle(500)
      await s.yaz(
        'section[aria-labelledby="devam-eden-kitaplar-baslik"] .kitap-karti:has-text("Örnek Matematik Soru Bankası") input.kitap-hizli-girdi',
        '26',
      )
      await s.bas(
        'section[aria-labelledby="devam-eden-kitaplar-baslik"] .kitap-karti:has-text("Örnek Matematik Soru Bankası") button[type="submit"]:text-is("Kaydet")',
      )
      await s.bekle(700)
      await s.goster('#biten-kitaplar-baslik')
      await s.bekle(800)
    },
  },

  {
    id: 'ogrenci-hedefim',
    bolum: 'ogrenci',
    baslik: 'Hedefim',
    anlatim:
      'Hedefim sayfasında sınava kalan günü, günün sözünü ve kendi hedefini görürsün. İstediğinde Düzenle düğmesiyle hedefini yenileyebilirsin.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('nav.alt-menu a[href="/hedefim"]')
      await s.goster('section[aria-label="LGS geri sayımı"]')
      await s.bekle(900)
      await s.goster('figure[aria-label="Günün sözü"]')
      await s.bekle(800)
      await s.goster('section[aria-label="Yazdığın hedef"]')
      await s.bekle(1000)
    },
  },

  {
    id: 'ogrenci-gelisimim',
    bolum: 'ogrenci',
    baslik: 'Gelişimim',
    anlatim:
      'Bugün sayfasından Gelişimim ekranına geçince haftalık soru ve süre grafiklerini görürsün. Çalışma takvimi, ders dağılımı, deneme netleri ve konu doğruluğu aynı sayfada sıralanır.',
    duzen: 'telefon',
    tekBasinaHazirlik: ogrenciOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('nav.alt-menu a[href="/bugun"]')
      await s.goster('a[href="/gelisim"]')
      await s.bas('a[href="/gelisim"]')
      await s.goster('h1.sayfa-baslik:text-is("Gelişimim")')
      await s.bekle(700)
      await s.goster('section.grafik-kart:has(h2:text-is("Haftalık soru"))')
      await s.bekle(900)
      await s.goster('section.grafik-kart:has(h2:text-is("Çalışma takvimi"))')
      await s.bekle(900)
      await s.goster('section.grafik-kart:has(h2:text-is("Ders dağılımı"))')
      await s.bekle(900)
      await s.goster('section.grafik-kart:has(h2:text-is("Deneme netleri"))')
      await s.bekle(900)
      await s.goster('section.grafik-kart:has(h2:text-is("Konu doğruluğu"))')
      await s.bekle(900)
    },
  },

  {
    id: 'ogretmen-giris',
    bolum: 'ogretmen',
    baslik: 'Öğretmen girişi',
    anlatim:
      'Öğretmen tarafında tablet ekranından Öğretmen düğmesiyle giriş yaparsın. Açılan Öğrencilerim sekmesi yalnız senin öğrencilerini listeler.',
    duzen: 'tablet',
    gizliHazirlik: async (s) => {
      if (await s.varMi('a[href="/hesabim"]')) {
        await s.bas('a[href="/hesabim"]')
        await s.bas('button:text-is("Çıkış yap")')
        await s.goster('.demo-ipucu__dugmeler button:text-is("Öğretmen")')
      } else {
        await s.git('/giris?demo')
      }
    },
    tekBasinaHazirlik: async (s) => {
      await s.git('/giris?demo')
    },
    adimlar: async (s) => {
      await s.goster('.demo-ipucu__dugmeler button:text-is("Öğretmen")')
      await s.bekle(650)
      await s.bas('.demo-ipucu__dugmeler button:text-is("Öğretmen")')
      await s.goster('h1.sayfa-baslik:text-is("Öğrenciler")')
      await s.bekle(700)
    },
  },

  {
    id: 'ogretmen-ogrenciler',
    bolum: 'ogretmen',
    baslik: 'Öğrencilerim ve uyarılar',
    anlatim:
      'Kırmızı ve sarı rozetler birkaç gündür kayıt girmeyen ya da gerileyen öğrencileri en üste taşır. Yedi kabarcık son bir haftada hangi gün çalışıldığını gösterir.',
    duzen: 'tablet',
    tekBasinaHazirlik: ogretmenOlarakHazirla,
    adimlar: async (s) => {
      await s.goster('a.ogrenci-satiri[href="/ogrenci/ogrenci-3"]')
      await s.bekle(1400)
      await s.goster('a.ogrenci-satiri[href="/ogrenci/ogrenci-1"] .optik-hafta')
      await s.bekle(1400)
    },
  },

  {
    id: 'ogretmen-durum',
    bolum: 'ogretmen',
    baslik: 'Öğrenci durumu',
    anlatim:
      'Bir öğrenciye basınca Durum sekmesi açılır. Burada uyarıları, son otuz gün toplamlarını, hedefini ve derslere göre doğruluğunu görürsün.',
    duzen: 'tablet',
    tekBasinaHazirlik: ogretmenOlarakHazirla,
    adimlar: async (s) => {
      await s.bas('a.ogrenci-satiri[href="/ogrenci/ogrenci-1"]')
      await s.goster('h1.sayfa-baslik:text-is("Örnek Öğrenci 1")')
      await s.bekle(900)
      await s.goster('section[aria-label="Son 30 gün toplamları"]')
      await s.bekle(1100)
      await s.goster('section[aria-labelledby="ders-tablo-baslik"]')
      await s.bekle(1000)
    },
  },

  {
    id: 'ogretmen-gorev-ver',
    bolum: 'ogretmen',
    baslik: 'Görev ver',
    anlatim:
      'Program sekmesinde günün yanındaki Görev ekle düğmesine basıp ders, konu ve hedefini girersin. Görevi ekle deyince görev öğrencinin Bugün ekranına düşer.',
    duzen: 'tablet',
    tekBasinaHazirlik: ogretmenOgrenci1Hazirla,
    adimlar: async (s) => {
      await s.bas('div[role="tablist"] button[role="tab"]:text-is("Program")')
      await s.goster('section.program-gun--bugun')
      await s.bas('section.program-gun--bugun button:text-is("+ Görev ekle")')
      await s.sec('#gorev-ders', 'Matematik')
      await s.sec('#gorev-konu', 'Kareköklü İfadeler')
      await s.yaz('#gorev-baslik', 'Kareköklü İfadeler 2 test')
      await s.yaz('#gorev-soru', '25')
      await s.yaz('#gorev-dk', '35')
      await s.bekle(500)
      await s.bas('form.gorev-form button[type="submit"]:text-is("Görevi ekle")')
      await s.goster(
        'section.program-gun--bugun .gorev-satiri:has-text("Kareköklü İfadeler 2 test")',
      )
      await s.bekle(900)
    },
  },

  {
    id: 'ogretmen-not-yaz',
    bolum: 'ogretmen',
    baslik: 'Not yaz',
    anlatim:
      'Aynı sayfada Öğrenciye not yaz kutusundan değerlendirmeni yazıp Notu gönder düğmesine basarsın. Öğrenci notu okuduğunda burada Okundu yazar.',
    duzen: 'tablet',
    tekBasinaHazirlik: async (s) => {
      await ogretmenOgrenci1Hazirla(s)
      await s.bas('div[role="tablist"] button[role="tab"]:text-is("Program")')
    },
    adimlar: async (s) => {
      await s.goster('#ogrenci-notlar-baslik')
      await s.yaz(
        '#donut-metin',
        'Bu hafta düzenli çalışman çok iyi. Kareköklü ifadeler testindeki yanlışlara görüşmede bakalım.',
      )
      await s.bekle(500)
      await s.bas('button[type="submit"]:text-is("Notu gönder")')
      await s.goster('.donut-listesi .donut-karti:has-text("Kareköklü ifadeler testindeki")')
      await s.bekle(900)
    },
  },

  {
    id: 'ogretmen-gelisim',
    bolum: 'ogretmen',
    baslik: 'Gelişim grafikleri',
    anlatim:
      'Gelişim sekmesinde öğrencinin son sekiz haftalık soru, süre ve çalışma takvimini izlersin. Deneme netleri çizgisinden gidişatı hemen okuyabilirsin.',
    duzen: 'tablet',
    tekBasinaHazirlik: ogretmenOgrenci1Hazirla,
    adimlar: async (s) => {
      await s.bas('div[role="tablist"] button[role="tab"]:text-is("Gelişim")')
      await s.goster('.gelisim-ikili-izgara')
      await s.bekle(1100)
      await s.goster('section.grafik-kart:has(h2:text-is("Çalışma takvimi"))')
      await s.bekle(1100)
      await s.goster('section.grafik-kart:has(h2:text-is("Deneme netleri"))')
      await s.bekle(1100)
    },
  },

  {
    id: 'ogretmen-haftalik-ozet',
    bolum: 'ogretmen',
    baslik: 'Haftalık özet',
    anlatim:
      'Haftalık özet düğmesi o haftanın çalışmalarını, görevlerini, denemelerini ve notlarını tek sayfada toplar. Görüşme öncesi Yazdır / PDF düğmesiyle çıktı alabilirsin.',
    duzen: 'tablet',
    tekBasinaHazirlik: ogretmenOgrenci1Hazirla,
    adimlar: async (s) => {
      await s.bas('a[href="/ogrenci/ogrenci-1/ozet"]:text-is("Haftalık özet")')
      await s.goster('h1.sayfa-baslik:text-is("Haftalık özet")')
      await s.bekle(1000)
      await s.goster('article.ozet-sayfa')
      await s.bekle(1100)
      await s.goster('#ozet-gorev-baslik')
      await s.bekle(1100)
      await s.goster('button:text-is("Yazdır / PDF")')
      await s.bekle(1200)
    },
  },

  {
    id: 'kapanis',
    bolum: null,
    baslik: 'Düzenli takip, sade akış',
    altBilgi: 'lgs.dersdinliyorum.com',
    anlatim:
      'Öğrenci olarak her akşam birkaç dakikada çalışmanı gir. Öğretmen olarak haftada bir uyarılara ve haftalık özete bak.',
    duzen: 'yazi',
    adimlar: async (s) => {
      await s.bekle(300)
    },
  },
]
