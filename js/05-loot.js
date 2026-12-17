/* =================== LOOT / XP =================== */

function dropCoins(x,y,n,val){
  for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rnd(40,140);
    coins.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,v:val+(Math.random()*3|0)});}
}
function killEnemy(e){
  if(e.dead)return;e.dead=true;kills++;
  burst(e.x,e.y,e.col,e.boss?50:e.type==='golem'?16:9,e.boss?4:2);
  // combo: matar em sequência sem tomar dano dá mais XP
  combo++;comboT=3.6;if(combo>comboBest)comboBest=combo;
  const cmul=1+Math.min(combo,20)*.06;
  gainXP(Math.round(e.xp*cmul));sfx.die();
  if(e.boss){
    bossRef=null;if(optShake)shake+=14;sfx.coin();
    dropCoins(e.x,e.y,12,4);
    drops.push({kind:'item',it:genItem(floorNum,3),x:e.x+20,y:e.y,seed:Math.random()*7});
    if(Math.random()<.6)drops.push({kind:'potion',x:e.x-20,y:e.y,seed:Math.random()*7});
    bigText(lang==='en'?'GUARDIAN DEFEATED!':'GUARDIÃO DERROTADO!');
    if(floorNum===3&&!flags.sealed){
      bossDown=true;flags.sealed=true;setQuest('q_lyra');
      bigText(lang==='en'?'THE SEAL BREAKS — LYRA WAITS IN VALVERDE':'O SELO SE ROMPE — LYRA ESPERA EM VALVERDE');
      autosave();
    }
    // Capítulo 2: Guardiões 6+ dropam Brasas da Aurora (3 = Amanhecer V2)
    if(flags.ch2&&floorNum>=6&&floorNum%3===0&&flags.embers<3){
      flags.embers++;
      sfx.level();burst(e.x,e.y,'#ffd97a',20,3);
      bigText((lang==='en'?'DAWN EMBER ':'BRASA DA AURORA ')+flags.embers+'/3');
      if(flags.embers>=3)showBanner(lang==='en'?'TAKE THEM TO MAREN':'LEVE-AS A MAREN');
      renderQuest();autosave();
    }
  }else{
    dropCoins(e.x,e.y,e.type==='golem'?3:1+(Math.random()*2|0),2);
    if(Math.random()<.06)drops.push({kind:'potion',x:e.x,y:e.y,seed:Math.random()*7});
    else if(Math.random()<.055+pLuk*.015)drops.push({kind:'item',it:genItem(floorNum),x:e.x,y:e.y,seed:Math.random()*7});
  }
}
function damageEnemy(e,dmg,kx,ky,crit){
  if(e.dead)return;
  if(e.boss&&!hasDawnblade()){    // Selo Umbral: sem a Amanhecer, o Guardião quase não sofre dano
    dmg=Math.max(1,Math.round(dmg*.1));
    if(!damageEnemy._w||vt-damageEnemy._w>4){damageEnemy._w=vt;
      texts.push({x:e.x,y:e.y-e.r-20,txt:lang==='en'?'THE SEAL REJECTS YOUR BLADE!':'O SELO REJEITA SUA LÂMINA!',life:1.4,max:1.4,size:13,col:'#c77dff',vy:-30});}
  }
  if(e.hp/e.maxhp<.3&&executeMul>1)dmg=Math.round(dmg*executeMul);
  e.hp-=dmg;e.flash=optFlash?.1:0;e.waked=true;e.kx+=kx;e.ky+=ky;
  if(burnDps>0&&!e.boss){e.burn=(e.burn||0)+3;}
  if(crit&&lifesteal>0)player.hp=Math.min(stats.maxhp,player.hp+lifesteal);
  if(optDmg)texts.push({x:e.x+rnd(-6,6),y:e.y-e.r-6,txt:dmg+(crit?'!':''),life:.6,max:.6,
    size:crit?16:12,col:crit?'#ffa02e':'#e8e4d8',vy:-55});
  if(crit)sfx.crit();else sfx.hit();
  if(e.hp<=0)killEnemy(e);
}
function explode(x,y,r,dmg){
  burst(x,y,'#ff7a2e',26,4);burst(x,y,'#5a5348',14,3);
  if(optShake)shake+=10;noise(.3,.2);tone(90,.4,'sawtooth',.2,-50);
  texts.push({x,y:y-20,txt:'BOOM',life:.7,max:.7,size:16,col:'#ff7a2e',vy:-50});
  if(dist2(x,y,player.x,player.y)<(r+player.r)*(r+player.r))damagePlayer(dmg);
}
function damagePlayer(d){
  if(player.inv>0||state!=='play')return;
  if(dashT>0)return; // i-frames do dash
  combo=0;comboT=0; // errar o dano corta a sequência
  d=Math.max(1,Math.round(d*(1-stats.def/(stats.def+40))));
  player.hp-=d;player.inv=.7;player.flash=.3;if(optShake)shake+=8;
  sfx.hurt();burst(player.x,player.y,'#b8433c',10,3);
  if(player.hp<=0){player.hp=0;gameOver();}
}
function gainXP(v){
  player.xp+=v;
  while(player.xp>=player.xpNext){player.xp-=player.xpNext;player.level++;player.xpNext=nextXp(player.level);levelQueue++;}
}
function doAttack(dir){
  if(player.atkCD>0)return;
  player.atkCD=.45*stats.atkMul;
  player.lastDir=dir;
  swings.push({x:player.x,y:player.y,ang:dir,t:0,dur:.16});
  sfx.swing();
  const range=60,arc=2.1;
  for(const e of enemies){
    if(e.dead)continue;
    const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1;
    if(d<range+e.r&&Math.abs(angDiff(Math.atan2(dy,dx),dir))<arc/2){
      const crit=Math.random()<stats.crit;
      damageEnemy(e,Math.round(stats.dmg*(crit?2:1)),dx/d*220,dy/d*220,crit);
    }
  }
}
function usePotion(){
  if(state!=='play'||potions<=0||player.hp>=stats.maxhp||potCD>0)return;
  potions--;potCD=1.0;const h=Math.round((stats.maxhp*.45+10)*healMul);
  player.hp=Math.min(stats.maxhp,player.hp+h);
  sfx.potion();burst(player.x,player.y,'#63c96e',12,3);
  texts.push({x:player.x,y:player.y-24,txt:'+'+h,life:.9,max:.9,size:15,col:'#63c96e',vy:-45});
}
function doDash(){
  if(state!=='play'||dashCD>0)return;
  let dx=0,dy=0;
  if(keys['a']||keys['arrowleft'])dx--;
  if(keys['d']||keys['arrowright'])dx++;
  if(keys['w']||keys['arrowup'])dy--;
  if(keys['s']||keys['arrowdown'])dy++;
  if(joy.on&&(Math.abs(joy.dx)>6||Math.abs(joy.dy)>6)){dx=joy.dx;dy=joy.dy;}
  if(!dx&&!dy){dx=Math.cos(player.lastDir);dy=Math.sin(player.lastDir);}
  const m=Math.hypot(dx,dy)||1;dashDX=dx/m;dashDY=dy/m;
  dashT=.16;dashCD=.9;player.inv=Math.max(player.inv,.22);
  burst(player.x,player.y,'#8fd0ff',8,2);tone(300,.12,'sine',.08,300);
}
/* ---- magias com MP (anti-chefe) ---- */
const SPELLS={
  fire:{cost:15,cd:.7,name:'Bola de Fogo'},
  bolt:{cost:30,cd:1.6,name:'Raio do Abismo'}
};
function castDir(){
  if(isTouch){const e=nearestEnemy(320);if(e)return Math.atan2(e.y-player.y,e.x-player.x);}
  else if(Math.hypot(mouse.wx-player.x,mouse.wy-player.y)>8)return Math.atan2(mouse.wy-player.y,mouse.wx-player.x);
  return player.lastDir;
}
function castFire(){
  if(state!=='play'||fireCD>0||player.mp<SPELLS.fire.cost)return;
  player.mp-=SPELLS.fire.cost;fireCD=SPELLS.fire.cd;
  const a=castDir();player.lastDir=a;player.face=Math.cos(a)>=0?1:-1;castFlash=.25;
  spells.push({kind:'fire',x:player.x+Math.cos(a)*18,y:player.y+Math.sin(a)*18,
    vx:Math.cos(a)*340,vy:Math.sin(a)*340,dmg:Math.round(stats.dmg*2),life:1.1,r:8});
  tone(220,.25,'sawtooth',.12,380);noise(.12,.08);
  burst(player.x,player.y,'#ff7a2e',8,2);
}
function castBolt(){
  if(state!=='play'||boltCD>0||player.mp<SPELLS.bolt.cost)return;
  player.mp-=SPELLS.bolt.cost;boltCD=SPELLS.bolt.cd;
  const a=castDir();player.lastDir=a;player.face=Math.cos(a)>=0?1:-1;castFlash=.35;
  if(optShake)shake+=5;
  spells.push({kind:'bolt',x:player.x+Math.cos(a)*18,y:player.y+Math.sin(a)*18,
    vx:Math.cos(a)*520,vy:Math.sin(a)*520,dmg:Math.round(stats.dmg*3.5),life:.9,r:10,pierce:true});
  tone(1200,.2,'square',.1,-900);tone(180,.3,'sawtooth',.14,120);noise(.15,.1);
  burst(player.x,player.y,'#8fd0ff',14,3);
}
function weaponKind(){
  const w=equipped.weapon;
  if(!w)return'none';
  const n=w.name||'';
  if(/Machado/i.test(n))return'axe';
  if(/Adaga/i.test(n))return'dagger';
  if(/Clava/i.test(n))return'mace';
  if(/Alabarda/i.test(n))return'halberd';
  return'sword';
}

