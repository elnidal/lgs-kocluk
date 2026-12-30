-- Günlük rutin takibi (kitap okuma, ekran/telefon süresi, uyku saati, günün zorlayan noktası).
create table public.gunluk_rutinler (
  ogrenci_id uuid not null default auth.uid() references public.profiller (id) on delete cascade,
  tarih date not null,
  kitap_dk int not null default 0 check (kitap_dk between 0 and 600),
  ekran_dk int not null default 0 check (ekran_dk between 0 and 1440),
  uyku_saati text check (uyku_saati is null or uyku_saati ~ '^\d{2}:\d{2}$'),
  zorlayan text check (char_length(zorlayan) <= 200),
  guncelleme timestamptz not null default now(),
  primary key (ogrenci_id, tarih)
);
create index on public.gunluk_rutinler (ogrenci_id, tarih desc);

revoke all on public.gunluk_rutinler from anon, authenticated;
grant select on public.gunluk_rutinler to authenticated;
grant insert (ogrenci_id, tarih, kitap_dk, ekran_dk, uyku_saati, zorlayan, guncelleme),
  update (kitap_dk, ekran_dk, uyku_saati, zorlayan, guncelleme) on public.gunluk_rutinler to authenticated;
alter table public.gunluk_rutinler enable row level security;

create policy rutin_oku on public.gunluk_rutinler for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));

create policy rutin_yaz on public.gunluk_rutinler for all to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'
    and tarih between (select ozel.bugun()) - 7 and (select ozel.bugun()))
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'
    and tarih between (select ozel.bugun()) - 7 and (select ozel.bugun()));
