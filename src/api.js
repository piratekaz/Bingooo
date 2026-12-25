import { db } from './config.js';
export async function rpc(fn,args){const {data,error}=await db.rpc(fn,args);if(error)throw error;return data}
export const roomApi={
  create:(payload)=>rpc('bingo_create_room',payload),
  join:(payload)=>rpc('bingo_join_room',payload),
  snapshot:(roomId,playerToken)=>rpc('bingo_get_room',{p_room_id:roomId,p_player_token:playerToken}),
  start:(code,hostToken)=>rpc('bingo_start_game',{p_code:code,p_host_token:hostToken}),
  callNumber:(code,playerToken,number)=>rpc('bingo_call_number',{p_code:code,p_player_token:playerToken,p_number:number}),
  saveCard:(code,playerToken,card)=>rpc('bingo_update_card',{p_code:code,p_player_token:playerToken,p_card:card}),
  updateName:(code,playerToken,name)=>rpc('bingo_update_name',{p_code:code,p_player_token:playerToken,p_name:name}),
  exit:(code,playerToken,hostToken)=>rpc('bingo_exit_room',{p_code:code,p_player_token:playerToken,p_host_token:hostToken}),
  newGame:(code,hostToken,newCode,newHostToken)=>rpc('bingo_start_new_game',{p_code:code,p_host_token:hostToken,p_new_code:newCode,p_new_host_token:newHostToken})
};
