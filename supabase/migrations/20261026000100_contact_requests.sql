create table public.contact_requests (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  phone text not null default '' check (char_length(phone) <= 20),
  message text not null check (char_length(message) between 1 and 1000),
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  notified_at timestamptz,
  notification_id text
);

create index contact_requests_ip_created_idx on public.contact_requests (ip_hash, created_at);
create index contact_requests_email_created_idx on public.contact_requests (email, created_at);
create index contact_requests_created_idx on public.contact_requests (created_at);

alter table public.contact_requests enable row level security;
revoke all on public.contact_requests from public, anon, authenticated;
grant select, insert, update on public.contact_requests to service_role;

-- Only the Edge Function's server credential can reserve a request. There is no
-- public REST insert/read policy that could bypass validation and rate limiting.
create function public.reserve_contact_request(
  p_id uuid,
  p_name text,
  p_email text,
  p_phone text,
  p_message text,
  p_ip_hash text
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  existing public.contact_requests%rowtype;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('contact-id:' || p_id::text, 0));
  select * into existing from public.contact_requests where id = p_id;
  if found then
    if existing.name is distinct from p_name or existing.email is distinct from p_email
       or existing.phone is distinct from p_phone or existing.message is distinct from p_message then
      raise exception using errcode = 'P0001', message = 'idempotency_conflict';
    end if;
    return pg_catalog.jsonb_build_object('id', existing.id, 'notified', existing.notified_at is not null, 'created_at', existing.created_at);
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('contact-global-limit', 0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('contact-email:' || p_email, 0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('contact-ip:' || p_ip_hash, 0));
  if (select count(*) from public.contact_requests where created_at > pg_catalog.now() - interval '1 hour') >= 100
     or (select count(*) from public.contact_requests
      where ip_hash = p_ip_hash and created_at > pg_catalog.now() - interval '15 minutes') >= 5
     or (select count(*) from public.contact_requests
         where email = p_email and created_at > pg_catalog.now() - interval '15 minutes') >= 3 then
    raise exception using errcode = 'P0001', message = 'rate_limit';
  end if;

  insert into public.contact_requests (id, name, email, phone, message, ip_hash)
  values (p_id, p_name, p_email, p_phone, p_message, p_ip_hash);
  return pg_catalog.jsonb_build_object('id', p_id, 'notified', false, 'created_at', pg_catalog.now());
end;
$$;

revoke all on function public.reserve_contact_request(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.reserve_contact_request(uuid, text, text, text, text, text) to service_role;
