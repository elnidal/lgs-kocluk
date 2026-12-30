// Aylara Göre Konu İşleniş Takvimi (Tüm Dersler). aylar: 1=Oca .. 12=Ara.
export interface TakvimSatiri {
  dersId: number
  dersAdi: string
  ayEtiketi: string
  aylar: readonly number[]
  konu: string
}

export const KONU_TAKVIMI: readonly TakvimSatiri[] = [
  // Matematik
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Eylül–Ekim', aylar: [9, 10], konu: 'Çarpanlar Katlar, Üslü Sayılar' },
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Kasım', aylar: [11], konu: 'Köklü Sayılar' },
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Aralık', aylar: [12], konu: 'Veri – Olasılık' },
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Ocak–Şubat', aylar: [1, 2], konu: 'Cebirsel İfadeler, Denklemler' },
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Mart', aylar: [3], konu: 'Geometri (Üçgenler, Eşlik, Pisagor)' },
  { dersId: 2, dersAdi: 'Matematik', ayEtiketi: 'Nisan', aylar: [4], konu: 'Dönüşüm Geometrisi, Geometrik Cisimler' },
  // Fen Bilimleri
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Eylül', aylar: [9], konu: 'Mevsimler – İklim' },
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Ekim', aylar: [10], konu: 'DNA – Genetik' },
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Kasım', aylar: [11], konu: 'Basınç' },
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Aralık', aylar: [12], konu: 'Madde – Endüstri' },
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Ocak', aylar: [1], konu: 'Basit Makineler' },
  { dersId: 3, dersAdi: 'Fen Bilimleri', ayEtiketi: 'Şubat–Mart', aylar: [2, 3], konu: 'Enerji Dönüşümleri – Elektrik' },
  // İnkılap Tarihi
  { dersId: 4, dersAdi: 'İnkılap Tarihi', ayEtiketi: 'Eylül–Ekim', aylar: [9, 10], konu: 'Kurtuluş Savaşı' },
  { dersId: 4, dersAdi: 'İnkılap Tarihi', ayEtiketi: 'Kasım–Aralık', aylar: [11, 12], konu: 'Çağdaş Türkiye, Atatürk İlkeleri' },
  { dersId: 4, dersAdi: 'İnkılap Tarihi', ayEtiketi: 'Ocak–Mart', aylar: [1, 2, 3], konu: 'Demokrasi, Çağdaşlaşma, Değerlendirme Ünitesi' },
  // Türkçe
  { dersId: 1, dersAdi: 'Türkçe', ayEtiketi: 'Eylül–Ekim', aylar: [9, 10], konu: 'Fiilimsiler, Sözcükte Anlam' },
  { dersId: 1, dersAdi: 'Türkçe', ayEtiketi: 'Kasım', aylar: [11], konu: 'Cümlede Anlam, Dil Bilgisi (Cümle Türleri)' },
  { dersId: 1, dersAdi: 'Türkçe', ayEtiketi: 'Aralık', aylar: [12], konu: 'Yazım – Noktalama, Söz Sanatları' },
  { dersId: 1, dersAdi: 'Türkçe', ayEtiketi: 'Ocak–Mart', aylar: [1, 2, 3], konu: 'Paragraf, Anlatım Bozukluğu, Metin Türleri' },
  // İngilizce
  { dersId: 6, dersAdi: 'İngilizce', ayEtiketi: 'Her ay 1 ünite', aylar: [9, 10, 11, 12, 1, 2, 3, 4, 5], konu: 'Friendship, Teen Life, In the Kitchen, Internet vs.' },
  // Din Kültürü
  { dersId: 5, dersAdi: 'Din Kültürü', ayEtiketi: 'Eylül–Ekim', aylar: [9, 10], konu: 'Melek – Ahiret İnancı' },
  { dersId: 5, dersAdi: 'Din Kültürü', ayEtiketi: 'Kasım–Aralık', aylar: [11, 12], konu: 'Kur\'an – Hz. Muhammed' },
  { dersId: 5, dersAdi: 'Din Kültürü', ayEtiketi: 'Ocak–Mart', aylar: [1, 2, 3], konu: 'Ahlak – İbadet – Değerlendirme' },
] as const

export function tarihAyNo(tarih: string): number {
  return Number(tarih.slice(5, 7)) || 1
}
