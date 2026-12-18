-- GiftFlow public share cards. Run in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.cards (
  share_id uuid primary key default gen_random_uuid(),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  owner_token_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.cards add column if not exists owner_token_hash text;

alter table public.cards enable row level security;

-- No anon/authenticated policies are created. All reads and writes go through
-- Next.js server routes using the service-role key, which bypasses RLS.
revoke all on table public.cards from anon, authenticated;
grant select, insert, delete on table public.cards to service_role;

create index if not exists cards_created_at_idx on public.cards (created_at desc);


-- Public read URLs are intentionally enabled for images attached to a shared card.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('giftflow-cards', 'giftflow-cards', true, 260000, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- No client upload policy is added. Next.js server routes upload with the
-- service-role key after validating and resizing the image payload.
