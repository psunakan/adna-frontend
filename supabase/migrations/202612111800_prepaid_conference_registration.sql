-- Let someone who already paid on Zeffy finish Ghana conference registration
-- without being sent back to checkout. Invites are one-time tokens tied to
-- an unused Zeffy payment id.

create table if not exists public.conference_prepaid_invites (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  conference_id uuid not null references public.conferences (id),
  email text not null,
  first_name text,
  last_name text,
  external_payment_id text not null unique,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'USD',
  registration_type text not null,
  registration_amount numeric(10, 2) not null check (registration_amount > 0),
  used_at timestamptz,
  registration_id uuid references public.conference_registrations (id),
  created_at timestamptz not null default now()
);

alter table public.conference_prepaid_invites enable row level security;

create or replace function public.get_prepaid_conference_invite(p_token text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.conference_prepaid_invites%rowtype;
  v_title text;
begin
  if nullif(btrim(p_token), '') is null then
    return json_build_object('success', false, 'error', 'This registration link is not valid.');
  end if;

  select *
  into v_invite
  from public.conference_prepaid_invites
  where token = btrim(p_token);

  if not found then
    return json_build_object('success', false, 'error', 'This registration link is not valid.');
  end if;

  select title into v_title
  from public.conferences
  where id = v_invite.conference_id;

  return json_build_object(
    'success', true,
    'email', v_invite.email,
    'first_name', v_invite.first_name,
    'last_name', v_invite.last_name,
    'amount', v_invite.registration_amount,
    'currency', v_invite.currency,
    'registration_type', v_invite.registration_type,
    'conference_title', coalesce(v_title, 'A-DNA conference'),
    'completed', v_invite.used_at is not null
  );
end;
$$;

create or replace function public.complete_prepaid_conference_registration(
  p_token text,
  p_first_name text,
  p_middle_initial text,
  p_last_name text,
  p_phone text,
  p_professional_role text,
  p_highest_degree text,
  p_institution text,
  p_department text,
  p_is_student boolean,
  p_country text,
  p_state_region text,
  p_city text,
  p_dietary_requirements text,
  p_accessibility_needs text,
  p_additional_notes text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.conference_prepaid_invites%rowtype;
  v_registration_id uuid;
  v_apply text;
begin
  if nullif(btrim(p_token), '') is null then
    return json_build_object('success', false, 'error', 'This registration link is not valid.');
  end if;

  select *
  into v_invite
  from public.conference_prepaid_invites
  where token = btrim(p_token)
  for update;

  if not found then
    return json_build_object('success', false, 'error', 'This registration link is not valid.');
  end if;

  if v_invite.used_at is not null then
    return json_build_object(
      'success', false,
      'error', 'This registration is already complete. No further payment is due.'
    );
  end if;

  if nullif(btrim(p_first_name), '') is null
    or nullif(btrim(p_last_name), '') is null
    or nullif(btrim(p_phone), '') is null
    or nullif(btrim(p_professional_role), '') is null
    or nullif(btrim(p_highest_degree), '') is null
    or nullif(btrim(p_institution), '') is null
    or nullif(btrim(p_country), '') is null
    or nullif(btrim(p_state_region), '') is null
    or nullif(btrim(p_city), '') is null
    or nullif(btrim(p_dietary_requirements), '') is null
    or nullif(btrim(p_accessibility_needs), '') is null
  then
    return json_build_object('success', false, 'error', 'Fill in every required field.');
  end if;

  if exists (
    select 1
    from public.conference_registrations
    where conference_id = v_invite.conference_id
      and lower(email::text) = lower(v_invite.email)
  ) then
    return json_build_object(
      'success', false,
      'error', 'This email is already registered for the conference.'
    );
  end if;

  insert into public.conference_registrations (
    first_name,
    middle_initial,
    last_name,
    email,
    phone,
    professional_role,
    highest_degree,
    institution,
    department,
    is_student,
    country,
    state_region,
    city,
    dietary_requirements,
    accessibility_needs,
    additional_notes,
    needs_housing,
    heard_about_us,
    registration_type,
    registration_amount,
    housing_amount,
    total_amount,
    payment_status,
    conference_id
  ) values (
    btrim(p_first_name),
    nullif(btrim(p_middle_initial), ''),
    btrim(p_last_name),
    v_invite.email,
    btrim(p_phone),
    btrim(p_professional_role),
    btrim(p_highest_degree),
    btrim(p_institution),
    nullif(btrim(p_department), ''),
    coalesce(p_is_student, false),
    btrim(p_country),
    btrim(p_state_region),
    btrim(p_city),
    btrim(p_dietary_requirements),
    btrim(p_accessibility_needs),
    nullif(btrim(p_additional_notes), ''),
    false,
    '[]'::jsonb,
    v_invite.registration_type,
    v_invite.registration_amount,
    0,
    v_invite.registration_amount,
    'pending',
    v_invite.conference_id
  )
  returning id into v_registration_id;

  v_apply := public.finalize_zeffy_registration_payment(
    v_registration_id,
    v_invite.external_payment_id,
    v_invite.amount_cents
  );

  if v_apply is distinct from 'paid' then
    raise exception 'prepaid payment could not be applied: %', v_apply;
  end if;

  update public.conference_prepaid_invites
  set
    used_at = now(),
    registration_id = v_registration_id
  where id = v_invite.id;

  return json_build_object(
    'success', true,
    'registration_id', v_registration_id
  );
end;
$$;

revoke all on function public.get_prepaid_conference_invite(text) from public;
revoke all on function public.complete_prepaid_conference_registration(
  text, text, text, text, text, text, text, text, text, boolean, text, text, text, text, text, text
) from public;

grant execute on function public.get_prepaid_conference_invite(text) to anon, authenticated;
grant execute on function public.complete_prepaid_conference_registration(
  text, text, text, text, text, text, text, text, text, boolean, text, text, text, text, text, text
) to anon, authenticated;
