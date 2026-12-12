-- Prepaid registration links can settle a Paystack payment as well as a Zeffy
-- payment. The invite stores the provider so the receipt is not recorded as Zeffy.

alter table public.conference_prepaid_invites
  add column if not exists provider text not null default 'zeffy';

alter table public.conference_prepaid_invites
  drop constraint if exists conference_prepaid_invites_provider_check;

alter table public.conference_prepaid_invites
  add constraint conference_prepaid_invites_provider_check
  check (provider in ('zeffy', 'paystack'));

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
  v_audit_registration_id uuid;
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

  insert into public.provider_payment_audit (
    provider,
    external_payment_id,
    event_type,
    registration_id,
    amount_cents,
    currency,
    status,
    payload
  ) values (
    v_invite.provider,
    v_invite.external_payment_id,
    'payment.reconciled',
    null,
    v_invite.amount_cents,
    v_invite.currency,
    'succeeded',
    jsonb_build_object('source', 'prepaid_registration')
  )
  on conflict (provider, external_payment_id) do nothing;

  select registration_id
    into v_audit_registration_id
  from public.provider_payment_audit
  where provider = v_invite.provider
    and external_payment_id = v_invite.external_payment_id
  for update;

  if v_audit_registration_id is not null
    and v_audit_registration_id <> v_registration_id
  then
    raise exception 'prepaid payment could not be applied: payment_already_used';
  end if;

  update public.provider_payment_audit
  set registration_id = v_registration_id
  where provider = v_invite.provider
    and external_payment_id = v_invite.external_payment_id
    and registration_id is null;

  update public.conference_registrations
  set
    payment_status = 'paid',
    checkout_correlation_reference = v_invite.external_payment_id
  where id = v_registration_id;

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
