import { $ } from '../shared/config.js';
import { rpc as call } from '../shared/api.js';
import { token, newRoomCode, esc } from '../shared/game-logic.js';
const setCurrentPage=(page)=>localStorage.setItem('bingooo-current-page',page);
// [XOX STATE] Room, player, polling, and request state.
let xoxRoom=null,xoxPlayer=null,xoxToken=null,xoxPoll=null,xoxBusy=false;
const xoxSay=(message)=>{$('xoxStatus').textContent=message;};
// [XOX RENDER] Player list, turn status, and board rendering.
function renderXox(data){
 if(data){xoxRoom=data.room;xoxPlayer=data.player;xoxRoom.players=data.players||xoxRoom.players||[];}
 if(!xoxRoom||!xoxPlayer)return;
 $('xoxSetup').classList.add('hidden');$('xoxLobby').classList.remove('hidden');$('xoxRoomCode').textContent=xoxRoom.code;
 $('xoxPlayers').innerHTML=(xoxRoom.players||[]).map(p=>'<div class="person"><span>'+esc(p.display_name)+'</span><span class="tag">'+p.mark+(p.mark===xoxPlayer.mark?' · YOU':'')+'</span></div>').join('');
 const board=Array.isArray(xoxRoom.board)?xoxRoom.board:Array(9).fill('');const winner=xoxRoom.winner;
 xoxSay(xoxRoom.status==='waiting'?'Waiting for another player to join…':winner==='DRAW'?'It’s a draw!':winner?winner+' wins!':xoxRoom.current_turn===xoxPlayer.mark?'Your turn ('+xoxPlayer.mark+')':'Waiting for '+xoxRoom.current_turn+'…');
 $('xoxBoard').innerHTML='';
 board.forEach((value,i)=>{const cell=document.createElement('button');cell.type='button';cell.className='xox-cell '+String(value||'').toLowerCase();cell.textContent=value;cell.disabled=!!value||xoxRoom.status!=='playing'||xoxRoom.current_turn!==xoxPlayer.mark||xoxBusy;cell.setAttribute('aria-label','Cell '+(i+1)+(value?', '+value:' empty'));cell.onclick=()=>playXoxMove(i);$('xoxBoard').appendChild(cell)});
 $('xoxReset').classList.toggle('hidden',xoxRoom.status!=='finished'||!xoxPlayer.is_host);
}
// [XOX SYNC] Snapshot polling and player moves.
async function xoxSnapshot(){if(!xoxRoom||!xoxToken)return;try{const data=await call('xox_snapshot',{p_code:xoxRoom.code,p_player_token:xoxToken});renderXox(data)}catch(e){xoxSay(e.message||'Could not sync room.')}}
async function playXoxMove(index){if(xoxBusy||!xoxRoom||!xoxPlayer)return;xoxBusy=true;try{const data=await call('xox_move',{p_code:xoxRoom.code,p_player_token:xoxToken,p_cell:index});renderXox(data)}catch(e){xoxSay(e.message||'Move failed.');await xoxSnapshot()}finally{xoxBusy=false;renderXox()}}
// [XOX SESSION] Restore, create, and join room flows.
async function restoreXoxSession(){setCurrentPage('xox-game');const saved=JSON.parse(localStorage.getItem('bingooo-xox-session')||'null');if(!saved?.code||!saved?.playerToken)return;$('homePage').classList.add('hidden');$('siteHero').classList.add('hidden');$('seoIntro').classList.add('hidden');$('xoxPage').classList.remove('hidden');$('xoxName').value=saved.name||'';xoxToken=saved.playerToken;xoxRoom={code:saved.code,players:[],board:Array(9).fill(''),status:'waiting'};$('xoxSetup').classList.add('hidden');$('xoxLobby').classList.remove('hidden');$('xoxRoomCode').textContent=saved.code;$('xoxPlayers').innerHTML='';$('xoxBoard').innerHTML='';xoxSay('Reconnecting to XOX room '+saved.code+'…');try{const data=await Promise.race([call('xox_snapshot',{p_code:saved.code,p_player_token:xoxToken}),new Promise((_,reject)=>setTimeout(()=>reject(new Error('XOX reconnect timed out')),8000))]);renderXox(data);startXoxPolling()}catch(e){if(e.message==='XOX reconnect timed out'){localStorage.removeItem('bingooo-xox-session');xoxRoom=null;xoxPlayer=null;$('xoxLobby').classList.add('hidden');$('xoxSetup').classList.remove('hidden');xoxSay('Could not reconnect to the previous XOX room. Create or join a room again.');return;}xoxSay('Could not reconnect yet. Check your connection and try again.');startXoxPolling()}}
function startXoxPolling(){if(xoxPoll)clearInterval(xoxPoll);xoxPoll=setInterval(()=>{if(document.visibilityState==='visible'&&xoxRoom)xoxSnapshot()},1200)}
function stopXoxPolling(){if(xoxPoll)clearInterval(xoxPoll);xoxPoll=null;}
async function createXoxRoom(){if(xoxBusy)return;const name=$('xoxName').value.trim();if(!name)return xoxSay('Enter your name first.');xoxBusy=true;try{xoxToken=token();const code=newRoomCode();const data=await call('xox_create_room',{p_code:code,p_name:name,p_player_token:xoxToken,p_host_token:token()});localStorage.setItem('bingooo-xox-session',JSON.stringify({code,playerToken:xoxToken,name}));setCurrentPage('xox-game');renderXox(data);startXoxPolling();xoxSay('Room created. Share the code and wait for a player.')}catch(e){xoxSay(e.message||'Could not create XOX room.')}finally{xoxBusy=false}}
async function joinXoxRoom(){if(xoxBusy)return;const name=$('xoxName').value.trim(),code=$('xoxCode').value.trim().toUpperCase();if(!name)return xoxSay('Enter your name first.');if(code.length!==6)return xoxSay('Enter a valid 6-character room code.');xoxBusy=true;try{xoxToken=token();const data=await call('xox_join_room',{p_code:code,p_name:name,p_player_token:xoxToken});localStorage.setItem('bingooo-xox-session',JSON.stringify({code,playerToken:xoxToken,name}));setCurrentPage('xox-game');renderXox(data);startXoxPolling()}catch(e){xoxSay(e.message||'Could not join XOX room.')}finally{xoxBusy=false}}
// [XOX EVENTS] Room actions, invite sharing, restart, and exit.
$('xoxCreate').onclick=createXoxRoom;$('xoxJoin').onclick=joinXoxRoom;
$('xoxCopyCode').onclick=async()=>{if(!xoxRoom?.code)return;try{await navigator.clipboard.writeText(xoxRoom.code);xoxSay('Room code copied: '+xoxRoom.code)}catch(e){xoxSay('Room code: '+xoxRoom.code)}};
$('xoxCopyUrl').onclick=async()=>{if(!xoxRoom?.code)return;const inviteUrl=new URL('https://bingooo-delta.vercel.app/');inviteUrl.searchParams.set('xox',xoxRoom.code);try{await navigator.clipboard.writeText(inviteUrl.toString());xoxSay('Invite URL copied. Share it with your opponent.')}catch(e){xoxSay('Invite URL: '+inviteUrl.toString())}};
$('xoxReset').onclick=async()=>{if(!xoxRoom||!xoxPlayer?.is_host||xoxBusy)return;xoxBusy=true;try{renderXox(await call('xox_restart',{p_code:xoxRoom.code,p_player_token:xoxToken}))}catch(e){xoxSay(e.message||'Could not restart game.')}finally{xoxBusy=false}};
$('xoxExit').onclick=async()=>{if(!xoxRoom||!xoxToken)return;try{await call('xox_exit',{p_code:xoxRoom.code,p_player_token:xoxToken})}catch(e){}if(xoxPoll)clearInterval(xoxPoll);xoxPoll=null;xoxRoom=null;xoxPlayer=null;xoxToken=null;localStorage.removeItem('bingooo-xox-session');setCurrentPage('xox-setup');$('xoxLobby').classList.add('hidden');$('xoxSetup').classList.remove('hidden');xoxSay('You left the room.')};
$('openXox').onclick=()=>{
 window.BingoooChain?.stopSync();
 setCurrentPage('xox-setup');
 $('homePage').classList.add('hidden');
 $('siteHero').classList.add('hidden');
 $('seoIntro').classList.add('hidden');
 $('xoxPage').classList.remove('hidden');
 restoreXoxSession();
};

window.BingoooXox={
 stopPolling:stopXoxPolling,
 restoreSession:restoreXoxSession,
 async joinInvite(code,name){
  $('xoxName').value=name;
  xoxToken=token();
  xoxSay('Joining XOX room '+code+'…');
  const data=await call('xox_join_room',{p_code:code,p_name:name,p_player_token:xoxToken});
  localStorage.setItem('bingooo-xox-session',JSON.stringify({code,playerToken:xoxToken,name}));
  setCurrentPage('xox-game');
  renderXox(data);
  startXoxPolling();
 }
};
