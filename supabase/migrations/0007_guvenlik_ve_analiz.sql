-- Issue #8 (güvenlik) ve analiz eşiği uyumu:
-- 1. Öğrenci profiller tablosunda yalnız kendi satırını görür; koçun yalnız adını koc_adim() ile alır.
-- 2. Kapalı hesap kendi profilini de okuyamaz; aktif değişimi yalnız hesap Edge Function (service_role) üzerinden yapılır.
-- 3. ogrenci_analiz konu ön filtresi >= 40 yerine > 0 yapılır; eşik yalnız src/analiz.ts > ESIK'ten yönetilir.

drop policy profil_oku on public.profiller;
create policy profil_oku on public.profiller for select to authenticated
  using ((id = (select auth.uid()) and aktif) or (select ozel.personel_mi()));

drop function ozel.kocum();

create function public.koc_adim() returns text language sql stable security definer set search_path = '' as
$$ select k.ad_soyad from public.profiller o join public.profiller k on k.id = o.koc_id where o.id = auth.uid() and o.aktif $$;

revoke all on function public.koc_adim() from public, anon, authenticated;
grant execute on function public.koc_adim() to authenticated;

-- aktif alanı doğrudan istemciden değil, auth ban işlemiyle birlikte hesap işlevinden değiştirilir.
revoke update on public.profiller from authenticated;
grant update (ad_soyad, koc_id) on public.profiller to authenticated;
grant update (aktif) on public.profiller to service_role;

create or replace view public.ogrenci_analiz with (security_invoker = true) as
select p.id as ogrenci_id, k.ilk_kayit, k.son14_soru, k.onceki14_soru, k.son14_dk, k.son14_dogru,
  coalesce((select jsonb_agg(jsonb_build_object('ders_id', x.ders_id, 'son', x.son) order by x.ders_id) from (
    select c.ders_id, max(c.tarih) as son from public.calisma_kayitlari c where c.ogrenci_id = p.id group by c.ders_id) x), '[]') as dersler,
  -- Son 60 günde soru çözülen bütün konular; zayıf konu soru eşiği src/analiz.ts > ESIK.zayifKonuSoru'da uygulanır.
  coalesce((select jsonb_agg(jsonb_build_object('ders_id', x.ders_id, 'konu_id', x.konu_id, 'soru', x.soru, 'dogru', x.dogru) order by x.ders_id, x.konu_id) from (
    select c.ders_id, c.konu_id, sum(c.dogru + c.yanlis + c.bos)::int as soru, sum(c.dogru)::int as dogru
    from public.calisma_kayitlari c where c.ogrenci_id = p.id and c.tarih > ozel.bugun() - 60
    group by c.ders_id, c.konu_id having sum(c.dogru + c.yanlis + c.bos) > 0) x), '[]') as konular,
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
