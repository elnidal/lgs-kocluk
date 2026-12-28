-- Hedefim sayfası: öğrencinin hayali, istediği lise ve puan. Öğrenci başına tek satır.
create table public.hedefler (
  ogrenci_id uuid primary key default auth.uid() references public.profiller (id) on delete cascade,
  hayal text check (char_length(hayal) <= 300),
  lise text check (char_length(lise) <= 120),
  puan numeric(5, 2) check (puan between 100 and 500),
  soz text check (char_length(soz) <= 200),
  guncelleme timestamptz not null default now()
);

revoke all on public.hedefler from anon, authenticated;
grant select on public.hedefler to authenticated;
grant insert (ogrenci_id, hayal, lise, puan, soz, guncelleme),
  update (ogrenci_id, hayal, lise, puan, soz, guncelleme) on public.hedefler to authenticated;
alter table public.hedefler enable row level security;

create policy hedef_oku on public.hedefler for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy hedef_ekle on public.hedefler for insert to authenticated
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci');
create policy hedef_duzelt on public.hedefler for update to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci');
