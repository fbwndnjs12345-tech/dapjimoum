revoke all on function public.record_answer_link_click(uuid, uuid) from public, anon, authenticated;
grant execute on function public.record_answer_link_click(uuid, uuid) to service_role;
