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

  -- Only return the requesting player's card and marks. Opponents' card layouts
  -- are private to them; room members only need their names and readiness/rank.
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,
    'room_id',p.room_id,
    'display_name',p.display_name,
    'card',case when p.id=v_player.id then p.card else null end,
    'marked_numbers',case when p.id=v_player.id then p.marked_numbers else null end,
    'is_host',p.is_host,
    'joined_at',p.joined_at,
    'finish_rank',p.finish_rank,
    'is_ready',p.is_ready,
    'card_ready',p.card_ready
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
