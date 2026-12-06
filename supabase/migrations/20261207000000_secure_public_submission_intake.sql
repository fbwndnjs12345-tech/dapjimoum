create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.submission_rate_limits (
  ip_hash text primary key check (char_length(ip_hash) = 64),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table private.submission_rate_limits enable row level security;
revoke all on private.submission_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on private.submission_rate_limits to service_role;

create or replace function public.consume_submission_rate_limit(
  p_ip_hash text,
  p_limit integer default 4,
  p_window_seconds integer default 900
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, private, pg_temp
as $$
declare
  v_count integer;
begin
  if p_ip_hash is null or char_length(p_ip_hash) <> 64
     or p_limit < 1 or p_limit > 20
     or p_window_seconds < 60 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit parameters' using errcode = '22023';
  end if;
  insert into private.submission_rate_limits(ip_hash, window_started_at, request_count, updated_at)
  values (p_ip_hash, now(), 1, now())
  on conflict (ip_hash) do update
    set window_started_at = case
          when private.submission_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then now()
          else private.submission_rate_limits.window_started_at
        end,
        request_count = case
          when private.submission_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1
          else private.submission_rate_limits.request_count + 1
        end,
        updated_at = now()
  returning request_count into v_count;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.consume_submission_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_submission_rate_limit(text, integer, integer) to service_role;
drop policy if exists "Anyone can submit valid book requests and link reports" on public.user_submissions;
revoke insert on public.user_submissions from anon, authenticated;
grant insert on public.user_submissions to service_role;
grant select on public.answer_links, public.books to service_role;
