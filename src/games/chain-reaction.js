import { $ } from '../shared/config.js';
import { rpc as call } from '../shared/api.js';
import { token, newRoomCode, esc } from '../shared/game-logic.js';
const setCurrentPage=(page)=>localStorage.setItem('bingooo-current-page',page);
// [CHAIN STATE] Room, player, turn, and sync state.
let chainRoom=null,chainPlayer=null,chainPlayers=[],chainToken=null,chainHostToken=null,chainPoll=null,chainBusy=false,chainSyncBusy=false,chainFullscreen=true;
const chainSay=(message)=>{$('chainTurn').textContent=message;};
const chainRpc=(fn,args)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Chain Reaction request timed out. Check your connection and retry.')),15000);call(fn,args).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});
function stopChainSync(){if(chainPoll){clearInterval(chainPoll);chainPoll=null;}}
function chainHaptic(kind='tap'){
 if(!('vibrate' in navigator))return;
 const patterns={tap:12,orb:[18,24,18],critical:[28,18,38],blast:[42,22,58,18,86]};
 try{navigator.vibrate(patterns[kind]||patterns.tap);}catch{}
}
function chainCellCapacity(index,cols,rows){
 const row=Math.floor(index/cols),col=index%cols;
 const corner=(row===0||row===rows-1)&&(col===0||col===cols-1);
 if(corner)return 2;
 if(row===0||row===rows-1||col===0||col===cols-1)return 3;
 return 4;
}
function chainHasBlast(before,after){
 const oldBoard=before?.board||[],newBoard=after?.board||[];
 return newBoard.some((cell,i)=>{const old=oldBoard[i]||{};return (old.count||0)>0&&((cell?.count||0)<(old.count||0)||cell?.owner!==old.owner);});
}
function showChainPage(setup=false){setCurrentPage(setup?'chain-setup':'chain-game');$('homePage').classList.add('hidden');$('siteHero').classList.add('hidden');$('seoIntro').classList.add('hidden');$('setup').classList.add('hidden');$('game').classList.add('hidden');$('xoxPage').classList.add('hidden');$('chainPage').classList.remove('hidden');$('chainSetup').classList.toggle('hidden',!setup);$('chainLobby').classList.toggle('hidden',setup);}
function saveChainSession(){localStorage.setItem('bingooo-chain-session',JSON.stringify({code:chainRoom.code,playerToken:chainToken,hostToken:chainHostToken,name:chainPlayer.display_name}));}
// [CHAIN RENDER] Player status and the vertical 10 × 6 board.
function renderChain(data){
 if(data){chainRoom=data.room;chainPlayers=data.players||[];chainPlayer=data.player||chainPlayer;}
 if(!chainRoom||!chainPlayer)return;
 $('chainPage').classList.toggle('chain-playing',chainRoom.status==='playing');
 $('chainPage').classList.toggle('chain-live',chainRoom.status==='playing'&&chainFullscreen);
 const backControl=document.getElementById('chainGameBack');if(backControl){backControl.textContent=chainFullscreen?'← Back':'⛶ Fullscreen';backControl.hidden=chainRoom.status!=='playing';}
 $('chainSetup').classList.add('hidden');$('chainLobby').classList.remove('hidden');$('chainRoomCode').textContent=chainRoom.code;if(!document.getElementById('chainGameBack')){const back=document.createElement('button');back.id='chainGameBack';back.type='button';back.className='chain-game-back';back.textContent='← Back';back.onclick=()=>{chainFullscreen=!chainFullscreen;renderChain();};$('chainLobby').insertBefore(back,$('chainLobby').firstChild);}$('chainRoomCode').parentElement.classList.toggle('chain-code-only',chainRoom.status==='playing');
 $('chainGameState').textContent=chainRoom.status==='lobby'?'Lobby · '+chainPlayers.length+'/8 players':chainRoom.status==='finished'?'Game finished':'Turn '+chainRoom.turn_number;
 $('chainRound').textContent='Round '+(chainRoom.round_number||1);
 const active=chainPlayers.find(p=>p.id===chainRoom.current_turn_player_id);
 $('chainPlayers').innerHTML=chainPlayers.map(p=>'<div class="chain-player '+(active?.id===p.id?'active':'')+'" style="--player-color:'+p.color+'"><span class="chain-dot"></span><div><strong>'+esc(p.display_name)+'</strong><small>'+(p.is_eliminated?'Eliminated':p.id===chainPlayer.id?'You':'Player')+'</small></div></div>').join('');
 const myTurn=active?.id===chainPlayer.id&&!chainPlayer.is_eliminated;
 chainSay(chainRoom.status==='lobby'?'Waiting for players. '+(chainPlayer.is_host?'Start when 2–8 players have joined.':'Waiting for the host to start.') : chainRoom.status==='finished'?(chainRoom.winner_player_id===chainPlayer.id?'You won! Last colour standing.':(chainPlayers.find(p=>p.id===chainRoom.winner_player_id)?.display_name||'A player')+' won the game.') : myTurn?'Your turn — choose an empty cell or one of your cells.':(active?.display_name||'Another player')+' is playing…');
 const board=Array.isArray(chainRoom.board)?chainRoom.board:[];const rows=Math.min(10,Math.max(1,Number(chainRoom.grid_rows)||10));const cols=Math.min(6,Math.max(1,Number(chainRoom.grid_cols)||6));const totalCells=rows*cols;const canMove=chainRoom.status==='playing'&&myTurn&&!chainBusy;$('chainBoard').style.setProperty('--chain-cols',cols);$('chainBoard').style.setProperty('--chain-rows',rows);$('chainBoard').setAttribute('aria-label','Chain Reaction '+rows+' rows by '+cols+' columns');
 $('chainBoard').innerHTML='';
 for(let cellIndex=0;cellIndex<totalCells;cellIndex++){const cell=board[cellIndex]||{owner:null,count:0};const owner=chainPlayers.find(p=>p.id===cell.owner);const button=document.createElement('button');button.type='button';button.className='chain-cell'+(owner?' owned':'');button.style.setProperty('--orb-color',owner?.color||'#dceaf0');button.disabled=!canMove||(owner&&owner.id!==chainPlayer.id);button.setAttribute('role','gridcell');button.setAttribute('aria-label','Row '+(Math.floor(cellIndex/cols)+1)+', column '+(cellIndex%cols+1)+', '+(cell.count||0)+' orbs'+(owner?' owned by '+owner.display_name:''));for(let orbIndex=0;orbIndex<(cell.count||0);orbIndex++){const orb=document.createElement('span');orb.className='orb';button.appendChild(orb);}button.onclick=()=>{const capacity=chainCellCapacity(cellIndex,cols,rows);const count=cell.count||0;chainHaptic(count>=capacity-1?'critical':count>0?'orb':'tap');playChainMove(cellIndex);};$('chainBoard').appendChild(button);}
 const winner=chainPlayers.find(p=>p.id===chainRoom.winner_player_id);$('chainWinner').classList.toggle('hidden',chainRoom.status!=='finished');$('chainWinner').textContent=winner?winner.display_name+' wins — last colour standing!':'';
 $('chainStart').classList.toggle('hidden',chainRoom.status!=='lobby'||!chainPlayer.is_host);$('chainStart').disabled=chainPlayers.length<2||chainPlayers.length>8;$('chainNewGame').classList.toggle('hidden',chainRoom.status!=='finished'||!chainPlayer.is_host);
}
// [CHAIN SESSION] Room-close handling, snapshots, and polling.
function chainRoomWasClosed(error){const message=String(error?.message||error||'');return /room.*(not found|does not exist|closed|ended)|invalid room|player.*(not found|not in room)|no rows returned|chain room not found/i.test(message);}
function handleChainRoomClosed(){stopChainSync();localStorage.removeItem('bingooo-chain-session');chainRoom=null;chainPlayer=null;chainPlayers=[];chainToken=null;chainHostToken=null;chainBusy=false;showChainPage(true);chainSay('The host ended this room. All players have been returned to the lobby.');}
async function chainSnapshot(){if(!chainRoom||!chainToken||chainSyncBusy)return;chainSyncBusy=true;try{const before=chainRoom;const data=await chainRpc('chain_snapshot',{p_code:chainRoom.code,p_player_token:chainToken});if(data?.room&&data?.player){if(before?.status==='playing'&&chainHasBlast(before,data))chainHaptic('blast');renderChain(data);}}catch(error){if(chainRoomWasClosed(error)){handleChainRoomClosed();return;}throw error;}finally{chainSyncBusy=false;}}
function startChainSync(){stopChainSync();chainPoll=setInterval(()=>{if(document.visibilityState==='visible'&&chainRoom)chainSnapshot().catch(e=>chainSay(e.message||'Could not sync room.'));},1300);}
// [CHAIN ACTIONS] Moves, room creation, joining, and rematches.
async function playChainMove(cellIndex){if(chainBusy||!chainRoom||chainRoom.status!=='playing'||chainRoom.current_turn_player_id!==chainPlayer.id)return;chainBusy=true;const before=chainRoom;renderChain();try{const result=await chainRpc('chain_move',{p_code:chainRoom.code,p_player_token:chainToken,p_cell:cellIndex});if(chainHasBlast(before,result))chainHaptic('blast');renderChain(result);}catch(e){chainSay(e.message||'Move failed.');await chainSnapshot().catch(()=>{});}finally{chainBusy=false;renderChain();}}
async function createChainRoom(){if(chainBusy)return;const name=$('chainName').value.trim()||localStorage.getItem('bingooo-display-name')||'';if(!name)return chainSay('Enter your name first.');chainBusy=true;chainSay('Creating room…');try{chainToken=token();chainHostToken=token();const code=newRoomCode();renderChain(await chainRpc('chain_create_room',{p_code:code,p_name:name,p_player_token:chainToken,p_host_token:chainHostToken}));await chainSnapshot();localStorage.setItem('bingooo-display-name',name);saveChainSession();showChainPage(false);startChainSync();chainSay('Room created. Share the code with 1–7 friends.');}catch(e){chainSay(e.message||'Could not create room.');}finally{chainBusy=false;}}
async function joinChainRoom(){if(chainBusy)return;const name=$('chainName').value.trim()||localStorage.getItem('bingooo-display-name')||'';const code=$('chainCode').value.trim().toUpperCase();if(!name)return chainSay('Enter your name first.');if(!/^[A-Z0-9]{6}$/.test(code))return chainSay('Enter a valid 6-character code.');chainBusy=true;chainSay('Joining room '+code+'…');try{stopChainSync();chainToken=token();chainHostToken=null;const data=await chainRpc('chain_join_room',{p_code:code,p_name:name,p_player_token:chainToken});if(!data?.room||!data?.player||!Array.isArray(data.players))throw new Error('The room did not return a valid player list. Please try joining again.');renderChain(data);localStorage.setItem('bingooo-display-name',name);saveChainSession();showChainPage(false);startChainSync();chainSay('Joined room '+code+'. Waiting for the host and other players…');}catch(e){chainToken=null;chainHostToken=null;chainSay(e.message||'Could not join room. Check the code and try again.');}finally{chainBusy=false;renderChain();}}
async function startChainGame(){if(!chainRoom||!chainPlayer?.is_host||chainBusy)return;chainFullscreen=true;chainBusy=true;try{renderChain(await chainRpc('chain_start_game',{p_code:chainRoom.code,p_host_token:chainHostToken}));await chainSnapshot();}catch(e){chainSay(e.message||'Could not start game.');}finally{chainBusy=false;renderChain();}}
async function newChainGame(){if(!chainRoom||!chainPlayer?.is_host||chainBusy)return;chainBusy=true;try{renderChain(await chainRpc('chain_new_game',{p_code:chainRoom.code,p_host_token:chainHostToken}));saveChainSession();}catch(e){chainSay(e.message||'Could not start a new game.');}finally{chainBusy=false;renderChain();}}
async function exitChainRoom(){if(chainBusy||!chainRoom||!chainPlayer)return;chainBusy=true;try{await chainRpc('chain_exit_room',{p_code:chainRoom.code,p_player_token:chainToken,p_host_token:chainHostToken});stopChainSync();localStorage.removeItem('bingooo-chain-session');chainRoom=null;chainPlayer=null;chainPlayers=[];chainToken=null;chainHostToken=null;showHome();}catch(e){chainSay(e.message||'Could not exit room.');}finally{chainBusy=false;}}
async function restoreChainSession(saved){chainToken=saved.playerToken;chainHostToken=saved.hostToken||null;showChainPage(false);chainSay('Reconnecting to room…');try{renderChain(await chainRpc('chain_snapshot',{p_code:saved.code,p_player_token:chainToken}));saveChainSession();startChainSync();}catch(e){if(chainRoomWasClosed(e)){handleChainRoomClosed();return;}chainSay('Could not reconnect: '+(e.message||'room unavailable'));}}
// [CHAIN EVENTS] Game entry, room controls, and invite sharing.
$('openChain').onclick=()=>{window.BingoooXox?.stopPolling();showChainPage(true);$('chainName').value=localStorage.getItem('bingooo-display-name')||'';const saved=JSON.parse(localStorage.getItem('bingooo-chain-session')||'null');if(saved?.code&&saved?.playerToken)restoreChainSession(saved);};
$('chainCreate').onclick=createChainRoom;$('chainJoin').onclick=joinChainRoom;$('chainStart').onclick=startChainGame;$('chainNewGame').onclick=newChainGame;$('chainExit').onclick=()=>{if(confirm(chainPlayer?.is_host?'Exit and close this room for everyone?':'Exit this room?'))exitChainRoom();};
$('chainCopyCode').onclick=async()=>{if(!chainRoom)return;try{await navigator.clipboard.writeText(chainRoom.code);chainSay('Room code copied: '+chainRoom.code);}catch{chainSay('Room code: '+chainRoom.code);}};
$('chainCopyUrl').onclick=async()=>{if(!chainRoom)return;const url=new URL(location.href);url.search='';url.searchParams.set('chain',chainRoom.code);try{await navigator.clipboard.writeText(url.toString());chainSay('Invite link copied.');}catch{chainSay(url.toString());}};
window.BingoooChain={
 stopSync:stopChainSync,
 restoreSession:restoreChainSession,
 openInviteSetup(code){
  showChainPage(true);
  $('chainCode').value=code;
  $('chainName').value=localStorage.getItem('bingooo-display-name')||'';
  chainSay('Enter your name and join room '+code+'.');
 }
};
