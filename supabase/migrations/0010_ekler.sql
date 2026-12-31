-- Görevlere ve koç-öğrenci mesajlarına fotoğraf / PDF eki (Supabase Storage, özel 'ekler' kovası).
alter table public.gorevler
  add column ek_yol text check (ek_yol is null or char_length(ek_yol) <= 300);

alter table public.donutler
  add column ek_yol text check (ek_yol is null or char_length(ek_yol) <= 300);

grant insert (ek_yol), update (ek_yol) on public.gorevler to authenticated;
grant insert (ek_yol) on public.donutler to authenticated;

-- Öğrenci de kendi koçuna soru/çözüm fotoğrafı ve kısa not gönderebilir; yalnız kendi yazdığını silebilir.
drop policy donut_ekle on public.donutler;
create policy donut_ekle on public.donutler for insert to authenticated
  with check (
    ozel.koc_mu(ogrenci_id)
    or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
  );

drop policy donut_sil on public.donutler;
create policy donut_sil on public.donutler for delete to authenticated
  using (
    yazan_id = (select auth.uid())
    and (
      ozel.koc_mu(ogrenci_id)
      or (ogrenci_id = (select auth.uid()) and (select ozel.rolum()) = 'ogrenci')
    )
  );

-- Canlı Supabase'de özel Storage kovası ve klasör bazlı ({ogrenci_id}/...) RLS kuralları.
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'ekler',
      'ekler',
      false,
      5242880,
      array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    )
    on conflict (id) do update
      set public = false,
          file_size_limit = 5242880,
          allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

    drop policy if exists ekler_oku on storage.objects;
    create policy ekler_oku on storage.objects for select to authenticated
      using (
        bucket_id = 'ekler'
        and (
          (select ozel.personel_mi())
          or ((select ozel.rolum()) = 'ogrenci' and (storage.foldername(name))[1] = (select auth.uid())::text)
        )
      );

    drop policy if exists ekler_yukle on storage.objects;
    create policy ekler_yukle on storage.objects for insert to authenticated
      with check (
        bucket_id = 'ekler'
        and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
        and (
          ((select ozel.rolum()) = 'ogrenci' and (storage.foldername(name))[1] = (select auth.uid())::text)
          or ozel.koc_mu(((storage.foldername(name))[1])::uuid)
        )
      );

    drop policy if exists ekler_sil on storage.objects;
    create policy ekler_sil on storage.objects for delete to authenticated
      using (
        bucket_id = 'ekler'
        and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
        and (
          ((select ozel.rolum()) = 'ogrenci' and (storage.foldername(name))[1] = (select auth.uid())::text)
          or ozel.koc_mu(((storage.foldername(name))[1])::uuid)
        )
      );
  end if;
end $$;
