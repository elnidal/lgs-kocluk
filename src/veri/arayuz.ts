// Ekranlar veriye yalnız bu sözleşme üzerinden ulaşır.
export type Rol = 'ogrenci' | 'ogretmen' | 'yonetici'
export interface Profil { id: string; ad_soyad: string; kullanici_adi: string; rol: Rol; koc_id: string | null; aktif: boolean }
export interface Ders { id: number; ad: string; sira: number }
export interface Konu { id: number; ders_id: number; ad: string; sira: number }
export interface Kaynak { id: number; ogrenci_id: string; ders_id: number | null; ad: string }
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
/** Boş bırakılan alan null'dur. puan: 100-500. */
export interface Hedef { hayal: string | null; lise: string | null; puan: number | null; soz: string | null }
export interface YeniGorev {
  tarih: string; ders_id: number | null; konu_id: number | null; baslik: string
  hedef_soru: number | null; hedef_dk: number | null; aciklama: string | null
}
/** tamamlandi: öğrencinin işaretlediği an ya da null. */
export interface Gorev extends YeniGorev { id: number; ogrenci_id: string; tamamlandi: string | null }
export interface Donut { id: number; ogrenci_id: string; yazan_id: string | null; metin: string; okundu: string | null; olusturma: string }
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
  kaynakEkle(ad: string, dersId: number | null): Promise<Kaynak>
  /** Yeniden eskiye sıralı. */
  kayitlar(ogrenciId: string, baslangic: string): Promise<Kayit[]>
  kayitEkle(k: YeniKayit): Promise<void>
  kayitGuncelle(id: number, k: YeniKayit): Promise<void>
  kayitSil(id: number): Promise<void>
  /** Henüz yazılmadıysa null. */
  hedef(ogrenciId: string): Promise<Hedef | null>
  hedefKaydet(h: Hedef): Promise<void>
  /** Tarih aralığı (iki uç dahil), tarihe sonra ekleniş sırasına göre. */
  gorevler(ogrenciId: string, baslangic: string, bitis: string): Promise<Gorev[]>
  /** Her görevi her öğrenciye ekler; biri olmazsa hiçbiri eklenmez. Yalnız koçu ya da yönetici. */
  gorevEkle(ogrenciIdler: string[], gorevler: YeniGorev[]): Promise<void>
  gorevGuncelle(id: number, g: YeniGorev): Promise<void>
  gorevSil(id: number): Promise<void>
  /** Yalnız görevin sahibi öğrenci. */
  gorevIsaretle(id: number, bitti: boolean): Promise<void>
  /** Yeniden eskiye. */
  donutler(ogrenciId: string): Promise<Donut[]>
  donutYaz(ogrenciId: string, metin: string): Promise<void>
  /** Yalnız yazan. */
  donutSil(id: number): Promise<void>
  donutOkundu(id: number): Promise<void>
  ogrenciOzetleri(): Promise<OgrenciOzet[]>
  profiller(): Promise<Profil[]>
  profilGuncelle(id: string, d: Partial<Pick<Profil, 'ad_soyad' | 'koc_id' | 'aktif'>>): Promise<void>
  hesapOlustur(h: YeniHesap): Promise<void>
  sifreSifirla(id: string, sifre: string): Promise<void>
}
