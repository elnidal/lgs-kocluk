-- MEB 2026-2027 8. sınıf LGS ders ve konu listesi (2018 öğretim programı sırasıyla).
-- Sonunda "-- kontrol" olan satırlar zümre öğretmeni onayı için işaretlenmiştir.

insert into public.dersler (id, ad, sira) values
  (1, 'Türkçe', 1),
  (2, 'Matematik', 2),
  (3, 'Fen Bilimleri', 3),
  (4, 'T.C. İnkılap Tarihi ve Atatürkçülük', 4),
  (5, 'Din Kültürü ve Ahlak Bilgisi', 5),
  (6, 'İngilizce', 6);

insert into public.konular (id, ders_id, ad, sira) values
  -- 1. Türkçe
  (101, 1, 'Sözcükte Anlam', 1),
  (102, 1, 'Cümlede Anlam', 2),
  (103, 1, 'Parçada Anlam', 3),
  (104, 1, 'Sözel Mantık ve Muhakeme', 4), -- kontrol
  (105, 1, 'Görsel, Grafik ve Tablo Okuma', 5),
  (106, 1, 'Metin Türleri ve Söz Sanatları', 6),
  (107, 1, 'Fiilimsiler', 7),
  (108, 1, 'Cümlenin Ögeleri', 8),
  (109, 1, 'Fiilde Çatı', 9),
  (110, 1, 'Cümle Türleri', 10),
  (111, 1, 'Anlatım Bozuklukları', 11), -- kontrol
  (112, 1, 'Yazım Kuralları', 12),
  (113, 1, 'Noktalama İşaretleri', 13),

  -- 2. Matematik
  (201, 2, 'Çarpanlar ve Katlar', 1),
  (202, 2, 'Üslü İfadeler', 2),
  (203, 2, 'Kareköklü İfadeler', 3),
  (204, 2, 'Veri Analizi', 4),
  (205, 2, 'Basit Olayların Olma Olasılığı', 5),
  (206, 2, 'Cebirsel İfadeler ve Özdeşlikler', 6),
  (207, 2, 'Doğrusal Denklemler', 7),
  (208, 2, 'Eşitsizlikler', 8),
  (209, 2, 'Üçgenler', 9),
  (210, 2, 'Eşlik ve Benzerlik', 10),
  (211, 2, 'Dönüşüm Geometrisi', 11),
  (212, 2, 'Geometrik Cisimler', 12),

  -- 3. Fen Bilimleri
  (301, 3, 'Mevsimlerin Oluşumu', 1),
  (302, 3, 'İklim ve Hava Hareketleri', 2),
  (303, 3, 'DNA ve Genetik Kod', 3),
  (304, 3, 'Kalıtım', 4),
  (305, 3, 'Mutasyon ve Modifikasyon', 5),
  (306, 3, 'Adaptasyon', 6),
  (307, 3, 'Biyoteknoloji', 7),
  (308, 3, 'Basınç', 8),
  (309, 3, 'Periyodik Sistem', 9),
  (310, 3, 'Fiziksel ve Kimyasal Değişimler', 10),
  (311, 3, 'Kimyasal Tepkimeler', 11),
  (312, 3, 'Asitler ve Bazlar', 12),
  (313, 3, 'Maddenin Isı ile Etkileşimi', 13),
  (314, 3, 'Türkiye''de Kimya Endüstrisi', 14), -- kontrol
  (315, 3, 'Basit Makineler', 15),
  (316, 3, 'Besin Zinciri ve Enerji Akışı', 16),
  (317, 3, 'Enerji Dönüşümleri (Fotosentez ve Solunum)', 17),
  (318, 3, 'Madde Döngüleri ve Çevre Sorunları', 18),
  (319, 3, 'Sürdürülebilir Kalkınma', 19), -- kontrol
  (320, 3, 'Elektrik Yükleri ve Elektriklenme', 20),
  (321, 3, 'Elektrik Yüklü Cisimler', 21),
  (322, 3, 'Elektrik Enerjisinin Dönüşümü', 22),

  -- 4. T.C. İnkılap Tarihi ve Atatürkçülük
  (401, 4, 'Bir Kahraman Doğuyor', 1),
  (402, 4, 'Millî Uyanış: Bağımsızlık Yolunda Atılan Adımlar', 2),
  (403, 4, 'Millî Bir Destan: Ya İstiklal Ya Ölüm!', 3),
  (404, 4, 'Atatürkçülük ve Çağdaşlaşan Türkiye', 4),
  (405, 4, 'Demokratikleşme Çabaları', 5),
  (406, 4, 'Atatürk Dönemi Türk Dış Politikası', 6),
  (407, 4, 'Atatürk''ün Ölümü ve Sonrası', 7), -- kontrol

  -- 5. Din Kültürü ve Ahlak Bilgisi
  (501, 5, 'Kader İnancı', 1),
  (502, 5, 'Zekât ve Sadaka', 2),
  (503, 5, 'Din ve Hayat', 3),
  (504, 5, 'Hz. Muhammed''in Örnekliği', 4),
  (505, 5, 'Kur''an-ı Kerim ve Özellikleri', 5),

  -- 6. İngilizce
  (601, 6, 'Friendship', 1),
  (602, 6, 'Teen Life', 2),
  (603, 6, 'In the Kitchen', 3),
  (604, 6, 'On the Phone', 4),
  (605, 6, 'The Internet', 5),
  (606, 6, 'Adventures', 6),
  (607, 6, 'Tourism', 7),
  (608, 6, 'Chores', 8),
  (609, 6, 'Science', 9),
  (610, 6, 'Natural Forces', 10);
