-- Keep the implementation in the private schema. The public API wrapper runs
-- with its owner privileges and is the only client-callable entry point.
create or replace function public.bingo_update_name(p_code text,p_player_token text,p_name text)
returns void
language sql
security definer
set search_path to 'pg_catalog','private'
as $function$
  select private.bingo_update_name(p_code,p_player_token,p_name);
$function$;

revoke all on schema private from public, anon, authenticated;
revoke all on function private.bingo_update_name(text,text,text) from public, anon, authenticated;
revoke all on function public.bingo_update_name(text,text,text) from public, authenticated, anon;
grant execute on function public.bingo_update_name(text,text,text) to anon;
