/* ================= SAVE — santuários + continuar =================
   Zelda-like: a morte devolve ao último santuário (perde 20% do ouro),
   não apaga a aventura. Saves em localStorage 'umbraSaveV1'.
*/
const SAVE_KEY='umbraSaveV1';
function saveData(){
  return{v:1,biome,floorNum,kills,goldRun,potions,runTime,questId,flags,
    px:Math.round(player.x),py:Math.round(player.y),
    pl:{level:player.level,xp:player.xp,xpNext:player.xpNext,hp:Math.round(player.hp)},
    str:{s:pStr,v:pVit,a:pAgi,l:pLuk},
    bag,equipped,
    extra:{lifesteal,executeMul,burnDps,healMul}};
}
function hasSave(){try{return!!localStorage.getItem(SAVE_KEY);}catch(e){return false;}}
function doSave(silent){
  if(!player)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData()));}catch(e){}
  if(!silent){sfx.buy();bigText(lang==='en'?'PROGRESS SAVED':'PROGRESSO SALVO');}
}
function autosave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData()));}catch(e){}}
function loadSave(){
  let d;try{d=JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){return false;}
  if(!d||d.v!==1)return false;
  biome=d.biome||'overworld';
  floorNum=d.floorNum||0;kills=d.kills||0;goldRun=d.goldRun||0;potions=d.potions||1;
  runTime=d.runTime||0;questId=d.questId||'q_elder';flags=Object.assign(flags,d.flags||{});
  pStr=d.str.s;pVit=d.str.v;pAgi=d.str.a;pLuk=d.str.l;
  bag=d.bag||[];equipped=d.equipped||{weapon:null,armor:null,trinket:null};
  lifesteal=d.extra.lifesteal;executeMul=d.extra.executeMul;burnDps=d.extra.burnDps;healMul=d.extra.healMul;
  player=newPlayer();
  player.level=d.pl.level;player.xp=d.pl.xp;player.xpNext=d.pl.xpNext;
  calcStats();player.hp=stats.maxhp;player.mp=stats.maxmp;
  parts=[];texts=[];projs=[];coins=[];drops=[];spells=[];selIdx=-1;
  potCD=0;dashCD=0;dashT=0;fireCD=0;boltCD=0;
  lastFovTX=-999;lastFovTY=-999;
  if(biome==='overworld'){genOverworld();player.x=d.px;player.y=d.py;}
  else{genLevel();genShop();}
  renderQuest();
  return true;
}
function useShrine(){
  player.hp=stats.maxhp;player.mp=stats.maxmp;
  potions=Math.min(9,potions+1);
  doSave();
  showBanner(lang==='en'?'SANCTUARY':'SANTUÁRIO');
}
/* morte heroica: volta ao santuário em vez de apagar tudo */
function respawn(){
  const lost=Math.floor(goldRun*.2);goldRun-=lost;
  hide(ovDead);hideAll();show($('hud'));
  if(biome==='overworld'){genOverworld();}
  else{genLevel();genShop();}
  player.hp=stats.maxhp;player.mp=stats.maxmp;
  state='play';
  bigText(lost>0
    ?(lang==='en'?'The sanctuary light revives you (-':'A luz do santuário o revive (-')+lost+' ◉)'
    :(lang==='en'?'The sanctuary light revives you':'A luz do santuário o revive'));
}
