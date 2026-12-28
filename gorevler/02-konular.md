# Görev 02: LGS konu listesi araştırması (yalnız rapor)

Hiçbir dosyayı değiştirme, komut çalıştırma. `supabase/migrations/0002_konular.sql` içindeki listeyi web'de araştırarak denetle ve LGS'ye göre ders ders kesin liste çıkar.

Kaynak sırası: MEB (ÖDSGM örnek soruları, 2027 LGS duyuruları, 8. sınıf öğretim programları ve ders kitapları, OGM/MEBİ), sonra son 3 yılın LGS soru dağılımları. 2026-2027'de 8. sınıfın hangi programı okuduğunu ayrıca doğrula. Bulamadığını uydurma, "doğrulanamadı" yaz.

Murat'ın kararı:
- Türkçede "Sözel Mantık ve Muhakeme" ile "Anlatım Bozuklukları" listede kalır.
- Paragraf / okuduğunu anlama çok önemli: koçun zayıf yeri görebileceği ayrı konulara böl (ör. ana düşünce, yardımcı düşünce, paragrafın yapısı, çıkarım; kesin bölümü sen araştır).
- "Türkiye'de Kimya Endüstrisi", "Sürdürülebilir Kalkınma", "Atatürk'ün Ölümü ve Sonrası" yalnız LGS kapsamında olduğu kaynakla gösterilirse kalır.

Kural: Konu, öğrencinin kayıt girerken tanıyacağı kısa addır. Ders başına en çok 22 konu. İnkılap ve Din'de ünite altı ana konulara inmek gerekiyorsa öner.

Çıktı: her ders için tablo (sıra | konu | dönem 1/2 | mevcut listeye göre: aynı/yeni/ad değişti/çıkar | kaynak adresi). Sonda en çok 150 kelime: önemli değişiklikler ve doğrulanamayanlar.