/* interações com E — padrão itch.io / comercial */
function dawnbladeItem(){
  return{slot:'weapon',rar:4,lvl:3,name:(lang==='en'?'Dawnblade':'Espada do Amanhecer'),
    dmg:26,value:400};
}
function rustyItem(){
  return{slot:'weapon',rar:0,lvl:1,name:(lang==='en'?'Rusty Sword':'Espada Enferrujada'),
    dmg:4,value:10};
}
function openChest(c){
  if(!c||c.open)return;
  c.open=true;sfx.chest();burst(c.x,c.y-10,'#ffd97a',16,3);
  const L=lang==='en';
  if(c.rusty){
    flags.rusty=true;
    const it=rustyItem();addBag(it);equipped.weapon=it;calcStats();
    texts.push({x:c.x,y:c.y-20,txt:it.name,life:1.6,max:1.6,size:15,col:RCOL[0],vy:-40});
    setQuest('q_boots');showBanner(L?'RUSTY SWORD':'ESPADA ENFERRUJADA',1100);autosave();return;
  }
  if(c.boots){
    flags.boots=true;
    texts.push({x:c.x,y:c.y-20,txt:L?'WIND BOOTS! Dash crosses pits':'BOTAS DO VENTO! Dash atravessa fossos',life:1.8,max:1.8,size:14,col:'#8fd0ff',vy:-40});
    sfx.level();setQuest('q_enter');showBanner(L?'WIND BOOTS':'BOTAS DO VENTO',1100);autosave();return;
  }
  if(c.dawn){
    flags.dawnblade=true;
    const it=dawnbladeItem();
    const oldW=equipped.weapon;equipped.weapon=it;
    if(oldW)addBag(oldW);
    calcStats();
    texts.push({x:c.x,y:c.y-20,txt:it.name,life:2,max:2,size:17,col:RCOL[4],vy:-40});
    sfx.level();setQuest('q_boss');
    showBanner(L?'THE DAWNBLADE!':'A ESPADA DO AMANHECER!',1100);
    bigText(L?'Only it wounds the Guardian':'Só ela fere o Guardião');
    autosave();return;
  }
  dropCoins(c.x,c.y-8,5,3);
  if(Math.random()<.65)drops.push({kind:'item',it:genItem(floorNum),x:c.x,y:c.y+26,seed:Math.random()*7});
  if(Math.random()<.35)drops.push({kind:'potion',x:c.x-20,y:c.y+26,seed:Math.random()*7});
}
function pickupDrop(dr){
  if(!dr)return;
  const i=drops.indexOf(dr);if(i<0)return;
  if(dr.kind==='potion'){potions++;drops.splice(i,1);sfx.potion();
    texts.push({x:dr.x,y:dr.y-14,txt:'🧪 +1',life:.9,max:.9,size:13,col:'#e77',vy:-40});}
  else if(addBag(dr.it)){drops.splice(i,1);sfx.chest();
    texts.push({x:dr.x,y:dr.y-14,txt:dr.it.name,life:1.1,max:1.1,size:13,col:RCOL[dr.it.rar],vy:-40});}
  else texts.push({x:dr.x,y:dr.y-14,txt:'mochila cheia (I)',life:.8,max:.8,size:11,col:'#e77',vy:-30});
}
function doInteract(){
  if(state!=='play')return;
  if(biome==='overworld'){
    const n=nearNPC();
    if(n){if(n.id==='elder')elderDialog();else if(n.id==='lyra')lyraDialog();else if(n.id==='bard')bardDialog();return;}
    const s=nearShrine();
    if(s){useShrine();return;}
  }
  if(nearShop){openShop();return;}
  if(nearChest){openChest(nearChest);return;}
  let nearDrop=null;
  for(const dr of drops){if(Math.hypot(player.x-dr.x,player.y-dr.y)<40){nearDrop=dr;break;}}
  if(nearDrop){pickupDrop(nearDrop);return;}
  if(nearStairs){startDescend();return;}
}
function updateHint(){
  const h=$('hint');if(!h)return;
  const touch=document.body.classList.contains('touch');
  const L=lang==='en';
  let t='';
  if(biome==='overworld'){
    t=questText();
    if(!flags.boots&&nearStairs)t=L?'The pits! You need the WIND BOOTS (eastern grove) to dash over them.':'Os fossos! Você precisa das BOTAS DO VENTO (bosque a leste) para dar dash sobre eles.';
  }
  else if(DEMO&&floorNum>=3&&nearStairs)t=T('demo');
  else if(runTime<8)t=touch?(L?'Drag to move · ⚔️ to attack':'Arraste para mover · ⚔️ para atacar'):(L?'WASD to move · click to attack':'WASD para mover · clique para atacar');
  else if(!flags.dawnblade&&biome==='dungeon')t=L?'Find the golden chest: THE DAWNBLADE':'Ache o baú dourado: A AMANHECER';
  if(t){h.textContent=t;h.classList.remove('hidden');}
  else h.classList.add('hidden');
}

