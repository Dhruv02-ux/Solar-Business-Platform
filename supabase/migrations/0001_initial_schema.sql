-- =============================================================================
-- Solar Business Platform - Initial PostgreSQL / Supabase Schema
-- Version: 0001
-- Normalized schema with strict Row Level Security (RLS), audit timestamps,
-- role-based access control (RBAC), and explicit indexes.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('owner', 'admin', 'manager', 'employee');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.publish_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_status as enum (
    'new', 'contacted', 'follow_up', 'site_visit_scheduled',
    'quotation_sent', 'converted', 'lost'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.quotation_status as enum ('draft', 'sent', 'approved', 'rejected', 'expired');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.article_type as enum ('news', 'technology', 'policy', 'guide');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tech_maturity as enum ('commercial', 'emerging', 'research');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.project_status as enum ('planned', 'in_progress', 'commissioned', 'completed');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- SHARED TRIGGER FOR updated_at
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- PROFILES & ROLES (linked to Supabase auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text,
  role public.user_role not null default 'employee',
  designation text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Security-definer helpers for RLS (prevents recursive policy lookups)
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and is_active = true
  );
$$;

create or replace function public.is_admin_or_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('owner', 'admin');
$$;

create or replace function public.is_manager_or_above()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('owner', 'admin', 'manager');
$$;

-- -----------------------------------------------------------------------------
-- SITE SETTINGS (singleton row key = 'default')
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'default',
  business_name text not null,
  business_name_hi text not null,
  tagline text not null,
  tagline_hi text not null,
  logo_url text,
  phone text,
  whatsapp text,
  email text,
  address text,
  address_hi text,
  working_hours text,
  working_hours_hi text,
  owner_name text not null,
  owner_designation text not null,
  owner_designation_hi text not null,
  owner_bio text not null,
  owner_bio_hi text not null,
  owner_philosophy text,
  owner_philosophy_hi text,
  owner_photo_url text,
  default_language text not null default 'en' check (default_language in ('en', 'hi')),
  default_theme text not null default 'system' check (default_theme in ('light', 'dark', 'system')),
  default_tax_rate numeric(5,2) not null default 0 check (default_tax_rate >= 0 and default_tax_rate <= 50),
  quotation_terms text,
  seo_title text,
  seo_description text,
  social_links jsonb not null default '{}'::jsonb,
  feature_flags jsonb not null default '{}'::jsonb,
  is_verified boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- SERVICE AREAS
-- -----------------------------------------------------------------------------
create table if not exists public.service_areas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  name_hi text not null,
  district text,
  state text not null default 'Haryana',
  summary text not null,
  summary_hi text not null,
  is_active boolean not null default true,
  is_confirmed boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- PRODUCTS & CATEGORIES
-- -----------------------------------------------------------------------------
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  name_hi text not null,
  description text,
  description_hi text,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.product_categories (id) on delete set null,
  slug text not null unique,
  name text not null,
  name_hi text not null,
  brand text,
  short_description text not null,
  short_description_hi text not null,
  image_url text,
  efficiency text,
  capacity text,
  warranty text,
  price_label text not null default 'Request a Quote',
  specs jsonb not null default '{}'::jsonb,
  applications text[] not null default '{}',
  advantages text[] not null default '{}',
  limitations text[] not null default '{}',
  datasheet_url text,
  availability text not null default 'confirm_with_team',
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  status public.publish_status not null default 'draft',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- SERVICES
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  name_hi text not null,
  short_description text not null,
  short_description_hi text not null,
  overview text not null,
  overview_hi text not null,
  who_needs_it text,
  how_it_works text,
  benefits text[] not null default '{}',
  requirements text[] not null default '{}',
  process_steps text[] not null default '{}',
  image_url text,
  icon_name text not null default 'Sun',
  is_enabled boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- TEAM MEMBERS
-- -----------------------------------------------------------------------------
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  designation_hi text not null,
  bio text not null,
  bio_hi text not null,
  responsibilities text[] not null default '{}',
  photo_url text,
  is_active boolean not null default true,
  is_placeholder boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- PROJECTS & PROJECT IMAGES
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_hi text not null,
  location text not null,
  project_type text not null,
  capacity_kw numeric(10,2),
  installation_date date,
  completion_date date,
  project_status public.project_status not null default 'planned',
  equipment_used text[] not null default '{}',
  description text not null,
  description_hi text not null,
  verified_generation_note text,
  customer_reference text,
  assigned_team text,
  internal_notes text,
  is_featured boolean not null default false,
  is_placeholder boolean not null default false,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  image_url text not null,
  caption text,
  sort_order integer not null default 0
);

