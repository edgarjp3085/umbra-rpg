/* =================== UI / FLUXO =================== */

const ovMenu=$('ovMenu'),ovLevel=$('ovLevel'),ovInv=$('ovInv'),ovShop=$('ovShop'),ovPause=$('ovPause'),ovDead=$('ovDead');
const ovIntro=$('ovIntro');
const show=el=>el.classList.remove('hidden'),hide=el=>el.classList.add('hidden');
const hideAll=()=>[ovMenu,ovLevel,ovInv,ovShop,ovPause,ovDead,ovIntro].forEach(hide);

function loadBest(){try{return JSON.parse(localStorage.getItem('umbraBest'));}catch(e){return null;}}
function saveBest(b){try{localStorage.setItem('umbraBest',JSON.stringify(b));}catch(e){}}
function fmtTime(t){const m=t/60|0,s=t%60|0;return(m<10?'0':'')+m+':'+(s<10?'0':'')+s;}
function updateBestLine(){
  const el=$('bestLine');if(!el)return;
  const b=loadBest();
  if(!b){el.textContent=lang==='en'?'No expedition recorded yet.':'Nenhuma expedição registrada.';return;}
  el.textContent=lang==='en'
    ?('BEST EXPEDITION — FLOOR '+b.floor+' · LV '+b.level+' · '+b.kills+' KILLS')
    :('MELHOR EXPEDIÇÃO — ANDAR '+b.floor+' · NV '+b.level+' · '+b.kills+' ABATES');
}
function showBanner(t,delay){
  const show=()=>{
    const b=$('banner');b.querySelector('span').textContent=t;
    b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
    setTimeout(()=>b.classList.remove('show'),1800);
  };
  if(delay>0)setTimeout(show,delay);else show();
}
function startGame(){
  initAudio();
  player=newPlayer();
  bag=[];equipped={weapon:null,armor:null,trinket:null};
  pStr=pVit=pAgi=pLuk=0;floorNum=0;kills=0;goldRun=0;potions=1;runTime=0;levelQueue=0;
  parts=[];texts=[];projs=[];coins=[];drops=[];selIdx=-1;
  potCD=0;dashCD=0;dashT=0;nearStairs=false;nearChest=null;hintStep=0;
  fireCD=0;boltCD=0;castFlash=0;spells=[];
  lifesteal=0;executeMul=1;burnDps=0;healMul=1;
  questId='q_elder';flags={rusty:false,boots:false,dawnblade:false,metElder:false,entered:false,sealed:false,lyra:false,ch2:false,embers:0,dawnV2:false};
  bossDown=false;
  lastFovTX=-999;lastFovTY=-999;
  calcStats();player.hp=stats.maxhp;player.mp=stats.maxmp;
  genOverworld();
  hideAll();show($('hud'));renderQuest();
  applyLang();
  openIntro();
}
function enterDungeon(){
  state='descend';sfx.stairs();$('fade').classList.add('on');
  setTimeout(()=>{
    floorNum=1;flags.entered=true;
    player.hp=Math.min(stats.maxhp,player.hp+stats.maxhp*.3);
    genLevel();genShop();
    $('fade').classList.remove('on');
    if(questId==='q_enter')setQuest('q_dawn');
    showBanner(lang==='en'?'FLOOR 1 — FIND THE DAWNBLADE ON FLOOR 2':'ANDAR 1 — ACHE A AMANHECER NO ANDAR 2');
    state='play';autosave();
  },560);
}
function startDescend(){
  if(state!=='play')return;
  if(biome==='overworld'){enterDungeon();return;}
  if(floorNum===3&&bossDown){
    if(!flags.sealed){flags.sealed=true;setQuest('q_lyra');}
    returnToVillage();return;
  }
  if(DEMO&&floorNum>=3){bigText(T('demo'));sfx.buy();return;}
  state='descend';sfx.stairs();$('fade').classList.add('on');
  setTimeout(()=>{
    floorNum++;
    player.hp=Math.min(stats.maxhp,player.hp+stats.maxhp*.3);
    genLevel();genShop();
    $('fade').classList.remove('on');
    const L2=lang==='en';
    showBanner((L2?'FLOOR ':'ANDAR ')+floorNum+(floorNum===4?(L2?' · ECHO OF WINTER':' · ECO DO INVERNO'):floorNum%3===0?(L2?' · THE GUARDIAN AWAITS':' · O GUARDIÃO AGUARDA'):''));
    state='play';autosave();
  },560);
}
function gameOver(){
  state='dead';sfx.over();
  burst(player.x,player.y,'#b8433c',40,4);if(optShake)shake+=14;
  const b=loadBest()||{floor:0,level:0,kills:0,gold:0};
  const recF=floorNum>b.floor,recL=player.level>b.level,recK=kills>b.kills,recG=goldRun>b.gold;
  saveBest({floor:Math.max(b.floor,floorNum),level:Math.max(b.level,player.level),
    kills:Math.max(b.kills,kills),gold:Math.max(b.gold,goldRun)});
  $('dFloor').textContent=floorNum;$('dLevel').textContent=player.level;
  $('dKills').textContent=kills;$('dGold').textContent=goldRun;
  $('dBest').textContent=recF?(lang==='en'?'NEW DEPTH RECORD!':'NOVO RECORDE DE PROFUNDIDADE!'):
    (recL||recK||recG?(lang==='en'?'New record!':'Novo recorde!'):(lang==='en'?'Record: FLOOR ':'Recorde: ANDAR ')+Math.max(b.floor,floorNum));
  document.querySelector('#ovDead h2').textContent=lang==='en'?'YOU FELL':'VOCÊ CAIU';
  $('btnRetry').textContent=lang==='en'?'✨ REVIVE AT SANCTUARY':'✨ REVIVER NO SANTUÁRIO';
  document.querySelector('#ovDead .tag').textContent=goldRun>0
    ?(lang==='en'?'THE DARKNESS CLAIMED YOU ( -20% GOLD )':'A ESCURIDÃO O RECLAMOU ( -20% OURO )')
    :(lang==='en'?'THE DARKNESS CLAIMED YOU':'A ESCURIDÃO O RECLAMOU');
  show(ovDead);
}
function toMenu(){
  state='menu';hideAll();hide($('hud'));hide($('prompt'));hide($('questTracker'));
  $('btnShopT').classList.add('hidden');
  const bc=$('btnContinue');
  if(bc)bc.classList.toggle('hidden',!hasSave());
  updateBestLine();show(ovMenu);
}
function togglePause(){
  if(state==='play'){state='pause';show(ovPause);}
  else if(state==='pause'){state='play';hide(ovPause);}
}
function toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:volLevel;saveOpts();syncSettingsUI();}
function toggleFS(){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}catch(e){}}

