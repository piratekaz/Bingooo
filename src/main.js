import { $ } from './config.js';
import './games/xox.js';
import './games/chain-reaction.js';
import './games/bingo.js';

const setCurrentPage=(page)=>localStorage.setItem('bingooo-current-page',page);
const showHome=()=>{
 window.BingoooChain?.stopSync();
 window.BingoooXox?.stopPolling();
 setCurrentPage('home');
 $('homePage').classList.remove('hidden');
 $('xoxPage').classList.add('hidden');
 $('chainPage').classList.add('hidden');
 $('setup').classList.add('hidden');
 $('game').classList.add('hidden');
 $('siteHero').classList.remove('hidden');
 $('seoIntro').classList.remove('hidden');
};
window.BingoooNavigation={showHome};
$('bingoHome').onclick=showHome;
$('chainHome').onclick=showHome;
$('chainBackLobby').onclick=showHome;
$('xoxHome').onclick=showHome;
$('openBingo').onclick=()=>{
 window.BingoooChain?.stopSync();
 window.BingoooXox?.stopPolling();
 setCurrentPage('bingo-setup');
 $('homePage').classList.add('hidden');
 $('siteHero').classList.add('hidden');
 $('seoIntro').classList.add('hidden');
 $('setup').classList.remove('hidden');
 $('name').focus();
};
