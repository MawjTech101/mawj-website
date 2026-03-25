-- ============================================
-- Admin Write Policies for Mawj CMS
-- Run this AFTER supabase-schema.sql
-- These allow authenticated users to manage content
-- ============================================

-- Projects
create policy "Admin insert projects" on projects for insert to authenticated with check (true);
create policy "Admin update projects" on projects for update to authenticated using (true) with check (true);
create policy "Admin delete projects" on projects for delete to authenticated using (true);

-- Founders
create policy "Admin insert founders" on founders for insert to authenticated with check (true);
create policy "Admin update founders" on founders for update to authenticated using (true) with check (true);
create policy "Admin delete founders" on founders for delete to authenticated using (true);

-- Journey Milestones
create policy "Admin insert milestones" on journey_milestones for insert to authenticated with check (true);
create policy "Admin update milestones" on journey_milestones for update to authenticated using (true) with check (true);
create policy "Admin delete milestones" on journey_milestones for delete to authenticated using (true);

-- Services
create policy "Admin insert services" on services for insert to authenticated with check (true);
create policy "Admin update services" on services for update to authenticated using (true) with check (true);
create policy "Admin delete services" on services for delete to authenticated using (true);

-- Blog Posts (authenticated can also read drafts)
create policy "Admin read all posts" on blog_posts for select to authenticated using (true);
create policy "Admin insert posts" on blog_posts for insert to authenticated with check (true);
create policy "Admin update posts" on blog_posts for update to authenticated using (true) with check (true);
create policy "Admin delete posts" on blog_posts for delete to authenticated using (true);

-- Contact Submissions (admin read + delete)
create policy "Admin read submissions" on contact_submissions for select to authenticated using (true);
create policy "Admin delete submissions" on contact_submissions for delete to authenticated using (true);

-- Public insert for contact form
create policy "Public insert submissions" on contact_submissions for insert with check (true);

-- Site Content
create policy "Admin insert site content" on site_content for insert to authenticated with check (true);
create policy "Admin update site content" on site_content for update to authenticated using (true) with check (true);
create policy "Admin delete site content" on site_content for delete to authenticated using (true);
