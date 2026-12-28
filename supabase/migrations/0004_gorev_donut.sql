-- Aşama 2: görevler (haftalık program = günlere dağılmış görevler) ve dönütler.

-- Bu öğrenciye yazabilir miyim? Kendi koçu ya da yönetici.
create function ozel.koc_mu(ogrenci uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiller p
    where p.id = ogrenci and p.rol = 'ogrenci'
      and (ozel.rolum() = 'yonetici' or (ozel.rolum() = 'ogretmen' and p.koc_id = auth.uid()))
  )
$$;
revoke all on function ozel.koc_mu(uuid) from public;
grant execute on function ozel.koc_mu(uuid) to authenticated;

create table public.gorevler (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null references public.profiller (id) on delete cascade,
  veren_id uuid default auth.uid() references public.profiller (id) on delete set null,
  tarih date not null,
  ders_id int references public.dersler (id),
  konu_id int,
  baslik text not null check (char_length(btrim(baslik)) between 2 and 150),
  hedef_soru int check (hedef_soru between 1 and 1000),
  hedef_dk int check (hedef_dk between 1 and 720),
  aciklama text check (char_length(aciklama) <= 500),
  tamamlandi timestamptz,
  olusturma timestamptz not null default now(),
  foreign key (konu_id, ders_id) references public.konular (id, ders_id),
  check (konu_id is null or ders_id is not null)
);
create index on public.gorevler (ogrenci_id, tarih);

create table public.donutler (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null references public.profiller (id) on delete cascade,
  yazan_id uuid default auth.uid() references public.profiller (id) on delete set null,
  metin text not null check (char_length(btrim(metin)) between 2 and 2000),
  okundu timestamptz,
  olusturma timestamptz not null default now()
);
create index on public.donutler (ogrenci_id, olusturma desc);

revoke all on public.gorevler, public.donutler from anon, authenticated;
grant select, delete on public.gorevler, public.donutler to authenticated;
grant insert (ogrenci_id, tarih, ders_id, konu_id, baslik, hedef_soru, hedef_dk, aciklama),
  update (tarih, ders_id, konu_id, baslik, hedef_soru, hedef_dk, aciklama) on public.gorevler to authenticated;
grant insert (ogrenci_id, metin) on public.donutler to authenticated;
alter table public.gorevler enable row level security;
alter table public.donutler enable row level security;

create policy gorev_oku on public.gorevler for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy gorev_ekle on public.gorevler for insert to authenticated with check (ozel.koc_mu(ogrenci_id));
create policy gorev_duzelt on public.gorevler for update to authenticated
  using (ozel.koc_mu(ogrenci_id)) with check (ozel.koc_mu(ogrenci_id));
create policy gorev_sil on public.gorevler for delete to authenticated using (ozel.koc_mu(ogrenci_id));

create policy donut_oku on public.donutler for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy donut_ekle on public.donutler for insert to authenticated with check (ozel.koc_mu(ogrenci_id));
create policy donut_sil on public.donutler for delete to authenticated
  using (yazan_id = (select auth.uid()) and ozel.koc_mu(ogrenci_id));

-- Öğrenci görevin yalnız "yaptım" işaretini, dönütün yalnız "okudum" bilgisini değiştirebilir.
create function public.gorev_isaretle(gorev bigint, bitti boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.gorevler set tamamlandi = case when bitti then coalesce(tamamlandi, now()) end
  where id = gorev and ogrenci_id = auth.uid() and ozel.rolum() = 'ogrenci';
  return found;
end $$;
create function public.donut_okundu(donut bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.donutler set okundu = coalesce(okundu, now())
  where id = donut and ogrenci_id = auth.uid() and ozel.rolum() = 'ogrenci';
  return found;
end $$;
revoke all on function public.gorev_isaretle(bigint, boolean), public.donut_okundu(bigint) from public, anon;
grant execute on function public.gorev_isaretle(bigint, boolean), public.donut_okundu(bigint) to authenticated;

-- Öğretmen listesine son 7 günün görev uyumu eklenir.
create or replace view public.ogrenci_ozet with (security_invoker = true) as
select p.id as ogrenci_id, p.ad_soyad, p.koc_id,
  coalesce(sum(k.dogru + k.yanlis + k.bos) filter (where k.tarih > ozel.bugun() - 7), 0)::int as hafta_soru,
  coalesce(sum(k.sure_dk) filter (where k.tarih > ozel.bugun() - 7), 0)::int as hafta_dk,
  (count(distinct k.tarih) filter (where k.tarih > ozel.bugun() - 7))::int as hafta_gun,
  coalesce(array_agg(distinct k.tarih) filter (where k.tarih > ozel.bugun() - 7), '{}') as gunler,
  max(k.tarih) as son_kayit,
  (select count(*) from public.gorevler g where g.ogrenci_id = p.id
    and g.tarih > ozel.bugun() - 7 and g.tarih <= ozel.bugun())::int as hafta_gorev,
  (select count(*) from public.gorevler g where g.ogrenci_id = p.id and g.tamamlandi is not null
    and g.tarih > ozel.bugun() - 7 and g.tarih <= ozel.bugun())::int as hafta_gorev_biten
from public.profiller p
left join public.calisma_kayitlari k on k.ogrenci_id = p.id
where p.rol = 'ogrenci' and p.aktif
group by p.id;
