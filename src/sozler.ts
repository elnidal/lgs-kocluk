import { gunFarki } from './yardimcilar'

/** Bu uygulama için yazıldı; kimseden alıntı değildir. Yeni söz eklemek için satır eklemek yeter. */
export const SOZLER = [
  'Büyük hedefler, küçük ama düzenli adımlarla yaklaşır.',
  'Bugün çözdüğün her soru, sınavdaki sana bir hediye.',
  'Yanlış yaptığın soru, sana neyi öğreneceğini gösteren sorudur.',
  'Dünkü senden bir adım ileride olman yeter.',
  'Zor gelen konu, en çok ilerleyeceğin konudur.',
  'Mükemmel gün bekleme, bugün yirmi dakikayla başla.',
  'Hayalini hatırla, sonra sıradaki soruya geç.',
  'Ara vermek pes etmek değildir. Dinlen ve geri dön.',
  'Anlamadığını sormak cesaret ister, sorarsan yol kısalır.',
  'Her gün biraz, bir günde çoktan daha güçlüdür.',
  'Bir deneme sonucu seni tanımlamaz, sana yol gösterir.',
  'Başlamak işin yarısı, devam etmek öteki yarısı.',
  'Kendini başkasıyla değil, geçen haftaki halinle karşılaştır.',
  'Dikkatini verdiğin yarım saat, dalgın geçen iki saatten değerlidir.',
  'Bugün zorlandığın soru, yarın kolay dediğin soru olabilir.',
  'Emek görünmez birikir, sonra bir anda fark edilir.',
  'Kendine verdiğin sözü tutmak en güzel başarıdır.',
  'Yavaş gitmek sorun değil, yeter ki yolda kal.',
  'Kitabın her bitirdiğin sayfası, hedefine giden yolun bir parçası.',
  'Kötü geçen bir gün, iyi geçecek haftayı bozamaz.',
  'Sen çalıştıkça hayalin biraz daha tanıdık bir yere dönüşür.',
] as const

/** Her gün bir sonraki söz; aynı gün herkes aynı sözü görür. */
export function gununSozu(tarih: string): string {
  const n = SOZLER.length
  return SOZLER[((gunFarki('2026-01-01', tarih) % n) + n) % n]!
}

/** Uygulama her açıldığında bir öncekinden farklı bir özlü söz seçer. */
export function acilisSozu(onceki?: string | null): string {
  const adaylar = onceki ? SOZLER.filter(s => s !== onceki) : SOZLER
  const secilen = adaylar[Math.floor(Math.random() * adaylar.length)] ?? SOZLER[0]!
  try {
    localStorage.setItem('lgs_son_soz', secilen)
  } catch {
    // Depolama kapalıysa sessizce geç.
  }
  return secilen
}

export function sonGosterilenSoz(): string | null {
  try {
    return localStorage.getItem('lgs_son_soz')
  } catch {
    return null
  }
}
