-- Run once in a new Supabase project. These policies intentionally allow
-- anyone with the publishable key to read and edit all RSVP responses.
begin;

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(btrim(full_name)) > 0),
  created_at timestamptz not null default now()
);

create table public.rsvps (
  guest_id uuid primary key references public.guests(id) on delete restrict,
  attendance text not null check (attendance in ('accept', 'decline')),
  guest_count integer,
  guest_names text,
  message text,
  created_at timestamptz not null default now(),
  check (
    (attendance = 'accept' and guest_count is not null and guest_count between 1 and 5)
    or (attendance = 'decline' and guest_count is null and guest_names is null)
  )
);

alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
revoke all on table public.guests, public.rsvps from public, anon, authenticated;

grant select on public.guests to anon;
grant select, insert, update on public.rsvps to anon;

create policy "Shared guest list" on public.guests for select to anon using (true);
create policy "Shared RSVP lookup" on public.rsvps for select to anon using (true);
create policy "Shared RSVP submission" on public.rsvps for insert to anon with check (true);
create policy "Shared RSVP editing" on public.rsvps for update to anon using (true) with check (true);

insert into public.guests (full_name)
values ('Maria Santos'), ('Juan Santos'), ('Ana Cruz'), ('Miguel Reyes'), ('Sofia Garcia'), ('Daniel Flores');

commit;
