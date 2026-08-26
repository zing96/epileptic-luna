-- Roles
create type public.journal_role as enum ('owner','editor','viewer');

-- Journals
create table public.journals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null default 'My Journal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.journals to authenticated;
grant all on public.journals to service_role;
alter table public.journals enable row level security;

create table public.journal_members (
  id uuid primary key default gen_random_uuid(),
  journal_id uuid not null references public.journals(id) on delete cascade,
  user_id uuid not null,
  role public.journal_role not null default 'viewer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (journal_id, user_id)
);
grant select, insert, update, delete on public.journal_members to authenticated;
grant all on public.journal_members to service_role;
alter table public.journal_members enable row level security;

create table public.journal_invites (
  id uuid primary key default gen_random_uuid(),
  journal_id uuid not null references public.journals(id) on delete cascade,
  email text not null,
  role public.journal_role not null default 'viewer',
  status text not null default 'pending',
  invited_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index journal_invites_journal_email_idx on public.journal_invites (journal_id, lower(email)) where status = 'pending';
grant select, insert, update, delete on public.journal_invites to authenticated;
grant all on public.journal_invites to service_role;
alter table public.journal_invites enable row level security;

-- Helper functions (security definer, avoid recursive RLS)
create or replace function public.journal_role_of(_journal_id uuid, _user_id uuid)
returns public.journal_role
language sql stable security definer set search_path = public as $$
  select role from public.journal_members where journal_id = _journal_id and user_id = _user_id
$$;

create or replace function public.is_journal_member(_journal_id uuid, _user_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.journal_members where journal_id = _journal_id and user_id = _user_id)
$$;

create or replace function public.can_edit_journal(_journal_id uuid, _user_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.journal_members
    where journal_id = _journal_id and user_id = _user_id and role in ('owner','editor')
  )
$$;

create or replace function public.is_journal_owner(_journal_id uuid, _user_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.journal_members
    where journal_id = _journal_id and user_id = _user_id and role = 'owner'
  )
$$;

-- Policies: journals
create policy "Members can view journals" on public.journals for select to authenticated
  using (public.is_journal_member(id, auth.uid()));
create policy "Users can create own journal" on public.journals for insert to authenticated
  with check (owner_id = auth.uid());
create policy "Owner can update journal" on public.journals for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "Owner can delete journal" on public.journals for delete to authenticated
  using (owner_id = auth.uid());

-- Policies: journal_members
create policy "Members can view membership" on public.journal_members for select to authenticated
  using (user_id = auth.uid() or public.is_journal_member(journal_id, auth.uid()));
create policy "Owner can add members" on public.journal_members for insert to authenticated
  with check (
    public.is_journal_owner(journal_id, auth.uid())
    or (user_id = auth.uid() and exists (select 1 from public.journals j where j.id = journal_id and j.owner_id = auth.uid()))
  );
create policy "Owner can update members" on public.journal_members for update to authenticated
  using (public.is_journal_owner(journal_id, auth.uid()))
  with check (public.is_journal_owner(journal_id, auth.uid()));
create policy "Owner or self can remove membership" on public.journal_members for delete to authenticated
  using (public.is_journal_owner(journal_id, auth.uid()) or user_id = auth.uid());

-- Policies: journal_invites
create policy "Owner can view invites" on public.journal_invites for select to authenticated
  using (public.is_journal_owner(journal_id, auth.uid()) or lower(email) = lower(coalesce(auth.email(), '')));
create policy "Owner can create invites" on public.journal_invites for insert to authenticated
  with check (public.is_journal_owner(journal_id, auth.uid()) and invited_by = auth.uid());
create policy "Owner can update invites" on public.journal_invites for update to authenticated
  using (public.is_journal_owner(journal_id, auth.uid()))
  with check (public.is_journal_owner(journal_id, auth.uid()));
create policy "Owner can delete invites" on public.journal_invites for delete to authenticated
  using (public.is_journal_owner(journal_id, auth.uid()));

-- updated_at triggers
create trigger update_journals_updated_at before update on public.journals
  for each row execute function public.update_updated_at_column();
create trigger update_journal_members_updated_at before update on public.journal_members
  for each row execute function public.update_updated_at_column();
create trigger update_journal_invites_updated_at before update on public.journal_invites
  for each row execute function public.update_updated_at_column();

-- Add journal_id to data tables
alter table public.seizures add column journal_id uuid references public.journals(id) on delete cascade;
alter table public.medications add column journal_id uuid references public.journals(id) on delete cascade;

-- Backfill: create a journal per distinct existing owner
insert into public.journals (owner_id, name)
select distinct user_id, 'My Journal' from (
  select user_id from public.seizures union select user_id from public.medications
) u
on conflict do nothing;

insert into public.journal_members (journal_id, user_id, role)
select j.id, j.owner_id, 'owner' from public.journals j
on conflict (journal_id, user_id) do nothing;

update public.seizures s set journal_id = j.id
from public.journals j where j.owner_id = s.user_id and s.journal_id is null;
update public.medications m set journal_id = j.id
from public.journals j where j.owner_id = m.user_id and m.journal_id is null;

create index seizures_journal_id_idx on public.seizures(journal_id);
create index medications_journal_id_idx on public.medications(journal_id);
create index journal_members_user_id_idx on public.journal_members(user_id);

-- Replace owner-only policies with journal-based ones
drop policy if exists "Users manage own seizures" on public.seizures;
drop policy if exists "Users manage own medications" on public.medications;

create policy "Journal members can view seizures" on public.seizures for select to authenticated
  using (public.is_journal_member(journal_id, auth.uid()));
create policy "Editors can insert seizures" on public.seizures for insert to authenticated
  with check (public.can_edit_journal(journal_id, auth.uid()) and user_id = auth.uid());
create policy "Editors can update seizures" on public.seizures for update to authenticated
  using (public.can_edit_journal(journal_id, auth.uid()))
  with check (public.can_edit_journal(journal_id, auth.uid()));
create policy "Editors can delete seizures" on public.seizures for delete to authenticated
  using (public.can_edit_journal(journal_id, auth.uid()));

create policy "Journal members can view medications" on public.medications for select to authenticated
  using (public.is_journal_member(journal_id, auth.uid()));
create policy "Editors can insert medications" on public.medications for insert to authenticated
  with check (public.can_edit_journal(journal_id, auth.uid()) and user_id = auth.uid());
create policy "Editors can update medications" on public.medications for update to authenticated
  using (public.can_edit_journal(journal_id, auth.uid()))
  with check (public.can_edit_journal(journal_id, auth.uid()));
create policy "Editors can delete medications" on public.medications for delete to authenticated
  using (public.can_edit_journal(journal_id, auth.uid()));

-- Ensure a personal journal exists + accept pending invites for the caller
create or replace function public.bootstrap_journals()
returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  mail text := lower(coalesce(auth.email(), ''));
  jid uuid;
begin
  if uid is null then return; end if;

  select id into jid from public.journals where owner_id = uid limit 1;
  if jid is null then
    insert into public.journals (owner_id, name) values (uid, 'My Journal') returning id into jid;
  end if;
  insert into public.journal_members (journal_id, user_id, role)
  values (jid, uid, 'owner') on conflict (journal_id, user_id) do nothing;

  if mail <> '' then
    insert into public.journal_members (journal_id, user_id, role)
    select i.journal_id, uid, i.role from public.journal_invites i
    where i.status = 'pending' and lower(i.email) = mail
    on conflict (journal_id, user_id) do update set role = excluded.role;

    update public.journal_invites set status = 'accepted'
    where status = 'pending' and lower(email) = mail;
  end if;
end;
$$;

revoke all on function public.bootstrap_journals() from public;
grant execute on function public.bootstrap_journals() to authenticated;