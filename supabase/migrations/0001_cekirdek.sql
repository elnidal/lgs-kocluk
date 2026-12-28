-- Aşama 1: kişiler, dersler, kaynaklar, çalışma kayıtları ve yetkiler.
-- 'ozel' şeması API'ye açılmaz; yalnız yetki yardımcıları içindir.
create schema ozel;

create table public.profiller (
  id uuid primary key references auth.users (id) on delete cascade,
  ad_soyad text not null check (char_length(btrim(ad_soyad)) between 2 and 80),
  kullanici_adi text not null unique check (kullanici_adi ~ '^[a-z0-9._]{3,30}$'),
  rol text not null check (rol in ('ogrenci', 'ogretmen', 'yonetici')),
  koc_id uuid references public.profiller (id),
  aktif boolean not null default true,
  olusturma timestamptz not null default now(),
  check (koc_id is null or rol = 'ogrenci')
);
create index on public.profiller (koc_id);

create table public.dersler (
  id int primary key,
  ad text not null unique,
  sira int not null
);

create table public.konular (
  id int primary key,
  ders_id int not null references public.dersler (id),
  ad text not null,
  sira int not null,
  unique (id, ders_id),
  unique (ders_id, ad)
);

create table public.kaynaklar (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null default auth.uid() references public.profiller (id) on delete cascade,
  ders_id int references public.dersler (id),
  ad text not null check (char_length(btrim(ad)) between 2 and 100),
  olusturma timestamptz not null default now(),
  unique (id, ogrenci_id)
);
create index on public.kaynaklar (ogrenci_id);

create table public.calisma_kayitlari (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null default auth.uid() references public.profiller (id) on delete cascade,
  tarih date not null,
  ders_id int not null references public.dersler (id),
  konu_id int not null,
  kaynak_id bigint,
  sure_dk int not null check (sure_dk between 1 and 720),
  dogru int not null default 0 check (dogru between 0 and 1000),
  yanlis int not null default 0 check (yanlis between 0 and 1000),
  bos int not null default 0 check (bos between 0 and 1000),
  aciklama text check (char_length(aciklama) <= 500),
  olusturma timestamptz not null default now(),
  foreign key (konu_id, ders_id) references public.konular (id, ders_id),
  -- Kaynak, kaydı giren öğrencinin kendi kaynağı olmak zorunda.
  foreign key (kaynak_id, ogrenci_id) references public.kaynaklar (id, ogrenci_id)
);
create index on public.calisma_kayitlari (ogrenci_id, tarih desc);

-- Yardımcılar. Kapalı hesabın rolü boş döner, böylece hiçbir kural ona izin vermez.
create function ozel.bugun() returns date language sql stable set search_path = '' as
$$ select (now() at time zone 'Europe/Istanbul')::date $$;

create function ozel.rolum() returns text language sql stable security definer set search_path = '' as
$$ select rol from public.profiller where id = auth.uid() and aktif $$;

create function ozel.kocum() returns uuid language sql stable security definer set search_path = '' as
$$ select koc_id from public.profiller where id = auth.uid() and aktif $$;

create function ozel.personel_mi() returns boolean language sql stable set search_path = '' as
$$ select coalesce(ozel.rolum() in ('ogretmen', 'yonetici'), false) $$;

create function ozel.koc_denetle() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.koc_id is not null and not exists (
    select 1 from public.profiller where id = new.koc_id and rol in ('ogretmen', 'yonetici')
  ) then
    raise exception 'Koç, öğretmen ya da yönetici olmalı';
  end if;
  return new;
end $$;
create trigger koc_denetle before insert or update of koc_id on public.profiller
  for each row execute function ozel.koc_denetle();

-- Öğretmen listesi: her öğrencinin bugün dahil son 7 günü. RLS bakan kişiye göre işler.
create view public.ogrenci_ozet with (security_invoker = true) as
select p.id as ogrenci_id, p.ad_soyad, p.koc_id,
  coalesce(sum(k.dogru + k.yanlis + k.bos) filter (where k.tarih > ozel.bugun() - 7), 0)::int as hafta_soru,
  coalesce(sum(k.sure_dk) filter (where k.tarih > ozel.bugun() - 7), 0)::int as hafta_dk,
  (count(distinct k.tarih) filter (where k.tarih > ozel.bugun() - 7))::int as hafta_gun,
  coalesce(array_agg(distinct k.tarih) filter (where k.tarih > ozel.bugun() - 7), '{}') as gunler,
  max(k.tarih) as son_kayit
from public.profiller p
left join public.calisma_kayitlari k on k.ogrenci_id = p.id
where p.rol = 'ogrenci' and p.aktif
group by p.id;

-- İzinler: Supabase'in geniş varsayılanları geri alınır, yalnız gereken verilir.
revoke all on public.profiller, public.dersler, public.konular, public.kaynaklar,
  public.calisma_kayitlari, public.ogrenci_ozet from anon, authenticated;
grant usage on schema ozel to authenticated;
revoke all on all functions in schema ozel from public;
grant execute on function ozel.bugun(), ozel.rolum(), ozel.kocum(), ozel.personel_mi() to authenticated;

-- 'hesap' işlevi yalnız profillere dokunur; yeni projelerde bu izin kendiliğinden gelmez.
grant select, insert on public.profiller to service_role;

grant select on public.profiller, public.dersler, public.konular, public.kaynaklar,
  public.calisma_kayitlari, public.ogrenci_ozet to authenticated;
grant update (ad_soyad, koc_id, aktif) on public.profiller to authenticated;
grant insert (ogrenci_id, ders_id, ad), update (ders_id, ad), delete on public.kaynaklar to authenticated;
grant insert (ogrenci_id, tarih, ders_id, konu_id, kaynak_id, sure_dk, dogru, yanlis, bos, aciklama),
  update (tarih, ders_id, konu_id, kaynak_id, sure_dk, dogru, yanlis, bos, aciklama),
  delete on public.calisma_kayitlari to authenticated;

alter table public.profiller enable row level security;
alter table public.dersler enable row level security;
alter table public.konular enable row level security;
alter table public.kaynaklar enable row level security;
alter table public.calisma_kayitlari enable row level security;

create policy profil_oku on public.profiller for select to authenticated
  using (id = (select auth.uid()) or id = (select ozel.kocum()) or (select ozel.personel_mi()));
create policy profil_yonet on public.profiller for update to authenticated
  using ((select ozel.rolum()) = 'yonetici')
  with check ((select ozel.rolum()) = 'yonetici' and (id <> (select auth.uid()) or aktif));

create policy ders_oku on public.dersler for select to authenticated using ((select ozel.rolum()) is not null);
create policy konu_oku on public.konular for select to authenticated using ((select ozel.rolum()) is not null);

create policy kaynak_oku on public.kaynaklar for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy kaynak_yaz on public.kaynaklar for all to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci');

create policy kayit_oku on public.calisma_kayitlari for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
-- Öğrenci en çok 7 gün geriye kayıt girer, düzeltir, siler.
create policy kayit_yaz on public.calisma_kayitlari for all to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'
    and tarih between (select ozel.bugun()) - 7 and (select ozel.bugun()))
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'
    and tarih between (select ozel.bugun()) - 7 and (select ozel.bugun()));
