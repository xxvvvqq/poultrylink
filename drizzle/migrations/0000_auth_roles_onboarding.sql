create type public.app_role as enum ('admin','farmer','buyer');

create table public.profiles (
  id uuid primary key,
  full_name text,
  phone text,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles select" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.choose_role(_role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if _role = 'admin' then raise exception 'Not allowed'; end if;
  if exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('farmer','buyer')) then
    raise exception 'Role already chosen';
  end if;
  insert into public.user_roles (user_id, role) values (auth.uid(), _role);
end $$;
revoke all on function public.choose_role(public.app_role) from public, anon;
grant execute on function public.choose_role(public.app_role) to authenticated;

create table public.farms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique,
  name text not null,
  location text not null,
  description text,
  years_operating integer,
  product_types text[] not null default '{}',
  business_reg_number text,
  verification_note text,
  verification_status text not null default 'unverified',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.farms to anon;
grant select, insert, update on public.farms to authenticated;
grant all on public.farms to service_role;
alter table public.farms enable row level security;
create policy "farms public read" on public.farms for select to anon, authenticated using (true);
create policy "farmer insert own farm" on public.farms for insert to authenticated
  with check (auth.uid() = owner_id and public.has_role(auth.uid(),'farmer') and verification_status in ('unverified','pending'));
create policy "farmer update own farm" on public.farms for update to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create or replace function public.protect_farm_verification()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.verification_status is distinct from old.verification_status
     and not public.has_role(auth.uid(),'admin') then
    if not (old.verification_status = 'unverified' and new.verification_status = 'pending') then
      new.verification_status := old.verification_status;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger farms_protect before update on public.farms for each row execute function public.protect_farm_verification();

create table public.buyer_profiles (
  user_id uuid primary key,
  buyer_type text not null,
  business_name text,
  location text not null,
  typical_needs text[] not null default '{}',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.buyer_profiles to authenticated;
grant all on public.buyer_profiles to service_role;
alter table public.buyer_profiles enable row level security;
create policy "buyer own select" on public.buyer_profiles for select to authenticated using (auth.uid() = user_id);
create policy "buyer own insert" on public.buyer_profiles for insert to authenticated with check (auth.uid() = user_id and public.has_role(auth.uid(),'buyer'));
create policy "buyer own update" on public.buyer_profiles for update to authenticated using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();