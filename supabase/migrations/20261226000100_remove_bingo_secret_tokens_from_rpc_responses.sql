create or replace function public.bingo_create_room(
  p_name text, p_card integer[], p_player_token text, p_host_token text, p_code text
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_room public.bingo_rooms;
  v_player public.bingo_players;
begin
  if p_name is null or char_length(trim(p_name)) not between 1 and 24
     or p_card is null or array_length(p_card,1) <> 25
     or (select count(distinct x) from unnest(p_card) x) <> 25
     or exists(select 1 from unnest(p_card) x where x < 1 or x > 25)
     or p_player_token is null or char_length(p_player_token) < 20
     or p_host_token is null or char_length(p_host_token) < 20
     or p_code !~ '^[A-Z0-9]{6}$'
  then raise exception 'Invalid room data'; end if;

  insert into public.bingo_rooms(code,host_token)
  values(p_code,p_host_token)
  returning * into v_room;

  insert into public.bingo_players(room_id,player_token,display_name,card,is_host)
  values(v_room.id,p_player_token,trim(p_name),p_card,true)
  returning * into v_player;

  insert into public.bingo_player_history(player_name)
  values(trim(p_name));

  return jsonb_build_object(
    'room', to_jsonb(v_room) - 'host_token',
    'player', to_jsonb(v_player) - 'player_token'
  );
end;
$function$;

create or replace function public.bingo_get_room(p_room_id uuid, p_player_token text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_room public.bingo_rooms;
  v_player public.bingo_players;
  v_players jsonb;
begin
  if p_room_id is null or p_player_token is null or length(p_player_token)<20 then
    raise exception 'Invalid room session';
  end if;

  select * into v_room from public.bingo_rooms where id=p_room_id;
  if not found then raise exception 'Room not found'; end if;

  select * into v_player from public.bingo_players
  where room_id=p_room_id and player_token=p_player_token;

  if not found and v_room.next_room_id is not null then
    select * into v_player from public.bingo_players
    where room_id=v_room.next_room_id and player_token=p_player_token;
    if found then
      select * into v_room from public.bingo_rooms where id=v_room.next_room_id;
    end if;
  end if;

  if v_player.id is null or v_player.room_id<>v_room.id then
    raise exception 'Player session not found';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,'room_id',p.room_id,'display_name',p.display_name,'card',p.card,
    'marked_numbers',p.marked_numbers,'is_host',p.is_host,'joined_at',p.joined_at,
    'finish_rank',p.finish_rank,'is_ready',p.is_ready,'card_ready',p.card_ready
  ) order by p.joined_at,p.id),'[]'::jsonb)
  into v_players
  from public.bingo_players p where p.room_id=v_room.id;

  return jsonb_build_object(
    'room',jsonb_build_object(
      'id',v_room.id,'code',v_room.code,'status',v_room.status,
      'called_numbers',v_room.called_numbers,'current_number',v_room.current_number,
      'winner_player_id',v_room.winner_player_id,
      'current_turn_player_id',v_room.current_turn_player_id,
      'finished_at',v_room.finished_at,'updated_at',v_room.updated_at,
      'next_room_id',v_room.next_room_id
    ),
    'players',v_players
  );
end;
$function$;
