begin;

create extension if not exists pgtap with schema extensions;

select plan(9);

select ok(
  public.is_african_timezone('Africa/Accra'),
  'Africa/Accra is an African timezone'
);

select ok(
  public.is_african_timezone('Indian/Mauritius'),
  'Indian/Mauritius is an African timezone'
);

select ok(
  not public.is_african_timezone('America/New_York'),
  'America/New_York is not an African timezone'
);

insert into public.members (
  id,
  first_name,
  last_name,
  phone_number,
  country_residence,
  email,
  membership_type_id,
  is_active
) values (
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Ama',
  'Mensah',
  '+2335550100',
  'Ghana',
  'africa-free@test.adna.org',
  'd8e37c51-aee6-4f6b-82be-b4bf613cf3ad'::uuid,
  false
);

select is(
  (
    public.complete_complimentary_african_membership(
      'africa-free@test.adna.org',
      'Africa/Accra'
    )->>'success'
  )::boolean,
  true,
  'African timezone registration activates complimentary membership'
);

select is(
  (
    select is_active
    from public.members
    where id = '33333333-3333-3333-3333-333333333333'::uuid
  ),
  true,
  'complimentary registration sets the member active'
);

update public.members
set is_active = false, deactivated = true, deactivated_at = now()
where id = '33333333-3333-3333-3333-333333333333'::uuid;

delete from public.member_dues
where member_id = '33333333-3333-3333-3333-333333333333'::uuid;

select is(
  (
    public.complete_complimentary_african_membership(
      'africa-free@test.adna.org',
      'Africa/Accra'
    )->>'success'
  )::boolean,
  false,
  'complimentary activation rejects a deactivated member'
);

select ok(
  (
    select deactivated and deactivated_at = now() and not is_active
    from public.members
    where id = '33333333-3333-3333-3333-333333333333'::uuid
  ),
  'the member remains inactive and the deactivation timestamp is preserved'
);

select is(
  (
    select count(*)
    from public.member_dues
    where member_id = '33333333-3333-3333-3333-333333333333'::uuid
  ),
  0::bigint,
  'no dues are recorded for a deactivated member'
);

insert into public.members (
  id,
  first_name,
  last_name,
  phone_number,
  country_residence,
  email,
  membership_type_id,
  is_active
) values (
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Kwame',
  'Asante',
  '+2335550101',
  'Ghana',
  'africa-premium@test.adna.org',
  '56f6be17-ebcd-43ca-9dc6-0e2545e88cac'::uuid,
  false
);

select is(
  (
    public.complete_complimentary_african_membership(
      'africa-premium@test.adna.org',
      'Africa/Accra'
    )->>'success'
  )::boolean,
  false,
  'complimentary activation does not cover Premium while that offer is off'
);

select * from finish();

rollback;
