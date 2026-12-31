-- =============================================================================
-- QuoteFlow — Supabase Database Schema & Row Level Security (RLS)
-- Paste and run this entire script in your Supabase SQL Editor.
-- =============================================================================

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  is_pro boolean not null default false,
  plan_type text not null default 'free' check (plan_type in ('free', 'monthly', 'lifetime')),
  license_key text,
  default_currency text not null default 'USD',
  default_tax_percent numeric(6, 2) not null default 10,
  default_terms text not null default 'Payment is due within 14 days of the issue date. Thank you for your business.',
  default_template text not null default 'minimalist',
  brand_color text not null default '#18181b',
  business jsonb not null default '{}'::jsonb,
  sample_seeded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Clients
create table if not exists public.clients (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default '',
  company text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. Documents (Quotes, Estimates, Invoices)
create table if not exists public.documents (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null default 'quote' check (type in ('quote', 'estimate', 'invoice')),
  doc_number text not null default '',
  title text not null default '',
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue')),
  currency text not null default 'USD',
  issue_date text,
  due_date text,
  template text not null default 'minimalist',
  accent_color text not null default '#18181b',
  business jsonb not null default '{}'::jsonb,
  client_id text default '',
  client jsonb not null default '{}'::jsonb,
  items jsonb not null default '[]'::jsonb,
  tax_percent numeric(6, 2) not null default 0,
  discount_percent numeric(6, 2) not null default 0,
  notes text not null default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Indexes for fast workspace queries
create index if not exists idx_documents_user_updated on public.documents (user_id, updated_at desc);
create index if not exists idx_documents_user_status on public.documents (user_id, status);
create index if not exists idx_clients_user_updated on public.clients (user_id, updated_at desc);

-- Automatically update updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.documents enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Clients policies
drop policy if exists "Users can view own clients" on public.clients;
create policy "Users can view own clients"
  on public.clients for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own clients" on public.clients;
create policy "Users can insert own clients"
  on public.clients for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own clients" on public.clients;
create policy "Users can update own clients"
  on public.clients for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own clients" on public.clients;
create policy "Users can delete own clients"
  on public.clients for delete
  using (auth.uid() = user_id);

-- Documents policies
drop policy if exists "Users can view own documents" on public.documents;
create policy "Users can view own documents"
  on public.documents for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own documents" on public.documents;
create policy "Users can insert own documents"
  on public.documents for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own documents" on public.documents;
create policy "Users can update own documents"
  on public.documents for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own documents" on public.documents;
create policy "Users can delete own documents"
  on public.documents for delete
  using (auth.uid() = user_id);

-- NOTE FOR PRODUCTION BILLING:
-- Before going live with paid subscriptions, restrict client updates to
-- `is_pro`, `plan_type`, and `license_key` and update them exclusively from a
-- trusted backend webhook or Supabase Edge Function using the service role key.
