-- ============================================
-- Who may write: accounts with the role "admin"
-- Run this AFTER supabase-schema.sql
-- ============================================
--
-- "authenticated" is not enough: with open sign-ups, anybody can make an account with the public key of the website.
-- The role sits in app_metadata, which an account cannot change itself. Give it to one account like this:
--
--   update auth.users
--   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
--   where email = '<the address of the admin>';
--
-- After that, sign out and in again. Also turn sign-ups off: Authentication, Sign In / Providers, Allow new users.

create or replace function public.is_admin() returns boolean
language sql stable
set search_path = ''
as $$ select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'admin' $$;

do $$
declare
  content text;
  old record;
begin
  foreach content in array array['projects', 'founders', 'journey_milestones', 'services', 'blog_posts', 'site_content', 'contact_submissions'] loop
    -- The older version of this file let every account write, and everybody fill the contact table.
    for old in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = content
        and (policyname like 'Admin %' or policyname = 'Public insert submissions')
    loop
      execute format('drop policy %I on public.%I', old.policyname, content);
    end loop;

    execute format('create policy "Admin all" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', content);
  end loop;
end $$;
