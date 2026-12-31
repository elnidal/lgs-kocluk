// Ekranlar veriye yalnız bu sözleşme üzerinden ulaşır.
export type Rol = 'ogrenci' | 'ogretmen' | 'yonetici'
export interface Profil { id: string; ad_soyad: string; kullanici_adi: string; rol: Rol; koc_id: string | null; aktif: boolean; off_gun: number | null }
/** deneme_soru: LGS'deki soru sayısı (20 ya da 10). */
export interface Ders { id: number; ad: string; sira: number; deneme_soru: number | null }
export interface Konu { id: number; ders_id: number; ad: string; sira: number }
export type Birim = 'test' | 'sayfa' | 'deneme'
/** toplam bilinmiyorsa null. bitis: kitabın bitirildiği gün; null ise sürüyor. biten <= toplam. */
export interface KaynakBilgisi { ad: string; ders_id: number | null; birim: Birim; toplam: number | null; biten: number; bitis: string | null }
export interface Kaynak extends KaynakBilgisi { id: number; ogrenci_id: string }
/** Tarihler 'YYYY-AA-GG' metnidir. */
export interface YeniKayit {
  tarih: string; ders_id: number; konu_id: number; kaynak_id: number | null
  sure_dk: number; dogru: number; yanlis: number; bos: number; aciklama: string | null
}
export interface Kayit extends YeniKayit { id: number; ogrenci_id: string }
/** Bugün dahil son 7 gün. gunler: kayıt girilen günler. */
export interface OgrenciOzet {
  ogrenci_id: string; ad_soyad: string; koc_id: string | null
  hafta_soru: number; hafta_dk: number; hafta_gun: number; gunler: string[]; son_kayit: string | null
  /** Son 7 günün görevleri ve bitenleri (ileri tarihli görev sayılmaz). */
  hafta_gorev: number; hafta_gorev_biten: number
}
/** Uyarı kurallarının girdisi (src/analiz.ts). son14: bugün dahil 14 gün; onceki14: ondan önceki 14 gün. */
export interface AnalizGirdisi {
  ogrenci_id: string; ilk_kayit: string | null
  son14_soru: number; onceki14_soru: number; son14_dogru: number
  /** Yalnız soru çözülen kayıtların süresi (konu çalışması sayılmaz). */
  son14_dk: number
  /** Hiç çalışılmamış ders listede yoktur. */
  dersler: { ders_id: number; son: string }[]
  /** Son 60 günde soru çözülen konular. */
  konular: { ders_id: number; konu_id: number; soru: number; dogru: number }[]
  /** Bütün derslerin girildiği son 6 deneme, yeniden eskiye. */
  denemeler: { tarih: string; dogru: number; yanlis: number }[]
  /** Branş dahil en son deneme. */
  son_deneme: { ders_id: number; bos: number }[]
}
/** Boş bırakılan alan null'dur. puan: 100-500. */
export interface Hedef { hayal: string | null; lise: string | null; puan: number | null; soz: string | null }
export interface GunlukRutin {
  ogrenci_id: string; tarih: string; kitap_dk: number; ekran_dk: number
  uyku_saati: string | null; zorlayan: string | null
}
export interface YeniGorev {
  tarih: string; ders_id: number | null; konu_id: number | null; baslik: string
  hedef_soru: number | null; hedef_dk: number | null; aciklama: string | null
  ek_yol?: string | null
}
export interface GorevAtamasi { ogrenci_id: string; gorevler: YeniGorev[] }
/** tamamlandi: öğrencinin işaretlediği an ya da null. */
export interface Gorev extends YeniGorev { id: number; ogrenci_id: string; tamamlandi: string | null }
export interface Donut {
  id: number; ogrenci_id: string; yazan_id: string | null; metin: string
  okundu: string | null; olusturma: string; ek_yol?: string | null
}
/** dogru + yanlis + bos = dersin deneme_soru sayısı. */
export interface DenemeSonucu { ders_id: number; dogru: number; yanlis: number; bos: number }
/** Yalnız girilen dersler bulunur (branş denemesi olabilir); en az bir ders. Tarih 2026-08-01 ile bugün arası. */
export interface YeniDeneme { tarih: string; ad: string; aciklama: string | null; sonuclar: DenemeSonucu[] }
export interface Deneme extends YeniDeneme { id: number; ogrenci_id: string }
export interface YeniHesap { ad_soyad: string; kullanici_adi: string; rol: Rol; koc_id: string | null; sifre: string }

