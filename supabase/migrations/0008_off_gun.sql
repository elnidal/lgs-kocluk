-- Öğrencinin haftalık dinlenme (off) günü: 1 = Pazartesi .. 7 = Pazar, null = belirlenmemiş.
alter table public.profiller
  add column off_gun smallint check (off_gun is null or off_gun between 1 and 7);

create function public.off_gun_belirle(p_ogrenci uuid, p_gun int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  ben_rol text;
begin
  if p_gun is not null and (p_gun < 1 or p_gun > 7) then
    raise exception 'Off günü 1 ile 7 arasında olmalı';
  end if;
  select rol into ben_rol from public.profiller where id = auth.uid() and aktif;
  if ben_rol is null then return false; end if;

  update public.profiller
     set off_gun = p_gun::smallint
   where id = p_ogrenci
     and rol = 'ogrenci'
     and aktif
     and (
       ben_rol = 'yonetici'
       or (ben_rol = 'ogretmen' and koc_id = auth.uid())
       or (ben_rol = 'ogrenci' and id = auth.uid())
     );
  return found;
end $$;

revoke all on function public.off_gun_belirle(uuid, int) from public, anon, authenticated;
grant execute on function public.off_gun_belirle(uuid, int) to authenticated;
