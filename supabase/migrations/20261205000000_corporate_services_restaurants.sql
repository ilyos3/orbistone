-- Non-destructive migration for ORBISTONE Corporate Services & Restaurants module.

create table if not exists public.corp_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry_slug text not null check (
    industry_slug in ('restaurants', 'retail', 'manufacturing', 'professional_services')
  ),
  delivery_mode text not null default 'self_service' check (
    delivery_mode in ('self_service', 'advisory', 'hybrid')
  ),
  base_currency text not null default 'KRW',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.corp_organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.corp_organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (
    role in ('owner', 'admin', 'finance_manager', 'analyst', 'member', 'viewer')
  ),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.corp_business_locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.corp_organizations(id) on delete cascade,
  name text not null,
  city text,
  country_code text not null default 'KR',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.corp_restaurant_metrics (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.corp_organizations(id) on delete cascade,
  location_id uuid references public.corp_business_locations(id) on delete set null,
  period_label text not null,
  is_demo_data boolean not null default false,
  food_revenue numeric(18, 2) not null default 0,
  beverage_revenue numeric(18, 2) not null default 0,
  other_revenue numeric(18, 2) not null default 0,
  order_count integer not null default 0,
  food_purchases numeric(18, 2) not null default 0,
  opening_food_inventory numeric(18, 2) not null default 0,
  closing_food_inventory numeric(18, 2) not null default 0,
  food_waste_cost numeric(18, 2) not null default 0,
  direct_payroll numeric(18, 2) not null default 0,
  payroll_taxes_benefits numeric(18, 2) not null default 0,
  overtime_cost numeric(18, 2) not null default 0,
  rent numeric(18, 2) not null default 0,
  utilities numeric(18, 2) not null default 0,
  marketing numeric(18, 2) not null default 0,
  maintenance numeric(18, 2) not null default 0,
  other_opex numeric(18, 2) not null default 0,
  depreciation_tax numeric(18, 2) not null default 0,
  cash_inflows numeric(18, 2) not null default 0,
  cash_outflows numeric(18, 2) not null default 0,
  ending_cash_balance numeric(18, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.corp_advisory_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.corp_organizations(id) on delete cascade,
  location_id uuid references public.corp_business_locations(id) on delete set null,
  requested_by uuid not null references auth.users(id) on delete cascade,
  assigned_analyst_id uuid references auth.users(id) on delete set null,
  service_type text not null,
  requirements text not null,
  status text not null default 'submitted' check (
    status in ('submitted', 'in_review', 'in_progress', 'deliverable_ready', 'completed')
  ),
  analyst_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_corp_members_user on public.corp_organization_members(user_id);
create index if not exists idx_corp_rest_metrics_org on public.corp_restaurant_metrics(organization_id, period_label);
create index if not exists idx_corp_advisory_org on public.corp_advisory_requests(organization_id, status);

alter table public.corp_organizations enable row level security;
alter table public.corp_organization_members enable row level security;
alter table public.corp_business_locations enable row level security;
alter table public.corp_restaurant_metrics enable row level security;
alter table public.corp_advisory_requests enable row level security;

create or replace function public.is_corp_org_member(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.corp_organization_members m
    where m.organization_id = target_org_id
      and m.user_id = auth.uid()
  );
$$;

drop policy if exists "corp_orgs_select" on public.corp_organizations;
create policy "corp_orgs_select" on public.corp_organizations
  for select using (public.is_corp_org_member(id) or created_by = auth.uid());

drop policy if exists "corp_orgs_insert" on public.corp_organizations;
create policy "corp_orgs_insert" on public.corp_organizations
  for insert with check (auth.uid() = created_by);

drop policy if exists "corp_members_select" on public.corp_organization_members;
create policy "corp_members_select" on public.corp_organization_members
  for select using (public.is_corp_org_member(organization_id));

drop policy if exists "corp_locations_all" on public.corp_business_locations;
create policy "corp_locations_all" on public.corp_business_locations
  for all using (public.is_corp_org_member(organization_id))
  with check (public.is_corp_org_member(organization_id));

drop policy if exists "corp_rest_metrics_all" on public.corp_restaurant_metrics;
create policy "corp_rest_metrics_all" on public.corp_restaurant_metrics
  for all using (public.is_corp_org_member(organization_id))
  with check (public.is_corp_org_member(organization_id));

drop policy if exists "corp_advisory_select" on public.corp_advisory_requests;
create policy "corp_advisory_select" on public.corp_advisory_requests
  for select using (public.is_corp_org_member(organization_id) or assigned_analyst_id = auth.uid());

drop policy if exists "corp_advisory_insert" on public.corp_advisory_requests;
create policy "corp_advisory_insert" on public.corp_advisory_requests
  for insert with check (public.is_corp_org_member(organization_id) and auth.uid() = requested_by);

drop policy if exists "corp_advisory_update" on public.corp_advisory_requests;
create policy "corp_advisory_update" on public.corp_advisory_requests
  for update using (public.is_corp_org_member(organization_id) or assigned_analyst_id = auth.uid());
