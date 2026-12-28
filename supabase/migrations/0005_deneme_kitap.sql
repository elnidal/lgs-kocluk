-- Aşama 3: deneme çizelgesi ve kitap takibi.

-- LGS'de dersin soru sayısı. 2027 kılavuzu çıkınca kontrol edilecek.
alter table public.dersler add column deneme_soru int check (deneme_soru > 0);
update public.dersler set deneme_soru = case when id in (1, 2, 3) then 20 else 10 end where id between 1 and 6;

create table public.denemeler (
  id bigint generated always as identity primary key,
  ogrenci_id uuid not null default auth.uid() references public.profiller (id) on delete cascade,
  tarih date not null,
  ad text not null check (char_length(btrim(ad)) between 2 and 100),
  aciklama text check (char_length(aciklama) <= 500),
  olusturma timestamptz not null default now(),
  unique (id, ogrenci_id)
);
create index on public.denemeler (ogrenci_id, tarih desc);

create table public.deneme_dersleri (
  deneme_id bigint not null,
  ogrenci_id uuid not null default auth.uid(),
  ders_id int not null references public.dersler (id),
  dogru int not null check (dogru >= 0),
  yanlis int not null check (yanlis >= 0),
  bos int not null check (bos >= 0),
  primary key (deneme_id, ders_id),
  foreign key (deneme_id, ogrenci_id) references public.denemeler (id, ogrenci_id) on delete cascade
);
create index on public.deneme_dersleri (ogrenci_id);

create function ozel.deneme_soru_denetle() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.dogru + new.yanlis + new.bos is distinct from (select deneme_soru from public.dersler where id = new.ders_id) then
    raise exception 'Doğru, yanlış ve boş toplamı dersin soru sayısına eşit olmalı';
  end if;
  return new;
end $$;
revoke all on function ozel.deneme_soru_denetle() from public;
create trigger deneme_soru_denetle before insert or update on public.deneme_dersleri
  for each row execute function ozel.deneme_soru_denetle();

-- Kitap takibi: öğrencinin kaynak listesi ilerleme bilgisi kazanır.
alter table public.kaynaklar
  add column birim text not null default 'test' check (birim in ('test', 'sayfa', 'deneme')),
  add column toplam int check (toplam between 1 and 5000),
  add column biten int not null default 0 check (biten between 0 and 5000),
  add column bitis date,
  add constraint kaynak_ilerleme check (toplam is null or biten <= toplam);
grant insert (birim, toplam, biten, bitis), update (birim, toplam, biten, bitis) on public.kaynaklar to authenticated;

revoke all on public.denemeler, public.deneme_dersleri from anon, authenticated;
grant select, delete on public.denemeler, public.deneme_dersleri to authenticated;
grant insert (tarih, ad, aciklama), update (tarih, ad, aciklama) on public.denemeler to authenticated;
grant insert (deneme_id, ders_id, dogru, yanlis, bos) on public.deneme_dersleri to authenticated;
alter table public.denemeler enable row level security;
alter table public.deneme_dersleri enable row level security;

create policy deneme_oku on public.denemeler for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy deneme_yaz on public.denemeler for all to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'
    and tarih between date '2026-08-01' and (select ozel.bugun()));

create policy deneme_ders_oku on public.deneme_dersleri for select to authenticated
  using ((select ozel.personel_mi()) or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci'));
create policy deneme_ders_yaz on public.deneme_dersleri for all to authenticated
  using (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
  with check (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci');

-- Deneme ve ders sonuçları birlikte kaydedilir. Çağıranın yetkisiyle çalışır, RLS geçerlidir.
create function public.deneme_kaydet(p_id bigint, p_tarih date, p_ad text, p_aciklama text, p_sonuclar jsonb) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare kimlik bigint;
begin
  if p_sonuclar is null or jsonb_typeof(p_sonuclar) <> 'array' or jsonb_array_length(p_sonuclar) = 0 then
    raise exception 'En az bir ders sonucu gerekli';
  end if;
  if p_id is null then
    insert into public.denemeler (tarih, ad, aciklama) values (p_tarih, p_ad, p_aciklama) returning id into kimlik;
  else
    update public.denemeler set tarih = p_tarih, ad = p_ad, aciklama = p_aciklama where id = p_id returning id into kimlik;
    if kimlik is null then return null; end if;
    delete from public.deneme_dersleri where deneme_id = kimlik;
  end if;
  insert into public.deneme_dersleri (deneme_id, ders_id, dogru, yanlis, bos)
    select kimlik, s.ders_id, s.dogru, s.yanlis, s.bos
    from jsonb_to_recordset(p_sonuclar) as s (ders_id int, dogru int, yanlis int, bos int);
  return kimlik;
end $$;
revoke all on function public.deneme_kaydet(bigint, date, text, text, jsonb) from public, anon;
grant execute on function public.deneme_kaydet(bigint, date, text, text, jsonb) to authenticated;
