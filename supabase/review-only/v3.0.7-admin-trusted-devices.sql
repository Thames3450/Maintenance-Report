-- Approve devices from the authenticated project owner's Dashboard only.
create table if not exists public.admin_trusted_devices (
  device_hash text primary key check (device_hash ~ '^[a-f0-9]{64}$'),
  profile_id uuid not null references public.app_profiles(id) on delete cascade,
  label text not null default 'Approved device',
  approved_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  revoked_at timestamptz,
  last_used_at timestamptz,
  check (expires_at > approved_at)
);
alter table public.admin_trusted_devices enable row level security;
revoke all on public.admin_trusted_devices from public, anon, authenticated;
grant select, update on public.admin_trusted_devices to service_role;
