-- Aşama 4: otomatik uyarıların hesaplandığı sayılar. Eşikler src/analiz.ts içinde.
-- Aynı hesap demo için src/analiz.ts > analizGirdisi'nde; testler/analiz-sql.test.ts ikisini karşılaştırır.
create view public.ogrenci_analiz with (security_invoker = true) as
select p.id as ogrenci_id, k.ilk_kayit, k.son14_soru, k.onceki14_soru, k.son14_dk, k.son14_dogru,
  coalesce((select jsonb_agg(jsonb_build_object('ders_id', x.ders_id, 'son', x.son) order by x.ders_id) from (
    select c.ders_id, max(c.tarih) as son from public.calisma_kayitlari c where c.ogrenci_id = p.id group by c.ders_id) x), '[]') as dersler,
  -- Son 60 günde en az 40 soru çözülen konular.
  coalesce((select jsonb_agg(jsonb_build_object('ders_id', x.ders_id, 'konu_id', x.konu_id, 'soru', x.soru, 'dogru', x.dogru) order by x.ders_id, x.konu_id) from (
    select c.ders_id, c.konu_id, sum(c.dogru + c.yanlis + c.bos)::int as soru, sum(c.dogru)::int as dogru
    from public.calisma_kayitlari c where c.ogrenci_id = p.id and c.tarih > ozel.bugun() - 60
    group by c.ders_id, c.konu_id having sum(c.dogru + c.yanlis + c.bos) >= 40) x), '[]') as konular,
  -- Bütün derslerin girildiği son 6 deneme, yeniden eskiye. Branş denemesi toplam nete karışmaz.
  coalesce((select jsonb_agg(jsonb_build_object('tarih', x.tarih, 'dogru', x.dogru, 'yanlis', x.yanlis) order by x.tarih desc, x.id desc) from (
    select d.id, d.tarih, sum(s.dogru)::int as dogru, sum(s.yanlis)::int as yanlis
    from public.denemeler d join public.deneme_dersleri s on s.deneme_id = d.id where d.ogrenci_id = p.id
    group by d.id having count(*) = (select count(*) from public.dersler where deneme_soru is not null)
    order by d.tarih desc, d.id desc limit 6) x), '[]') as denemeler,
  coalesce((select jsonb_agg(jsonb_build_object('ders_id', s.ders_id, 'bos', s.bos) order by s.ders_id)
    from public.deneme_dersleri s where s.deneme_id = (
      select d.id from public.denemeler d where d.ogrenci_id = p.id order by d.tarih desc, d.id desc limit 1)), '[]') as son_deneme
from public.profiller p
cross join lateral (
  select min(c.tarih) as ilk_kayit,
    coalesce(sum(t.soru) filter (where c.tarih > ozel.bugun() - 14), 0)::int as son14_soru,
    coalesce(sum(t.soru) filter (where c.tarih > ozel.bugun() - 28 and c.tarih <= ozel.bugun() - 14), 0)::int as onceki14_soru,
    coalesce(sum(c.sure_dk) filter (where c.tarih > ozel.bugun() - 14 and t.soru > 0), 0)::int as son14_dk,
    coalesce(sum(c.dogru) filter (where c.tarih > ozel.bugun() - 14), 0)::int as son14_dogru
  from public.calisma_kayitlari c cross join lateral (select c.dogru + c.yanlis + c.bos as soru) t
  where c.ogrenci_id = p.id) k
where p.rol = 'ogrenci' and p.aktif;

revoke all on public.ogrenci_analiz from anon, authenticated;
grant select on public.ogrenci_analiz to authenticated;
