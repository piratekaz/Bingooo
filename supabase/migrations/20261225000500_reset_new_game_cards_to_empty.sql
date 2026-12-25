create or replace function public.bingo_start_new_game(
  p_code text, p_host_token text, p_new_code text, p_new_host_token text
)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare
  v_old public.bingo_rooms;
  v_new public.bingo_rooms;
  v_host public.bingo_players;
  v_winner_exists boolean;
begin
  if p_new_code is null or p_new_code !~ '^[A-Z0-9]{6}$'
     or p_new_host_token is null or length(p_new_host_token)<20 then
    raise exception 'Invalid new room details';
  end if;
  select * into v_old from public.bingo_rooms
    where code=upper(trim(p_code)) for update;
  if not found then raise exception 'Room not found'; end if;
  if v_old.host_token is distinct from p_host_token then
    raise exception 'Only the host can start a new game';
  end if;
  if v_old.status not in ('playing','finished') then
    raise exception 'The current match has not started';
  end if;
  if v_old.next_room_id is not null then
    raise exception 'A new game has already been created';
  end if;
  select exists(
    select 1 from public.bingo_players
    where room_id=v_old.id and finish_rank is not null
  ) into v_winner_exists;
  if v_old.status<>'finished' and not v_winner_exists then
    raise exception 'A player must complete Bingo before starting a new game';
  end if;
  if (select count(*) from public.bingo_players where room_id=v_old.id) not between 2 and 5 then
    raise exception 'Invalid player count';
  end if;

  insert into public.bingo_rooms(
    code,host_token,status,called_numbers,current_number,winner_player_id,current_turn_player_id
  )
  values(p_new_code,p_new_host_token,'lobby','{}'::integer[],null,null,null)
  returning * into v_new;

  update public.bingo_players p set
    room_id=v_new.id,
    card=(select array_agg(n order by n) from generate_series(1,25) n),
    marked_numbers='{}'::integer[],
    finish_rank=null,
    is_ready=false,
    card_ready=false,
    joined_at=now()
  where p.room_id=v_old.id;

  update public.bingo_rooms
    set next_room_id=v_new.id,updated_at=now()
    where id=v_old.id;

  select * into v_host from public.bingo_players
    where room_id=v_new.id and is_host limit 1;
  return jsonb_build_object('room',to_jsonb(v_new),'player',to_jsonb(v_host));
end;
$$;

revoke all on function public.bingo_start_new_game(text,text,text,text) from public;
grant execute on function public.bingo_start_new_game(text,text,text,text) to anon, authenticated;