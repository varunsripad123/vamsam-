-- Vamsam: share a tree by the relative's email instead of their account ID.
--
-- Run once in the Supabase SQL editor. It only ADDS two functions; no table,
-- policy, trigger or existing data is changed. Safe to run again.
--
-- Existing rules these functions rely on (already in the project):
--   family_trees.owner_id text, editors text[], viewers text[], revision int
--   trigger check_tree_update: revision must go up by exactly 1, a person can be
--   an editor or a viewer but not both, and only the owner may change access.

-- Who has access to one of my trees, with their emails. Owner only.
create or replace function public.tree_access_list(p_tree text)
returns table (user_id text, email text, role text)
language sql
stable
security definer
set search_path = ''
as $$
  select m.uid, u.email::text, m.role
  from public.family_trees t
  cross join lateral (
    select unnest(coalesce(t.editors, '{}')) as uid, 'editor'::text as role
    union all
    select unnest(coalesce(t.viewers, '{}')), 'viewer'::text
  ) m
  left join auth.users u on u.id::text = m.uid
  where t.id::text = p_tree
    and t.owner_id = (select auth.uid())::text;
$$;

-- Give the account that signs in with p_email access to my tree. Owner only.
-- Returns 'ok', 'no_account' (nobody has signed up with that email yet) or 'self'.
create or replace function public.tree_share_by_email(p_tree text, p_email text, p_role text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me text := (select auth.uid())::text;
  v_owner text;
  v_target text;
begin
  if v_me is null then
    raise exception 'Please sign in again.';
  end if;
  if p_role not in ('viewer', 'editor') then
    raise exception 'Choose Viewer or Editor.';
  end if;

  select t.owner_id into v_owner
  from public.family_trees t
  where t.id::text = p_tree
  for update;
  if v_owner is null or v_owner <> v_me then
    raise exception 'Only the owner can change access';
  end if;

  select u.id::text into v_target
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;
  if v_target is null then
    return 'no_account';
  end if;
  if v_target = v_me then
    return 'self';
  end if;

  update public.family_trees t
  set editors = case when p_role = 'editor'
                  then array_append(array_remove(coalesce(t.editors, '{}'), v_target), v_target)
                  else array_remove(coalesce(t.editors, '{}'), v_target) end,
      viewers = case when p_role = 'viewer'
                  then array_append(array_remove(coalesce(t.viewers, '{}'), v_target), v_target)
                  else array_remove(coalesce(t.viewers, '{}'), v_target) end,
      revision = t.revision + 1
  where t.id::text = p_tree;

  return 'ok';
end;
$$;

-- Only signed-in users may call them.
revoke all on function public.tree_access_list(text) from public, anon;
revoke all on function public.tree_share_by_email(text, text, text) from public, anon;
grant execute on function public.tree_access_list(text) to authenticated;
grant execute on function public.tree_share_by_email(text, text, text) to authenticated;

-- Make the API notice the new functions straight away.
notify pgrst, 'reload schema';
