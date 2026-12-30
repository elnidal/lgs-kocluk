// Mehmet Akif Ersoy Ortaokulu LGS Kaynak, Deneme ve YouTube Kanalı Rehberi.
export interface KaynakGrubu {
  seviye: string
  tur: 'kitap' | 'deneme' | 'youtube'
  ogeler: readonly string[]
}

export interface DersRehberi {
  dersId: number
  dersAdi: string
  gruplar: readonly KaynakGrubu[]
}

export const KAYNAK_REHBERI: readonly DersRehberi[] = [
  {
    dersId: 1,
    dersAdi: 'Türkçe',
    gruplar: [
      { seviye: 'Temel', tur: 'kitap', ogeler: ['Yanıt Kolay – Türkçe Soru Bankası', 'Zeka Küpü Başlangıç – Türkçe Soru Bankası', 'Muba Başlangıç – Türkçe Soru Bankası'] },
      { seviye: 'Kolay SB', tur: 'kitap', ogeler: ['Fenomen A – Türkçe Soru Bankası', 'Bilfen Temel – Türkçe Soru Bankası', 'Sadık Uygun Yeni Nesil – Türkçe Soru Bankası', 'Karekök Kanlı Canlı – Türkçe Soru Bankası', 'Zeka Küpü Süper – Türkçe Soru Bankası'] },
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['Hız Yayınları Türkçe Soru Bankası', 'Ulti Türkçe', 'Karekök Türkçe Soru Bankası', 'Limit Türkçe Soru Bankası', 'Nar Test Türkçe Soru Bankası', 'Fenomen İkiz – Türkçe Soru Bankası', 'Ankara Güçlendiren – Türkçe Soru Bankası', 'Karekök Yeni Nesil – Türkçe Soru Bankası', 'Av Yayınları Türkçe SB'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Son Viraj Formula 1 Serisi Türkçe', 'Paraf Mor – Türkçe Soru Bankası', 'Sinan Kuzucu Yeni Nesil – Türkçe Soru Bankası', 'Okyanus Master – Türkçe Soru Bankası', 'Mozaik Yeni Nesil – Türkçe Soru Bankası', 'Fenomen B – Türkçe Soru Bankası'] },
      { seviye: 'Üst Seviye', tur: 'kitap', ogeler: ['Challenger – Türkçe Seçici Soru Bankası', 'PUBG – Türkçe Üst Düzey Soru Bankası'] },
      { seviye: 'Denemeler', tur: 'deneme', ogeler: ['Okyanus Master 20 Türkçe Denemesi', 'Karekök LGS Türkçe Denemeleri', 'Liderler Karması 8 Yayın 16 Türkçe Deneme', 'Nitelik Süper Türkçe Yeni Nesil Deneme', 'Marka Yayınları LGS Genel Türkçe 3 Deneme', 'Sinan Kuzucu İlk Doz 20 Sarmal Türkçe Deneme', 'Ankara Güçlendiren 32 Haftalık Türkçe Kazanım Denemeleri', 'Kafa Dengi Challenger Sarmal Türkçe Deneme', 'Mozaik Klon 14 Türkçe Deneme', 'Av Yayınları Türkçe 12\'li Deneme'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Tonguç LGS Hazırlık', 'Türkçenin Kurdu', 'Haluk Seyit', 'Neslihan Çopur', 'Hız Yayınları', 'Derslike', 'KR Akademi 6 7 8'] },
    ],
  },
  {
    dersId: 2,
    dersAdi: 'Matematik',
    gruplar: [
      { seviye: '0\'dan Başlangıç', tur: 'kitap', ogeler: ['Hiper Matematik (Başlangıç Seviyesi Etkinlikli)', 'Zeka Küpü – Temel Matematik Soru Bankası'] },
      { seviye: 'Kolay SB', tur: 'kitap', ogeler: ['Newton Adım Adım Zirveye Matematik', 'Yanıt Yayınları Matematik', 'Atölyem Matematik', 'Fenomen A – Matematik Soru Bankası', 'Yanıt – Matematik Temel/Orta SB'] },
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['Sinan Kuzucu Kazanımmatik Matematik', 'Hız Yayınları Matematik Soru Bankası', 'Ankara – Güçlendiren Matematik Soru Bankası', 'Av Yayınları Matematik SB'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Nitelik B+ – Matematik Soru Bankası', 'Sinan Kuzucu – Matematik Soru Bankası', 'Fenomen B – Matematik Soru Bankası', 'Mozaik – Matematik Yeni Nesil Soru Bankası', 'Günay Zoom Matematik', 'Okyanus Master – Matematik Soru Bankası'] },
      { seviye: 'Üst Seviye', tur: 'kitap', ogeler: ['PUBG – Matematik Üst Düzey Soru Bankası', 'Challenger – Matematik Seçici Soru Bankası'] },
      { seviye: 'Denemeler', tur: 'deneme', ogeler: ['Özdebir Matematik Denemeleri', 'Fenomen LGS Matematik 28 Deneme', 'Hız Yayınları 36 Haftalık Matematik Kazanım Denemeleri', 'Tonguç LGSmatik Matematik Denemeleri', 'Nitelik Süper Matematik Tamamı Çözümlü Deneme', 'Sinan Kuzucu İlk Doz Matematik Sarmal Deneme', 'Altın Karma LGS Matematik 10x20 Deneme', 'Paraf Prf Matematik 22 Deneme', 'Okyanus Master 20 Matematik Denemesi', 'Mozaik Hit 32\'li Matematik Deneme', 'Ankara Güçlendiren Matematik Branş Denemeleri'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Hız Yayınları İMT Hoca', 'Partikül Matematik', 'Çopur Hoca', 'LGS & Lise Hocam', 'Tonguç LGS Hazırlık', 'Benim Hocam Ortaokul', 'KR Akademi 6 7 8', 'Derslike'] },
    ],
  },
  {
    dersId: 3,
    dersAdi: 'Fen Bilimleri',
    gruplar: [
      { seviye: 'Kolay SB', tur: 'kitap', ogeler: ['Sadık Uygun Yayınları Fen', 'Muba Yayınları Fen', 'Bilfen Temel Fen', 'Zeka Küpü Fen Başlangıç'] },
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['Ankara – Güçlendiren Fen Bilimleri Soru Bankası', 'Bilfen Protest Fen', 'Hız Yayınları Fen', 'Nitelik A Serisi Fen', 'Fenomen A Serisi Fen', 'Karekök – Fen Bilimleri Soru Bankası', 'Yanıt Fen', 'Zeka Küpü Süper Fen', 'Fenomen İkiz Fen', 'Av Yayınları Fen SB'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Okyanus Master Fen', 'Son Viraj Fen', 'Nartest Power Up Fen', 'Fenomen B Serisi Fen', 'Mozaik Fen', 'Sinan Kuzucu – Fen Bilimleri Soru Bankası'] },
      { seviye: 'Üst Seviye', tur: 'kitap', ogeler: ['PUBG Fen', 'Challenger Fen', 'Master Pro Seçici Fen'] },
      { seviye: 'Denemeler', tur: 'deneme', ogeler: ['Hiper Zeka Refresh Fen Bilimleri 21 Deneme (1. Dönem)', 'Altınkarma LGS Fen Bilimleri 10x20 Branş Deneme', 'LGS Güçlendiren 16 Haftalık Fen Kazanım Denemeleri', 'Ankara Kazandıran 16 Haftalık Fen Kazanım Denemeleri'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Meras Akademi', 'Hız Yayınları', 'Mehmet Hoca ile Fen', 'KR Akademi 6 7 8', 'Derslike', 'Benim Hocam Ortaokul', 'Tonguç LGS Hazırlık'] },
    ],
  },
  {
    dersId: 4,
    dersAdi: 'İnkılap Tarihi',
    gruplar: [
      { seviye: 'Kolay SB', tur: 'kitap', ogeler: ['Zeka Küpü İnkılap Başlangıç', 'Sadık Uygun İnkılap'] },
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['Nartest Tane Tane İnkılap Tarihi Soru Bankası', 'Adrenalin Yayınları İnkılap', 'Hız Yayınları İnkılap', 'Ankara İnkılap', 'Av Yayınları İnkılap SB'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Okyanus Master İnkılap', 'Son Viraj İnkılap', 'Fenomen B İnkılap'] },
      { seviye: 'Üst Seviye', tur: 'kitap', ogeler: ['Challenger Sosyal', 'PUBG Sosyal'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Sosyal Kale', 'KR Akademi 6 7 8', 'Benim Hocam Ortaokul', 'Sosyal Bilgiler Dersliği', 'Tonguç LGS Hazırlık'] },
    ],
  },
  {
    dersId: 5,
    dersAdi: 'Din Kültürü',
    gruplar: [
      { seviye: 'Kolay SB', tur: 'kitap', ogeler: ['Zeka Küpü Din Kültürü Başlangıç'] },
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['Dinlendiren Soru Bankası', 'Hız Yayınları Din Kültürü', 'Kurul Yayınları Din Kültürü', 'Eker Test (Konu Özetli)'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Fenomen B DKAB', 'Master DKAB – Okyanus', 'Nitelik Üst Düzey DKAB'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Cebrail Hoca', 'Hız Yayınları', 'Benim Hocam Ortaokul', 'KR Akademi 6 7 8', 'Tonguç LGS Hazırlık'] },
    ],
  },
  {
    dersId: 6,
    dersAdi: 'İngilizce',
    gruplar: [
      { seviye: 'Orta SB', tur: 'kitap', ogeler: ['More and More', 'Ahead with English', 'YDS Publishing', 'Master English Okyanus', 'Av Yayınları İngilizce SB'] },
      { seviye: 'Zor SB', tur: 'kitap', ogeler: ['Bilfen İngilizce Pro Seri', 'Nar Power Up İngilizce', 'Fenomen B İngilizce', 'Nitelik İngilizce'] },
      { seviye: 'Üst Seviye', tur: 'kitap', ogeler: ['PUBG İngilizce', 'Challenger İngilizce (Zor Kelime Ağırlıklı)'] },
      { seviye: 'YouTube Kanalları', tur: 'youtube', ogeler: ['Benim Hocam Ortaokul', 'KR Akademi 6 7 8', 'Hız Yayınları', 'Tonguç LGS Hazırlık'] },
    ],
  },
] as const