-- -----------------------------------------------------------------------------
-- TESTIMONIALS & FAQS
-- -----------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  location text,
  quote text not null,
  quote_hi text,
  project_type text,
  has_customer_consent boolean not null default false,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'general',
  question text not null,
  question_hi text not null,
  answer text not null,
  answer_hi text not null,
  sort_order integer not null default 0,
  status public.publish_status not null default 'published'
);

-- -----------------------------------------------------------------------------
-- ARTICLES (unified for News, Technology Centre, Government Policies, Guides)
-- -----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  content_type public.article_type not null,
  category text not null,
  title text not null,
  title_hi text not null,
  summary text not null,
  summary_hi text not null,
  body text not null,
  body_hi text,
  simple_explanation text,
  technical_explanation text,
  business_relevance text,
  advantages text[] not null default '{}',
  limitations text[] not null default '{}',
  maturity public.tech_maturity,
  eligibility text,
  audience_type text,
  source_name text,
  source_url text,
  last_verified_date date,
  published_date date,
  image_url text,
  is_featured boolean not null default false,
  status public.publish_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- VIDEOS (YouTube embeds only; no copyrighted re-uploads)
-- -----------------------------------------------------------------------------
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_hi text,
  category text not null,
  youtube_url text not null,
  channel_name text,
  description text,
  status public.publish_status not null default 'published',
  created_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- LEADS & ACTIVITIES (Private CRM)
-- -----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  location text not null,
  customer_type text not null,
  service_required text not null,
  monthly_bill numeric(12,2),
  message text,
  consent_given boolean not null default false,
  source text not null default 'website_form',
  status public.lead_status not null default 'new',
  assigned_to uuid references public.profiles (id) on delete set null,
  follow_up_date date,
  internal_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  activity_type text not null default 'note',
  note text not null,
  created_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- QUOTATIONS & ITEMS (Private)
-- -----------------------------------------------------------------------------
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique,
  lead_id uuid references public.leads (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_location text not null,
  tax_rate numeric(5,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 50),
  subtotal numeric(14,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  terms text,
  valid_until date,
  status public.quotation_status not null default 'draft',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations (id) on delete cascade,
  item_name text not null,
  item_type text not null default 'product',
  quantity numeric(10,2) not null check (quantity > 0),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  line_total numeric(14,2) not null check (line_total >= 0),
  sort_order integer not null default 0
);

-- -----------------------------------------------------------------------------
-- PRIVATE BUSINESS KNOWLEDGE & RESEARCH WORKSPACE
-- -----------------------------------------------------------------------------
create table if not exists public.knowledge_notes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  summary text not null,
  notes text,
  tags text[] not null default '{}',
  source_url text,
  published_date date,
  last_reviewed_date date,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  is_verified boolean not null default false,
  is_read boolean not null default false,
  is_bookmarked boolean not null default false,
  owner_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- MEDIA ASSETS REGISTRY
-- -----------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0),
  is_private boolean not null default false,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- INDEXES
-- -----------------------------------------------------------------------------
create index if not exists idx_products_category_status on public.products (category_id, status);
create index if not exists idx_articles_type_status on public.articles (content_type, status);
create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_leads_status_assigned on public.leads (status, assigned_to);
create index if not exists idx_leads_follow_up on public.leads (follow_up_date);
create index if not exists idx_lead_activities_lead on public.lead_activities (lead_id);
create index if not exists idx_quotation_items_quote on public.quotation_items (quotation_id);
create index if not exists idx_knowledge_owner_bookmarked on public.knowledge_notes (owner_id, is_bookmarked);

