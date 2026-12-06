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
     or p_limit < 1 or p_limit > 200
     or p_window_seconds < 60 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit parameters' using errcode = '22023';
  end if;
  delete from private.submission_rate_limits where updated_at < now() - interval '24 hours';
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
