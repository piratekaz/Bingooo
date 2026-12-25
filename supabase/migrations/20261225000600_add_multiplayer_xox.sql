create table if not exists public.xox_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  host_token text not null,
  board text[] not null default array['','','','','','','','','']::text[],
  current_turn text not null default 'X' check (current_turn in ('X','O')),
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  winner text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.xox_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.xox_rooms(id) on delete cascade,
  player_token text not null unique,
  display_name text not null,
  mark text not null check (mark in ('X','O')),
  joined_at timestamptz not null default now(),
  unique(room_id,mark)
);
alter table public.xox_rooms enable row level security;
alter table public.xox_players enable row level security;
revoke all on public.xox_rooms, public.xox_players from anon, authenticated;

create or replace function public.xox_snapshot(p_code text,p_player_token text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; me public.xox_players; ps jsonb;
begin
 select * into r from public.xox_rooms where code=upper(trim(p_code));
 if not found then raise exception 'Room not found'; end if;
 select * into me from public.xox_players where room_id=r.id and player_token=p_player_token;
 if not found then raise exception 'Player session not found'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'display_name',p.display_name,'mark',p.mark) order by p.joined_at),'[]'::jsonb)
 into ps from public.xox_players p where p.room_id=r.id;
 return jsonb_build_object('room',jsonb_build_object('id',r.id,'code',r.code,'board',r.board,'current_turn',r.current_turn,'status',r.status,'winner',r.winner),'players',ps,'player',jsonb_build_object('id',me.id,'display_name',me.display_name,'mark',me.mark,'is_host',me.mark='X'));
end $$;

create or replace function public.xox_create_room(p_code text,p_name text,p_player_token text,p_host_token text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; p public.xox_players;
begin
 if p_code !~ '^[A-Z0-9]{6}$' or length(p_player_token)<20 or length(p_host_token)<20 or length(trim(p_name)) not between 1 and 24 then raise exception 'Invalid room details'; end if;
 insert into public.xox_rooms(code,host_token) values(p_code,p_host_token) returning * into r;
 insert into public.xox_players(room_id,player_token,display_name,mark) values(r.id,p_player_token,trim(p_name),'X') returning * into p;
 return jsonb_build_object('room',jsonb_build_object('id',r.id,'code',r.code,'board',r.board,'current_turn',r.current_turn,'status',r.status,'winner',r.winner),'player',jsonb_build_object('id',p.id,'display_name',p.display_name,'mark',p.mark,'is_host',true));
end $$;

create or replace function public.xox_join_room(p_code text,p_name text,p_player_token text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; p public.xox_players;
begin
 select * into r from public.xox_rooms where code=upper(trim(p_code)) for update;
 if not found then raise exception 'Room not found'; end if;
 if r.status<>'waiting' or (select count(*) from public.xox_players where room_id=r.id)>=2 then raise exception 'Room is full or game already started'; end if;
 if length(p_player_token)<20 or length(trim(p_name)) not between 1 and 24 then raise exception 'Enter a valid name'; end if;
 insert into public.xox_players(room_id,player_token,display_name,mark) values(r.id,p_player_token,trim(p_name),'O') returning * into p;
 update public.xox_rooms set status='playing',updated_at=now() where id=r.id;
 return public.xox_snapshot(r.code,p_player_token);
end $$;

create or replace function public.xox_move(p_code text,p_player_token text,p_cell integer)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; p public.xox_players; b text[]; lines integer[][]; ln integer[]; won boolean:=false; draw boolean:=false;
begin
 select * into r from public.xox_rooms where code=upper(trim(p_code)) for update;
 if not found then raise exception 'Room not found'; end if;
 select * into p from public.xox_players where room_id=r.id and player_token=p_player_token;
 if not found then raise exception 'Player session not found'; end if;
 if r.status<>'playing' then raise exception 'Waiting for the other player or game is finished'; end if;
 if r.current_turn<>p.mark then raise exception 'Wait for your turn'; end if;
 if p_cell<0 or p_cell>8 or r.board[p_cell+1]<>'' then raise exception 'That cell is not available'; end if;
 b:=r.board; b[p_cell+1]:=p.mark;
 lines:=array[[1,2,3],[4,5,6],[7,8,9],[1,4,7],[2,5,8],[3,6,9],[1,5,9],[3,5,7]];
 foreach ln slice 1 in array lines loop
  if b[ln[1]]=p.mark and b[ln[2]]=p.mark and b[ln[3]]=p.mark then won:=true; exit; end if;
 end loop;
 draw:=not won and array_position(b,'') is null;
 update public.xox_rooms set board=b,current_turn=case when won or draw then current_turn else case when p.mark='X' then 'O' else 'X' end end,status=case when won or draw then 'finished' else 'playing' end,winner=case when won then p.mark when draw then 'DRAW' else null end,updated_at=now() where id=r.id;
 return public.xox_snapshot(r.code,p_player_token);
end $$;

create or replace function public.xox_restart(p_code text,p_player_token text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; p public.xox_players;
begin
 select * into r from public.xox_rooms where code=upper(trim(p_code)) for update;
 if not found then raise exception 'Room not found'; end if;
 select * into p from public.xox_players where room_id=r.id and player_token=p_player_token;
 if not found then raise exception 'Player session not found'; end if;
 if p.mark<>'X' then raise exception 'Only the room host can restart'; end if;
 if (select count(*) from public.xox_players where room_id=r.id)<>2 then raise exception 'Both players must be in the room'; end if;
 update public.xox_rooms set board=array['','','','','','','','','']::text[],current_turn='X',status='playing',winner=null,updated_at=now() where id=r.id;
 return public.xox_snapshot(r.code,p_player_token);
end $$;

create or replace function public.xox_exit(p_code text,p_player_token text)
returns void language plpgsql security definer set search_path=''
as $$
declare r public.xox_rooms; p public.xox_players;
begin
 select * into r from public.xox_rooms where code=upper(trim(p_code)) for update;
 if not found then return; end if;
 select * into p from public.xox_players where room_id=r.id and player_token=p_player_token;
 if not found then return; end if;
 if p.mark='X' then delete from public.xox_rooms where id=r.id;
 else delete from public.xox_players where id=p.id; update public.xox_rooms set status='waiting',board=array['','','','','','','','','']::text[],current_turn='X',winner=null,updated_at=now() where id=r.id;
 end if;
end $$;

revoke all on function public.xox_snapshot(text,text),public.xox_create_room(text,text,text,text),public.xox_join_room(text,text,text),public.xox_move(text,text,integer),public.xox_restart(text,text),public.xox_exit(text,text) from public;
grant execute on function public.xox_snapshot(text,text),public.xox_create_room(text,text,text,text),public.xox_join_room(text,text,text),public.xox_move(text,text,integer),public.xox_restart(text,text),public.xox_exit(text,text) to anon,authenticated;