-- -----------------------------------------------------------------------------
-- UPDATED_AT TRIGGERS
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'site_settings', 'service_areas', 'products',
    'services', 'team_members', 'projects', 'articles',
    'leads', 'quotations', 'knowledge_notes'
  ] loop
    execute format('drop trigger if exists set_updated_at_%I on public.%I', t, t);
    execute format(
      'create trigger set_updated_at_%I before update on public.%I for each row execute function public.handle_updated_at()',
      t, t
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.service_areas enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.services enable row level security;
alter table public.team_members enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.articles enable row level security;
alter table public.videos enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activities enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;
alter table public.knowledge_notes enable row level security;
alter table public.media_assets enable row level security;

-- Public catalog read policies (published / active only)
create policy "public_read_site_settings" on public.site_settings for select using (true);
create policy "public_read_service_areas" on public.service_areas for select using (is_active = true);
create policy "public_read_product_categories" on public.product_categories for select using (is_active = true);
create policy "public_read_published_products" on public.products for select using (status = 'published');
create policy "public_read_enabled_services" on public.services for select using (is_enabled = true);
create policy "public_read_active_team" on public.team_members for select using (is_active = true);
create policy "public_read_published_projects" on public.projects for select using (status = 'published');
create policy "public_read_project_images" on public.project_images for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));
create policy "public_read_consented_testimonials" on public.testimonials for select
  using (status = 'published' and has_customer_consent = true);
create policy "public_read_published_faqs" on public.faqs for select using (status = 'published');
create policy "public_read_published_articles" on public.articles for select using (status = 'published');
create policy "public_read_published_videos" on public.videos for select using (status = 'published');

-- Admin / Owner full CMS management
create policy "admin_manage_site_settings" on public.site_settings for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_service_areas" on public.service_areas for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_product_categories" on public.product_categories for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_products" on public.products for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_services" on public.services for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_team" on public.team_members for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_projects" on public.projects for all using (public.is_manager_or_above()) with check (public.is_manager_or_above());
create policy "admin_manage_project_images" on public.project_images for all using (public.is_manager_or_above()) with check (public.is_manager_or_above());
create policy "admin_manage_testimonials" on public.testimonials for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_faqs" on public.faqs for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_articles" on public.articles for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
create policy "admin_manage_videos" on public.videos for all using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());

-- Profiles: users read own profile; owner/admin manage all profiles
create policy "self_read_profile" on public.profiles for select using (id = auth.uid() or public.is_admin_or_owner());
create policy "owner_manage_profiles" on public.profiles for all using (public.current_user_role() = 'owner') with check (public.current_user_role() = 'owner');

-- Leads: server/public insert with consent; managers+ see all, employees see assigned only
create policy "public_insert_lead_with_consent" on public.leads for insert
  with check (consent_given = true and status = 'new' and assigned_to is null);
create policy "staff_read_scoped_leads" on public.leads for select
  using (public.is_manager_or_above() or assigned_to = auth.uid());
create policy "staff_update_scoped_leads" on public.leads for update
  using (public.is_manager_or_above() or assigned_to = auth.uid())
  with check (public.is_manager_or_above() or assigned_to = auth.uid());
create policy "admin_delete_leads" on public.leads for delete using (public.is_admin_or_owner());

create policy "staff_read_lead_activities" on public.lead_activities for select
  using (exists (select 1 from public.leads l where l.id = lead_id and (public.is_manager_or_above() or l.assigned_to = auth.uid())));
create policy "staff_insert_lead_activities" on public.lead_activities for insert
  with check (public.is_staff() and author_id = auth.uid());

-- Quotations: managers and above only
create policy "manager_manage_quotations" on public.quotations for all
  using (public.is_manager_or_above()) with check (public.is_manager_or_above());
create policy "manager_manage_quotation_items" on public.quotation_items for all
  using (public.is_manager_or_above()) with check (public.is_manager_or_above());

-- Private knowledge workspace: owner/admin/manager only (no public access)
create policy "knowledge_workspace_access" on public.knowledge_notes for all
  using (public.is_manager_or_above() or owner_id = auth.uid())
  with check (public.is_manager_or_above() or owner_id = auth.uid());

-- Media assets: public images readable by all; private documents restricted to staff
create policy "media_read_public_or_staff" on public.media_assets for select
  using (is_private = false or public.is_staff());
create policy "media_admin_write" on public.media_assets for all
  using (public.is_admin_or_owner()) with check (public.is_admin_or_owner());
