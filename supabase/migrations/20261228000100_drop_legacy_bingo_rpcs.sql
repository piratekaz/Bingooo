-- Remove legacy Bingo RPCs that the current frontend no longer uses.
-- They were already revoked from client roles in the security migration.
drop function if exists public.bingo_mark_number(text,text,integer,boolean);
drop function if exists public.bingo_claim_win(text,text);
drop function if exists public.bingo_restart_game(text,text);
drop function if exists public.bingo_set_ready(text,text,boolean);