/* ---- bênçãos de nível (8 com sinergia — padrão roguelike comercial) ---- */
const BLESS=[
 {i:'⚔️',n:'Força',en:'Strength',d:'+2 de dano de ataque',enD:'+2 attack damage',f:()=>pStr+=2},
 {i:'❤️',n:'Vitalidade',en:'Vitality',d:'+20 de vida máxima',enD:'+20 max HP',f:()=>pVit++},
 {i:'💨',n:'Agilidade',en:'Agility',d:'+6% velocidade e de ataque',enD:'+6% move & attack speed',f:()=>pAgi++},
 {i:'🍀',n:'Sorte',en:'Luck',d:'+6% crítico e melhor loot',enD:'+6% crit & better loot',f:()=>pLuk++},
 {i:'🩸',n:'Sede de Sangue',en:'Bloodthirst',d:'Crítico cura 3 de vida',enD:'Crits heal 3 HP',f:()=>{pStr++;lifesteal+=3;}},
 {i:'🗡️',n:'Execução',en:'Execution',d:'+50% dano contra HP baixo',enD:'+50% dmg vs low HP',f:()=>{pAgi++;executeMul=1.5;}},
 {i:'🔥',n:'Brasa',en:'Ember',d:'Ataque queima: +2/s por 3s',enD:'Burn: +2/s for 3s',f:()=>{pStr++;burnDps+=2;}},
 {i:'🧪',n:'Alquimia',en:'Alchemy',d:'+1 poção e +10% cura',enD:'+1 potion & +10% heal',f:()=>{potions++;healMul+=.1;}}
];
let lifesteal=0,executeMul=1,burnDps=0,healMul=1;
function openLevelUp(){
  state='levelup';sfx.level();
  document.querySelector('#ovLevel h2').textContent=T('level');
  document.querySelector('#ovLevel .sub').textContent=T('bless');
  const pool=[...BLESS];
  for(let i=pool.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]];}
  const el=$('luCards');el.innerHTML='';
  pool.slice(0,3).forEach(b=>{
    const nm=lang==='en'?b.en:b.n, ds=lang==='en'?b.enD:b.d;
    const d=document.createElement('div');d.className='lucard';
    d.innerHTML='<div class="ic">'+b.i+'</div><div class="nm">'+nm+'</div><div class="ds">'+ds+'</div>';
    d.onclick=()=>{
      b.f();calcStats();
      player.hp=Math.min(stats.maxhp,player.hp+stats.maxhp*.25+(b.n==='Vitalidade'?20:0));
      levelQueue--;sfx.buy();
      if(levelQueue>0)openLevelUp();
      else{hide(ovLevel);state='play';}
    };
    el.appendChild(d);
  });
  show(ovLevel);
}
/* ---- inventário ---- */
function renderInv(){
  const eq=$('eqRow');eq.innerHTML='';
  ['weapon','armor','trinket'].forEach(slot=>{
    const it=equipped[slot];
    const d=document.createElement('div');d.className='eq';
    d.innerHTML=it
      ?'<span style="font-size:20px">'+RICON[slot]+'</span><span><span class="nm" style="color:'+RCOL[it.rar]+'">'+it.name+'</span><br><span class="st">'+itemStat(it)+' · clique para guardar</span></span>'
      :'<span style="font-size:20px;opacity:.4">'+RICON[slot]+'</span><span class="st">— '+({weapon:'arma',armor:'armadura',trinket:'amuleto'})[slot]+' vazia —</span>';
    if(it)d.onclick=()=>{
      if(bag.length>=12)return;
      bag.push(it);equipped[slot]=null;calcStats();renderInv();
    };
    eq.appendChild(d);
  });
  const bg=$('bag');bg.innerHTML='';
  for(let i=0;i<12;i++){
    const s=document.createElement('div');s.className='bslot'+(i===selIdx?' sel':'');
    const it=bag[i];
    if(it){s.style.borderColor=RCOL[it.rar];s.textContent=RICON[it.slot];
      s.onclick=()=>{selIdx=(selIdx===i?-1:i);renderInv();};}
    bg.appendChild(s);
  }
  const det=$('det');
  if(selIdx>=0&&bag[selIdx]){
    const it=bag[selIdx],sell=Math.max(3,Math.round(it.value/2));
    det.innerHTML='<span class="nm" style="color:'+RCOL[it.rar]+'">'+it.name+'</span>'+
      '<span class="rr" style="color:'+RCOL[it.rar]+'">'+RNAME[it.rar]+'</span>'+
      '<div class="st">'+itemStat(it)+' · venda: ◉ '+sell+'</div>'+
      '<button class="btn" id="dEq" style="padding:8px 18px;font-size:13px">EQUIPAR</button> '+
      '<button class="btn sec" id="dSell" style="padding:8px 18px;font-size:13px">VENDER</button>';
    $('dEq').onclick=()=>{
      const old=equipped[it.slot];equipped[it.slot]=it;bag.splice(selIdx,1);
      if(old)bag.push(old);
      selIdx=-1;calcStats();sfx.chest();renderInv();
    };
    $('dSell').onclick=()=>{
      goldRun+=sell;bag.splice(selIdx,1);selIdx=-1;sfx.coin();renderInv();
    };
  }else det.innerHTML='<span style="color:#6b6459;font-size:13px">Selecione um item para equipar ou vender.</span>';
}
function openInv(){if(state!=='play')return;state='inv';selIdx=-1;renderInv();show(ovInv);hide($('prompt'));$('btnShopT').classList.add('hidden');}
function closeInv(){if(state!=='inv')return;hide(ovInv);state='play';}
/* ---- loja ---- */
function renderShop(){
  $('shopGold').textContent=goldRun;
  const l=$('shopList');l.innerHTML='';
  shopOffers.forEach((o,i)=>{
    const d=document.createElement('div');d.className='shopRow';
    d.innerHTML='<span class="ic">'+o.ic+'</span><span class="info"><span class="nm" style="'+(o.item?'color:'+RCOL[o.item.rar]:'')+'">'+o.name+'</span><br><span class="st">'+o.stat+'</span></span>'+
      '<button class="btn buy'+(goldRun<o.price?' sec':'')+'">◉ '+o.price+'</button>';
    d.querySelector('button').onclick=()=>{
      if(goldRun<o.price){$('shopMsg').textContent='Ouro insuficiente...';return;}
      if(o.kind==='potion'){potions++;goldRun-=o.price;shopOffers.splice(i,1);sfx.buy();renderShop();return;}
      if(!addBag(o.item)){$('shopMsg').textContent='Mochila cheia!';return;}
      goldRun-=o.price;shopOffers.splice(i,1);sfx.buy();
      $('shopMsg').textContent='';renderShop();
    };
    l.appendChild(d);
  });
}
function openShop(){if(state!=='play'||!nearShop)return;state='shop';$('shopMsg').textContent='';renderShop();show(ovShop);hide($('prompt'));$('btnShopT').classList.add('hidden');}
function closeShop(){if(state!=='shop')return;hide(ovShop);state='play';}