/** Hata olursa kullanıcıya gösterilebilecek Türkçe iletili Error fırlatır. */
export interface VeriKaynagi {
  oturum(): Promise<Profil | null>
  giris(kullaniciAdi: string, sifre: string): Promise<Profil>
  cikis(): Promise<void>
  sifreDegistir(yeni: string): Promise<void>
  dersler(): Promise<Ders[]>
  konular(): Promise<Konu[]>
  kaynaklar(ogrenciId: string): Promise<Kaynak[]>
  kaynakEkle(ad: string, dersId: number | null, ek?: { birim: Birim; toplam: number | null }): Promise<Kaynak>
  kaynakGuncelle(id: number, k: KaynakBilgisi): Promise<void>
  /** Çalışma kaydında kullanılan kaynak silinemez. */
  kaynakSil(id: number): Promise<void>
  /** Yeniden eskiye. */
  denemeler(ogrenciId: string): Promise<Deneme[]>
  /** id null ise yeni deneme. Yalnız öğrencinin kendisi; ya hepsi ya hiçbiri kaydedilir. */
  denemeKaydet(id: number | null, d: YeniDeneme): Promise<void>
  denemeSil(id: number): Promise<void>
  /** Yeniden eskiye sıralı. */
  kayitlar(ogrenciId: string, baslangic: string): Promise<Kayit[]>
  kayitEkle(k: YeniKayit): Promise<void>
  kayitGuncelle(id: number, k: YeniKayit): Promise<void>
  kayitSil(id: number): Promise<void>
  /** Henüz yazılmadıysa null. */
  hedef(ogrenciId: string): Promise<Hedef | null>
  hedefKaydet(h: Hedef): Promise<void>
  rutinler(ogrenciId: string, baslangic: string): Promise<GunlukRutin[]>
  rutinKaydet(r: Omit<GunlukRutin, 'ogrenci_id'>): Promise<void>
  /** Tarih aralığı (iki uç dahil), tarihe sonra ekleniş sırasına göre. */
  gorevler(ogrenciId: string, baslangic: string, bitis: string): Promise<Gorev[]>
  /** Her görevi her öğrenciye ekler; biri olmazsa hiçbiri eklenmez. Yalnız koçu ya da yönetici. */
  /** Her öğrenciye kendi görev listesini tek işlemde yazar: ya hepsi eklenir ya hiçbiri. */
  gorevDagit(atamalar: GorevAtamasi[]): Promise<void>
  gorevEkle(ogrenciIdler: string[], gorevler: YeniGorev[]): Promise<void>
  gorevGuncelle(id: number, g: YeniGorev): Promise<void>
  gorevSil(id: number): Promise<void>
  /** Yalnız görevin sahibi öğrenci. */
  gorevIsaretle(id: number, bitti: boolean): Promise<void>
  /** Yeniden eskiye. */
  donutler(ogrenciId: string): Promise<Donut[]>
  donutYaz(ogrenciId: string, metin: string, ekYol?: string | null): Promise<void>
  /** Fotoğraf/PDF yükler ve saklanan yolu döndürür. */
  ekYukle(ogrenciId: string, dosya: File): Promise<string>
  /** Özel ek dosyasını açmak için kısa süreli imzalı bağlantı üretir. */
  ekBaglantisi(yol: string): Promise<string>
  /** Yalnız yazan. */
  donutSil(id: number): Promise<void>
  donutOkundu(id: number): Promise<void>
  ogrenciOzetleri(): Promise<OgrenciOzet[]>
  /** Görülebilen her etkin öğrenci için bir satır. */
  analizler(): Promise<AnalizGirdisi[]>
  profiller(): Promise<Profil[]>
  /** Öğrencinin kendi koçunun yalnız adı; koç yoksa null. */
  kocAdim(): Promise<string | null>
  profilGuncelle(id: string, d: Partial<Pick<Profil, 'ad_soyad' | 'koc_id'>>): Promise<void>
  /** Haftalık dinlenme (off) günü: 1 = Pazartesi .. 7 = Pazar, null = yok. Öğrenci kendi için, koç kendi öğrencisi için, yönetici herkes için ayarlar. */
  offGunBelirle(ogrenciId: string, gun: number | null): Promise<void>
  hesapDurumuDegistir(id: string, aktif: boolean): Promise<void>
  hesapOlustur(h: YeniHesap): Promise<void>
  sifreSifirla(id: string, sifre: string): Promise<void>
}
