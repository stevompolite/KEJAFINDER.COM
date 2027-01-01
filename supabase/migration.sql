create extension if not exists pgcrypto;

create type app_role as enum ('client', 'owner', 'manager', 'admin');
create type property_status as enum ('draft', 'pending', 'published', 'unavailable');
create type booking_status as enum ('pending', 'deposit_paid', 'confirmed', 'cancelled', 'completed');
create type payment_status as enum ('pending', 'received', 'failed', 'refunded');

alter type property_status add value if not exists 'reserved';
alter type property_status add value if not exists 'picked';

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  avatar_url text not null default '',
  role app_role not null default 'client',
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_url text not null default '';

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  manager_id uuid references public.profiles(id),
  title text not null,
  description text not null default '',
  images text[] not null default '{}',
  videos text[] not null default '{}',
  address text not null,
  county text not null,
  monthly_rent numeric(14,2) not null check (monthly_rent > 0),
  deposit numeric(14,2) not null default 0 check (deposit >= 0),
  beds integer not null default 0 check (beds >= 0),
  baths integer not null default 0 check (baths >= 0),
  status property_status not null default 'pending',
  images text[] not null default '{}',
  videos text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id),
  client_id uuid not null references public.profiles(id),
  deposit_amount numeric(14,2) not null check (deposit_amount > 0),
  total_amount numeric(14,2) not null check (total_amount > 0),
  status booking_status not null default 'pending',
  move_in date,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  mpesa_receipt text,
  amount numeric(14,2) not null check (amount > 0),
  platform_amount numeric(14,2) not null default 0,
  owner_amount numeric(14,2) not null default 0,
  status payment_status not null default 'pending',
  received_at timestamptz,
  created_at timestamptz not null default now(),
  unique (mpesa_receipt)
);

create table if not exists public.mpesa_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  property_id text not null,
  phone text not null,
  amount numeric(14,2) not null check (amount > 0),
  platform_amount numeric(14,2) not null,
  owner_amount_due numeric(14,2) not null default 0,
  paid_amount numeric(14,2),
  mpesa_receipt text unique,
  merchant_request_id text,
  checkout_request_id text unique,
  status text not null default 'PENDING' check (status in ('PENDING','PAID','FAILED')),
  owner_payout_status text not null default 'PENDING' check (owner_payout_status in ('PENDING','PAID','FAILED')),
  result_code int,
  result_desc text,
  callback_payload jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.mpesa_requests enable row level security;

create policy mpesa_requests_user_read on public.mpesa_requests
  for select using (user_id = auth.uid());

create table if not exists public.property_comments (
  id uuid primary key default gen_random_uuid(),
  property_id text not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null check (char_length(trim(comment)) between 2 and 1000),
  created_at timestamptz not null default now()
);

alter table public.property_comments enable row level security;

drop policy if exists property_comments_public_read on public.property_comments;
create policy property_comments_public_read on public.property_comments
  for select using (true);

drop policy if exists property_comments_insert on public.property_comments;
create policy property_comments_insert on public.property_comments
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists property_comments_delete_own on public.property_comments;
create policy property_comments_delete_own on public.property_comments
  for delete to authenticated
  using (user_id = auth.uid());

create table if not exists public.property_views (
  id uuid primary key default gen_random_uuid(),
  property_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  viewed_at timestamptz not null default now()
);

alter table public.property_views enable row level security;

drop policy if exists property_views_public_count on public.property_views;
create policy property_views_public_count on public.property_views
  for select using (true);

drop policy if exists property_views_insert on public.property_views;
create policy property_views_insert on public.property_views
  for insert to anon, authenticated
  with check (true);


create table public.admin_audit (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  action text not null,
  entity text not null,
  entity_id uuid,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.admin_audit enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('manager', 'admin')
  );
$$;

create policy profiles_read_self on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy profiles_update_self on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_update on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

create or replace function public.prevent_profile_role_self_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.role is distinct from new.role and not public.is_admin() then
    raise exception 'only administrators may change account roles';
  end;
  return new;
