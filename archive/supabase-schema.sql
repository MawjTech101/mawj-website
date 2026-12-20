-- ============================================
-- Mawj Website — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================

-- Projects (Portfolio)
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  title_ar text,
  short_description text not null,
  short_description_ar text,
  long_description text not null,
  long_description_ar text,
  challenge text,
  challenge_ar text,
  features text,
  features_ar text,
  results text,
  results_ar text,
  impact text,
  impact_ar text,
  thumbnail text,
  home_image text,
  images text[] default '{}',
  logo text,
  color text default '#9D10FF',
  tech_stack text[] default '{}',
  categories text[] default '{}',
  project_type text not null check (project_type in ('case-study', 'product')),
  project_link text,
  journey jsonb default '[]',
  "order" integer default 0,
  created_at timestamptz default now()
);

-- Founders
create table if not exists founders (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  name_ar text,
  title text not null,
  title_ar text,
  bio text not null,
  bio_ar text,
  expertise text[] default '{}',
  photo text,
  "order" integer default 0
);

-- Journey Milestones (founder journey)
create table if not exists journey_milestones (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  title_ar text,
  description text not null,
  description_ar text,
  year text not null,
  sector text not null,
  "order" integer default 0
);

-- Services
create table if not exists services (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  title_ar text,
  description text not null,
  description_ar text,
  capabilities text[] default '{}',
  icon text,
  "order" integer default 0
);

-- Blog Posts
create table if not exists blog_posts (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  title_ar text,
  excerpt text not null,
  excerpt_ar text,
  content text not null,
  content_ar text,
  author text not null,
  category text not null,
  tags text[] default '{}',
  featured_image text,
  published_at timestamptz default now(),
  status text default 'draft' check (status in ('draft', 'published')),
  reading_time integer
);

-- Contact Submissions
create table if not exists contact_submissions (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz default now()
);

-- Site Content (hero, footer, etc.)
create table if not exists site_content (
  id uuid default gen_random_uuid() primary key,
  key text unique not null,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- ============================================
-- Row Level Security (public read, admin write)
-- ============================================
alter table projects enable row level security;
alter table founders enable row level security;
alter table journey_milestones enable row level security;
alter table services enable row level security;
alter table blog_posts enable row level security;
alter table contact_submissions enable row level security;
alter table site_content enable row level security;

-- Public read policies
create policy "Public read projects" on projects for select using (true);
create policy "Public read founders" on founders for select using (true);
create policy "Public read milestones" on journey_milestones for select using (true);
create policy "Public read services" on services for select using (true);
create policy "Public read published posts" on blog_posts for select using (status = 'published');
create policy "Public read site content" on site_content for select using (true);

-- ============================================
-- Seed data — Founders
-- ============================================
insert into founders (name, title, bio, expertise, "order") values
(
  'Mohammad Soqar',
  'Co-Founder & Lead Engineer',
  'Full-stack developer, mobile developer, AI engineer, automation specialist, and UI/UX designer. Mohammad is the technical vision behind Mawj.',
  array['Full-Stack', 'Mobile', 'AI/ML', 'Automation', 'UI/UX'],
  1
),
(
  'Sham Alahmad',
  'Co-Founder & AI Engineer',
  'Computer engineer and AI engineer. Sham ensures AI is a foundational capability at Mawj, not just a feature.',
  array['AI/ML', 'Computer Engineering', 'Data Science', 'NLP'],
  2
);

-- ============================================
-- Seed data — Services
-- ============================================
insert into services (title, description, capabilities, "order") values
(
  'Consulting & Freelancing',
  'Coming soon — description to be provided.',
  array['Technical Architecture', 'Code Review', 'AI Strategy', 'Team Augmentation', 'Performance Optimization'],
  1
),
(
  'Custom Projects',
  'Coming soon — description to be provided.',
  array['Web Applications', 'Mobile Apps', 'AI/ML Systems', 'API Development', 'Cloud Infrastructure'],
  2
),
(
  'Products & SaaS',
  'Coming soon — description to be provided.',
  array['Product Design', 'Full-Stack Development', 'AI Integration', 'Scalable Architecture', 'Continuous Deployment'],
  3
);
