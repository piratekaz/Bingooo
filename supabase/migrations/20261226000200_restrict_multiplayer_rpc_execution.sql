-- Guest multiplayer uses the anon role with per-player random tokens.
-- Do not expose these privileged RPCs to authenticated users or PUBLIC.
revoke execute on function public.bingo_call_number(text,text,integer) from public, authenticated, anon;
grant execute on function public.bingo_call_number(text,text,integer) to anon;
revoke execute on function public.bingo_create_room(text,integer[],text,text,text) from public, authenticated, anon;
grant execute on function public.bingo_create_room(text,integer[],text,text,text) to anon;
revoke execute on function public.bingo_exit_room(text,text,text) from public, authenticated, anon;
grant execute on function public.bingo_exit_room(text,text,text) to anon;
revoke execute on function public.bingo_get_room(uuid,text) from public, authenticated, anon;
grant execute on function public.bingo_get_room(uuid,text) to anon;
revoke execute on function public.bingo_join_room(text,text,integer[],text) from public, authenticated, anon;
grant execute on function public.bingo_join_room(text,text,integer[],text) to anon;
revoke execute on function public.bingo_restart_game(text,text) from public, authenticated, anon;
grant execute on function public.bingo_restart_game(text,text) to anon;
revoke execute on function public.bingo_set_ready(text,text,boolean) from public, authenticated, anon;
grant execute on function public.bingo_set_ready(text,text,boolean) to anon;
revoke execute on function public.bingo_start_game(text,text) from public, authenticated, anon;
grant execute on function public.bingo_start_game(text,text) to anon;
revoke execute on function public.bingo_start_new_game(text,text,text,text) from public, authenticated, anon;
grant execute on function public.bingo_start_new_game(text,text,text,text) to anon;
revoke execute on function public.bingo_update_card(text,text,integer[]) from public, authenticated, anon;
grant execute on function public.bingo_update_card(text,text,integer[]) to anon;
revoke execute on function public.bingo_update_name(text,text,text) from public, authenticated, anon;
grant execute on function public.bingo_update_name(text,text,text) to anon;

revoke execute on function public.xox_create_room(text,text,text,text) from public, authenticated, anon;
grant execute on function public.xox_create_room(text,text,text,text) to anon;
revoke execute on function public.xox_exit(text,text) from public, authenticated, anon;
grant execute on function public.xox_exit(text,text) to anon;
revoke execute on function public.xox_join_room(text,text,text) from public, authenticated, anon;
grant execute on function public.xox_join_room(text,text,text) to anon;
revoke execute on function public.xox_move(text,text,integer) from public, authenticated, anon;
grant execute on function public.xox_move(text,text,integer) to anon;
revoke execute on function public.xox_restart(text,text) from public, authenticated, anon;
grant execute on function public.xox_restart(text,text) to anon;
revoke execute on function public.xox_snapshot(text,text) from public, authenticated, anon;
grant execute on function public.xox_snapshot(text,text) to anon;

-- Legacy functions are not called by the current frontend.
revoke execute on function public.bingo_mark_number(text,text,integer,boolean) from public, authenticated, anon;
revoke execute on function public.bingo_claim_win(text,text) from public, authenticated, anon;

-- Prevent future functions created by the migration owner from being callable by PUBLIC.
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
