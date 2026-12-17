// Smoke test do UMBRA RPG: carrega os módulos com stubs de DOM e joga a campanha.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const DIR = path.join(__dirname, '..', 'js');
const ORDER = ['00-base.js','01-audio.js','02-state.js','03-items.js','04-dungeon.js',
 '05-loot.js','06-fx.js','07-update.js','08-draw.js','09-ui.js',
 '10-input.js','11-loop.js','story.js','overworld.js','quests.js','savegame.js','boot.js'];

function makeCtx() {
  const self = new Proxy(function(){}, {
    get(t, p) { if (p === Symbol.toPrimitive) return () => 0; return (...a) => self; },
    set() { return true; },
    apply() { return self; }
  });
  return self;
}
function makeEl(id) {
  const el = {
    id, textContent:'', value:'33', checked:true, width:300, height:150,
    offsetWidth:100, children:[],
    style:{}, dataset:{},
    classList:{ add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    addEventListener(){}, blur(){},
    querySelector(){ return makeEl(id+'>q'); },
    getContext(){ return makeCtx(); },
  };
  el.appendChild = c => { el.children.push(c); return c; };
  let _html='';
  Object.defineProperty(el, 'innerHTML', {
    get(){ return _html; },
    set(v){ _html=v; el.children=[]; }
  });
  return el;
}
const store = {};
const els = {};
const sandbox = {
  console, Math, JSON, Object, Array, Number, String, Boolean, Error, TypeError,
  isNaN, parseInt, parseFloat,
  innerWidth:1280, innerHeight:720, devicePixelRatio:1,
  location:{ search:'' },
  navigator:{},
  window:{},
  CanvasRenderingContext2D:{ prototype:{} },
  localStorage:{
    getItem:k=> (k in store? store[k] : null),
    setItem:(k,v)=>{ store[k]=String(v); },
    removeItem:k=>{ delete store[k]; },
  },
  document:{
    hidden:false,
    body:makeEl('body'),
    documentElement:makeEl('html'),
    getElementById:id=> id==='bestLine' ? null : (els[id] || (els[id]=makeEl(id))),
    querySelector:sel=>makeEl('q:'+sel),
    createElement:tag=>makeEl(tag),
    addEventListener(){},
  },
  addEventListener(){},
  requestAnimationFrame(){},
  setInterval(){ return 0; },
  setTimeout:(fn,ms)=>0,
  clearTimeout(){},
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ORDER) {
  const code = fs.readFileSync(path.join(DIR, f), 'utf8');
  vm.runInContext(code, sandbox, { filename:f });
}
vm.runInContext(`globalThis.G = { $, TS,
  startGame, update, doInteract, advanceDialog, genLevel, genShop, genOverworld,
  startDescend, returnToVillage,
  damageEnemy, doSave, hasSave, loadSave, respawn, mkEnemy, isFrost,
  get traps(){return traps}, get doors(){return doors}, get plates(){return plates},
  get enemies(){return enemies},
  get biome(){return biome}, get state(){return state}, set state(v){state=v},
  get questId(){return questId}, set questId(v){questId=v}, get flags(){return flags}, set flags(v){flags=v},
  get player(){return player}, get chests(){return chests},
  get stairs(){return stairs}, get bossRef(){return bossRef},
  get floorNum(){return floorNum}, set floorNum(v){floorNum=v},
  get goldRun(){return goldRun}, set goldRun(v){goldRun=v},
  get stats(){return stats}, get npcs(){return npcs}, get equipped(){return equipped},
  get dashDX(){return dashDX}, set dashDX(v){dashDX=v},
  get dashDY(){return dashDY}, set dashDY(v){dashDY=v},
  get dashT(){return dashT}, set dashT(v){dashT=v},
  get nearChest(){return nearChest}, get nearStairs(){return nearStairs},
  get nearShop(){return nearShop}, get bossDown(){return bossDown},
  get levelQueue(){return levelQueue},
};`, sandbox);
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let pass=0, fail=0;
function ok(cond, name){ if(cond){pass++;console.log('PASS '+name);} else {fail++;console.log('FAIL '+name);} }
// timers reais para os setTimeout do jogo (fade/descida)
sandbox.setTimeout = (fn,ms)=>{ setTimeout(()=>{ try{fn();}catch(e){ console.error('TIMER ERR:',e); } }, ms||0); return 0; };
const R = (fn,ms)=>new Promise(res=>{const id=setTimeout(()=>{fn();res();},ms);});
(async()=>{
  const S = sandbox.G;
  // 1. novo jogo -> overworld + intro
  S.startGame();
  ok(S.biome==='overworld','start em Valverde');
  ok(S.state==='intro','intro aberta');
  S.$('btnIntroNext').onclick({currentTarget:{blur(){}}});
  S.$('btnIntroNext').onclick({currentTarget:{blur(){}}});
  S.$('btnIntroNext').onclick({currentTarget:{blur(){}}});
  ok(S.state==='play','intro concluída -> play');
  ok(S.questId==='q_elder','quest inicial falar com ancião');
  // 2. ancião
  S.player.x = 10.5*S.TS; S.player.y = 35*S.TS-20;
  S.update(0.016);
  S.doInteract();
  ok(S.state==='dialog','diálogo do ancião abriu');
  S.advanceDialog(); S.advanceDialog(); S.advanceDialog();
  ok(S.flags.metElder && S.questId==='q_rusty','ancião -> quest espada enferrujada');
  // 3. baú enferrujada
  const rc = S.chests.find(c=>c.rusty);
  ok(!!rc,'baú enferrujada existe');
  S.player.x=rc.x; S.player.y=rc.y+30; S.update(0.016); S.doInteract();
  ok(S.flags.rusty && S.equipped.weapon && /Enferrujada/.test(S.equipped.weapon.name),'espada enferrujada equipada');
  // 4. botas no bosque
  const bc = S.chests.find(c=>c.boots);
  S.player.x=bc.x; S.player.y=bc.y+30; S.update(0.016); S.doInteract();
  ok(S.flags.boots && S.questId==='q_enter','botas do vento -> quest entrar');
  // 5. dash sobre o fosso (fileira y=18)
  S.player.x = 21.5*S.TS; S.player.y = 19.6*S.TS;
  const y0 = S.player.y;
  S.dashDX=0; S.dashDY=-1; S.dashT=0.16;
  for(let i=0;i<14;i++) S.update(0.016);
  ok(S.player.y < 18*S.TS, 'dash atravessou o fosso ('+Math.round(y0)+'->'+Math.round(S.player.y)+')');
  // 6. entrar na masmorra
  S.player.x = S.stairs.x; S.player.y = S.stairs.y+20; S.update(0.016); S.doInteract();
  await R(()=>{}, 650);
  ok(S.biome==='dungeon' && S.floorNum===1,'entrou no andar 1');
  // 7. andar 2 tem baú dourado
  S.floorNum=2; S.genLevel(); S.genShop();
  const dc = S.chests.find(c=>c.dawn);
  ok(!!dc,'baú dourado no andar 2');
  S.player.x=dc.x; S.player.y=dc.y+30; S.update(0.016); S.doInteract();
  ok(S.flags.dawnblade && /Amanhecer/.test(S.equipped.weapon.name),'amanhecer equipada');
  // 8. selo: sem amanhecer o dano é 10%
  S.flags.dawnblade=false;
  S.floorNum=3; S.genLevel(); S.genShop();
  const boss = S.bossRef;
  ok(!!boss,'chefe no andar 3');
  const hp0=boss.hp;
  S.player.x=boss.x-40; S.player.y=boss.y;
  S.damageEnemy(boss,100,0,0,false);
  const semDawn = hp0-boss.hp;
  S.flags.dawnblade=true;
  S.damageEnemy(boss,100,0,0,false);
  const comDawn = (hp0-semDawn)-boss.hp;
  ok(semDawn<=12 && comDawn>=90,'selo rejeita sem amanhecer ('+semDawn+') e fere com ela ('+comDawn+')');
  // 9. matar chefe -> portal de volta
  boss.hp=1; S.damageEnemy(boss,50,0,0,false);
  ok(S.flags.sealed && S.questId==='q_lyra','guardião morto -> quest Lyra');
  // resolve level-ups do XP do chefe (clica nas bênçãos como o jogador)
  S.update(0.016);
  let guard=0;
  while(S.state==='levelup' && guard++<10){
    const cards=S.$('luCards').children;
    if(cards.length) cards[0].onclick();
    else break;
  }
  // volta: abre baú vizinho primeiro se houver (como o jogador faria), depois usa o portal
  S.player.x=S.stairs.x; S.player.y=S.stairs.y+20;
  let t=0;
  while(S.biome==='dungeon' && S.state==='play' && t++<6){
    S.update(0.016); S.doInteract();
    await R(()=>{}, 650);
  }
  ok(S.biome==='overworld','voltou a Valverde');
  ok(S.npcs.some(n=>n.id==='lyra'),'Lyra está na vila');
  // 10. final
  const ly = S.npcs.find(n=>n.id==='lyra');
  S.player.x=ly.x; S.player.y=ly.y+30; S.update(0.016); S.doInteract();
  S.advanceDialog(); S.advanceDialog();
  ok(S.questId==='q_free','final: Valverde a salvo');
  // 11. save/load
  S.goldRun=777; S.doSave(true);
  ok(S.hasSave(),'save existe');
  S.goldRun=0; S.loadSave();
  ok(S.goldRun===777 && S.questId==='q_free','load restaurou ouro e quest');
  // 12. respawn
  S.respawn();
  ok(S.state==='play' && S.player.hp===S.stats.maxhp,'respawn no santuário');
  // 13. vespa voa sobre o fosso
  S.player.x=21.5*S.TS; S.player.y=16*S.TS;
  const w0=S.mkEnemy('wasp',21.5*S.TS,20.5*S.TS); w0.waked=true; S.enemies.push(w0);
  const dw0=Math.hypot(w0.x-S.player.x,w0.y-S.player.y);
  for(let i=0;i<60;i++) S.update(0.016);
  const dw1=Math.hypot(w0.x-S.player.x,w0.y-S.player.y);
  ok(dw1<dw0,'vespa atravessou o fosso voando');
  // 14. espinhos machucam
  S.enemies.length=0;
  S.player.inv=0;
  S.traps.push({kind:'spike',x:S.player.x,y:S.player.y,t:2.5});
  const hpSpike=S.player.hp;
  for(let i=0;i<40;i++) S.update(0.016);
  ok(S.player.hp<hpSpike,'espinhos dão dano');
  S.traps.length=0;
  // 15. placa abre a porta
  S.player.inv=9;
  const door={tx:20,ty:20,open:false};
  S.doors.push(door);
  S.plates.push({x:S.player.x,y:S.player.y,door,on:false});
  S.update(0.016);
  ok(door.open===true,'placa abriu a porta');
  S.doors.length=0; S.plates.length=0;
  // 16. xamã cura aliado
  const ally=S.mkEnemy('slime',S.player.x+100,S.player.y); ally.waked=true; ally.hp=1; S.enemies.push(ally);
  const sh=S.mkEnemy('shaman',S.player.x+200,S.player.y); sh.waked=true; sh.healT=0.01; S.enemies.push(sh);
  for(let i=0;i<30;i++) S.update(0.016);
  ok(ally.hp>1,'xamã curou o aliado');
  S.enemies.length=0;
  // 17. carniçal explode no jogador
  S.player.hp=S.stats.maxhp; S.player.inv=0;
  const gh=S.mkEnemy('ghoul',S.player.x+30,S.player.y); gh.waked=true; S.enemies.push(gh);
  for(let i=0;i<120&&!gh.dead;i++) S.update(0.016);
  ok(gh.dead && S.player.hp<S.stats.maxhp,'carniçal explodiu e feriu');
  S.enemies.length=0; S.player.hp=S.stats.maxhp;
  // 18. bioma glacial no andar 4
  S.floorNum=4; S.genLevel(); S.genShop();
  ok(S.isFrost()===true,'andar 4 é glacial');
  // 19. capítulo 2: brasa no guardião 6+
  S.flags.ch2=true; S.floorNum=6; S.genLevel(); S.genShop();
  const b6=S.bossRef; b6.hp=1; S.damageEnemy(b6,50,0,0,false);
  ok(S.flags.embers===1,'guardião 6 dropou brasa');
  // 20. reforja V2 com Maren
  S.genOverworld();
  S.questId='q_embers'; S.flags.embers=3;
  S.update(0.016);
  let g2=0;
  while(S.state==='levelup' && g2++<10){
    const cards=S.$('luCards').children;
    if(cards.length) cards[0].onclick();
    else break;
  }
  S.player.x=10.5*S.TS; S.player.y=35*S.TS-20; S.update(0.016); S.doInteract();
  S.advanceDialog();
  ok(S.flags.dawnV2===true && /V2/.test(S.equipped.weapon.name),'Amanhecer V2 reforjada');
  console.log('\\nRESULTADO: '+pass+' pass, '+fail+' fail');
  process.exit(fail?1:0);
})().catch(e=>{ console.error('ERRO NO TESTE:',e); process.exit(2); });
