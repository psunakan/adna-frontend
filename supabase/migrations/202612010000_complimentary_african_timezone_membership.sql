-- Waive membership dues when registration happens in an African timezone.

alter table public.members
  add column if not exists registration_timezone text;

create or replace function public.is_african_timezone(p_timezone text)
returns boolean
language sql
immutable
as $$
  select coalesce(btrim(p_timezone), '') ~ '^Africa/[A-Za-z0-9_+-]+$'
    or coalesce(btrim(p_timezone), '') in (
      'Atlantic/Cape_Verde',
      'Atlantic/St_Helena',
      'Indian/Antananarivo',
      'Indian/Comoro',
      'Indian/Mahe',
      'Indian/Mauritius',
      'Indian/Mayotte',
      'Indian/Reunion'
    );
$$;

create or replace function public.complete_complimentary_african_membership(
  p_email text,
  p_timezone text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member public.members%rowtype;
  v_timezone text := btrim(coalesce(p_timezone, ''));
  v_year integer := extract(year from now())::integer;
  v_label text;
  v_alias text;
  v_order_id text;
begin
  if p_email is null or btrim(p_email) = '' then
    return json_build_object('success', false, 'error', 'Email is required.');
  end if;

  if not public.is_african_timezone(v_timezone) then
    return json_build_object(
      'success',
      false,
      'error',
      'Complimentary membership is only available in African timezones.'
    );
  end if;

  select *
  into v_member
  from public.members
  where lower(email) = lower(btrim(p_email))
  order by created_at desc
  limit 1
  for update;

  if v_member.id is null then
    return json_build_object('success', false, 'error', 'Member not found.');
  end if;

  if v_member.deactivated is distinct from false or v_member.deactivated_at is not null then
    return json_build_object('success', false, 'error', 'This account is deactivated.');
  end if;

  if v_member.created_at < now() - interval '24 hours' then
    return json_build_object(
      'success',
      false,
      'error',
      'This registration is no longer eligible for complimentary membership.'
    );
  end if;

  select mt.label, mt.alias
  into v_label, v_alias
  from public.membership_types mt
  where mt.id = v_member.membership_type_id;

  if v_alias is null or v_alias not in ('diaspora', 'premium') then
    return json_build_object('success', false, 'error', 'Please select a membership type.');
  end if;

  v_order_id := 'complimentary-africa:' || v_member.id::text || ':' || v_year::text;

  if not exists (
    select 1
    from public.member_dues md
    where md.member_id = v_member.id
      and upper(md.status) = 'COMPLETED'
      and md.year = v_year
  ) then
    insert into public.member_dues (
      id,
      member_id,
      member_email,
      order_id,
      currency,
      amount,
      first_name,
      last_name,
      status,
      message,
      year,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      v_member.id,
      lower(btrim(p_email)),
      v_order_id,
      'USD',
      0,
      v_member.first_name,
      v_member.last_name,
      'COMPLETED',
      'Complimentary membership for an African timezone',
      v_year,
      now(),
      now()
    );
  end if;

  update public.members
  set
    is_active = true,
    registration_timezone = v_timezone
  where id = v_member.id;

  return json_build_object(
    'success', true,
    'member_id', v_member.id,
    'first_name', v_member.first_name,
    'membership_label', coalesce(v_label, 'Membership'),
    'email', lower(btrim(p_email))
  );
end;
$$;

revoke all on function public.is_african_timezone(text) from public;
revoke all on function public.complete_complimentary_african_membership(text, text) from public;

grant execute on function public.complete_complimentary_african_membership(text, text)
  to anon, authenticated, service_role;