end $$;

create trigger profiles_protect_role
before update on public.profiles
for each row execute function public.prevent_profile_role_self_change();

create policy properties_public on public.properties for select using (status = 'published');
create policy properties_owner_read on public.properties
  for select using (owner_id = auth.uid() or manager_id = auth.uid());
create policy properties_owner_insert on public.properties
  for insert with check (owner_id = auth.uid() and status in ('draft', 'pending'));
create policy properties_owner_update on public.properties
  for update using (owner_id = auth.uid() or manager_id = auth.uid())
  with check (owner_id = auth.uid() or manager_id = auth.uid());
create policy properties_admin on public.properties
  for all using (public.is_admin()) with check (public.is_admin());

create policy bookings_client on public.bookings
  for select using (
    client_id = auth.uid()
    or exists (
      select 1 from public.properties p
      where p.id = property_id
        and (p.owner_id = auth.uid() or p.manager_id = auth.uid())
    )
    or public.is_admin()
  );
create policy bookings_create on public.bookings for insert with check (client_id = auth.uid());
create policy bookings_admin on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());

create policy payments_client on public.payments for select
  using (
    exists (select 1 from public.bookings b where b.id = booking_id and b.client_id = auth.uid())
    or exists (
      select 1 from public.bookings b
      join public.properties p on p.id = b.property_id
      where b.id = booking_id
        and (p.owner_id = auth.uid() or p.manager_id = auth.uid())
    )
    or public.is_admin()
  );
create policy payments_admin_read on public.payments
  for select using (public.is_admin());

create policy admin_audit_read on public.admin_audit
  for select using (public.is_admin());

create or replace function public.set_property_status(p_property uuid, p_status property_status)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'administrator access required' using errcode = '42501';
  end if;

  update public.properties set status = p_status where id = p_property;
  if not found then raise exception 'property not found'; end if;

  insert into public.admin_audit (admin_id, action, entity, entity_id, detail)
  values (auth.uid(), 'PROPERTY_STATUS_CHANGED', 'property', p_property,
          jsonb_build_object('status', p_status::text));
end $$;

create or replace function public.set_user_role(p_user uuid, p_role app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'administrator access required' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'administrators cannot change their own role';
  end if;

  update public.profiles set role = p_role where id = p_user;
  if not found then raise exception 'user not found'; end if;

  insert into public.admin_audit (admin_id, action, entity, entity_id, detail)
  values (auth.uid(), 'USER_ROLE_CHANGED', 'profile', p_user,
          jsonb_build_object('role', p_role::text));
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.raw_user_meta_data->>'phone', ''));
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create table if not exists public.service_companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null,
  category text not null check (category in ('Moving','Cleaning')),
  area text not null,
  phone text not null,
  price text not null,
  description text not null default '',
  status text not null default 'pending' check (status in ('pending','published','unavailable')),
  created_at timestamptz not null default now()
);

alter table public.service_companies enable row level security;

drop policy if exists service_public_read on public.service_companies;
create policy service_public_read on public.service_companies
  for select using (status = 'published');

drop policy if exists service_owner_insert on public.service_companies;
create policy service_owner_insert on public.service_companies
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists service_owner_read on public.service_companies;
create policy service_owner_read on public.service_companies
  for select to authenticated using (owner_id = auth.uid());

alter table public.properties add column if not exists videos text[] not null default '{}';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  true,
  104857600,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-images',
  'profile-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists profile_images_owner_upload on storage.objects;
create policy profile_images_owner_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists profile_images_public_read on storage.objects;
create policy profile_images_public_read on storage.objects
  for select to public
  using (bucket_id = 'profile-images');

drop policy if exists profile_images_owner_update on storage.objects;
create policy profile_images_owner_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists profile_images_owner_delete on storage.objects;
create policy profile_images_owner_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'profile-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy property_images_owner_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy property_images_public_read on storage.objects
  for select to public
  using (bucket_id = 'property-images');

create policy property_images_owner_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
