-- Run after creating one administrator in Supabase Auth. This migration
-- preserves all existing guests, RSVPs, and anonymous RSVP policies.
begin;

create table if not exists public.dashboard_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.dashboard_admins enable row level security;
revoke all on table public.dashboard_admins from public, anon, authenticated;

create or replace function public.attendee_dashboard()
returns table (
  guest_id uuid,
  full_name text,
  guest_created_at timestamptz,
  attendance text,
  guest_count integer,
  guest_names text,
  message text,
  response_created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.dashboard_admins as admin where admin.user_id = auth.uid()
  ) then
    raise exception 'Dashboard access denied' using errcode = '42501';
  end if;

  return query
    select g.id, g.full_name, g.created_at, r.attendance, r.guest_count,
           r.guest_names, r.message, r.created_at
    from public.guests as g
    left join public.rsvps as r on r.guest_id = g.id
    order by g.full_name, g.id;
end;
$$;

revoke all on function public.attendee_dashboard() from public, anon, authenticated;
grant execute on function public.attendee_dashboard() to authenticated;

commit;
