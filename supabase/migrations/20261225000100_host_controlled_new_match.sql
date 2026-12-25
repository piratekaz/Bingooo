alter table public.bingo_rooms
  add column if not exists next_room_id uuid references public.bingo_rooms(id) on delete set null;

create or replace function public.bingo_get_room(p_room_id uuid, p_player_token text)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_room public.bingo_rooms; v_player public.bingo_players; v_players jsonb;
begin
  if p_room_id is null or p_player_token is null or length(p_player_token)<20 then raise exception 'Invalid room session'; end if;
  select * into v_room from public.bingo_rooms where id=p_room_id;
  if not found then raise exception 'Room not found'; end if;
  select * into v_player from public.bingo_players where room_id=p_room_id and player_token=p_player_token;
  if not found and v_room.next_room_id is not null then
    select * into v_player from public.bingo_players where room_id=v_room.next_room_id and player_token=p_player_token;
    if found then select * into v_room from public.bingo_rooms where id=v_room.next_room_id; end if;
  end if;
  if v_player.id is null or v_player.room_id<>v_room.id then raise exception 'Player session not found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,'room_id',p.room_id,'display_name',p.display_name,'card',p.card,
    'marked_numbers',p.marked_numbers,'is_host',p.is_host,'joined_at',p.joined_at,
    'finish_rank',p.finish_rank,'is_ready',p.is_ready,'card_ready',p.card_ready
  ) order by p.joined_at,p.id),'[]'::jsonb) into v_players
  from public.bingo_players p where p.room_id=v_room.id;
  return jsonb_build_object('room',jsonb_build_object(
    'id',v_room.id,'code',v_room.code,'status',v_room.status,'called_numbers',v_room.called_numbers,
    'current_number',v_room.current_number,'winner_player_id',v_room.winner_player_id,
    'current_turn_player_id',v_room.current_turn_player_id,'finished_at',v_room.finished_at,
    'updated_at',v_room.updated_at,'next_room_id',v_room.next_room_id,
    'host_token',case when v_player.is_host then v_room.host_token else null end
  ),'players',v_players);
end;
$$;

create or replace function public.bingo_start_new_game(
  p_code text, p_host_token text, p_new_code text, p_new_host_token text
)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_old public.bingo_rooms; v_new public.bingo_rooms; v_host public.bingo_players;
begin
  if p_new_code is null or p_new_code !~ '^[A-Z0-9]{6}$'
     or p_new_host_token is null or length(p_new_host_token)<20 then
    raise exception 'Invalid new room details';
  end if;
  select * into v_old from public.bingo_rooms where code=upper(trim(p_code)) for update;
  if not found then raise exception 'Room not found'; end if;
  if v_old.host_token is distinct from p_host_token then raise exception 'Only the host can start a new game'; end if;
  if v_old.status<>'finished' then raise exception 'The current match is not finished'; end if;
  if v_old.next_room_id is not null then raise exception 'A new game has already been created'; end if;
  if (select count(*) from public.bingo_players where room_id=v_old.id) not between 2 and 5 then
    raise exception 'Invalid player count';
  end if;

  insert into public.bingo_rooms(code,host_token,status,called_numbers,current_number,winner_player_id,current_turn_player_id)
  values(p_new_code,p_new_host_token,'lobby','{}'::integer[],null,null,null)
  returning * into v_new;

  update public.bingo_players p set
    room_id=v_new.id,
    card=(select array_agg(n order by random()) from generate_series(1,25) n),
    marked_numbers='{}'::integer[],finish_rank=null,is_ready=false,card_ready=true,
    is_host=(p.player_token=(select hp.player_token from public.bingo_players hp where hp.room_id=v_old.id and hp.is_host limit 1)),
    joined_at=now()
  where p.room_id=v_old.id;

  update public.bingo_rooms set next_room_id=v_new.id,updated_at=now() where id=v_old.id;
  select * into v_host from public.bingo_players where room_id=v_new.id and is_host limit 1;
  return jsonb_build_object('room',to_jsonb(v_new),'player',to_jsonb(v_host));
end;
$$;

revoke all on function public.bingo_start_new_game(text,text,text,text) from public;
grant execute on function public.bingo_start_new_game(text,text,text,text) to anon, authenticated;
