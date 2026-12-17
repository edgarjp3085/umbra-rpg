/* =================== UPDATE =================== */

function update(dt){
  runTime+=dt;vt+=dt;vtVisual+=dt;
  const P=player;
  P.hp=Math.min(stats.maxhp,P.hp+stats.regen*dt);
  P.mp=Math.min(stats.maxmp,(P.mp==null?stats.maxmp:P.mp)+stats.mregen*dt);
  P.inv=Math.max(0,P.inv-dt);P.flash=Math.max(0,P.flash-dt);P.atkCD-=dt;
  if(!optFlash)P.flash=0;
  potCD=Math.max(0,potCD-dt);dashCD=Math.max(0,dashCD-dt);
  fireCD=Math.max(0,fireCD-dt);boltCD=Math.max(0,boltCD-dt);castFlash=Math.max(0,castFlash-dt);
  if(comboT>0){comboT-=dt;if(comboT<=0){combo=0;comboT=0;}}
  const ptx=Math.floor(P.x/TS),pty=Math.floor(P.y/TS);
  if(ptx!==lastFovTX||pty!==lastFovTY){updateFOV();lastFovTX=ptx;lastFovTY=pty;}

  // mover com aceleração (responsivo + deslizamento suave)
  let mx=0,my=0;
  if(keys['a']||keys['arrowleft'])mx--;
  if(keys['d']||keys['arrowright'])mx++;
  if(keys['w']||keys['arrowup'])my--;
  if(keys['s']||keys['arrowdown'])my++;
  if(joy.on){if(Math.abs(joy.dx)>6)mx+=joy.dx/50;if(Math.abs(joy.dy)>6)my+=joy.dy/50;}
  const mm=Math.hypot(mx,my);
  if(mm>1){mx/=mm;my/=mm;}
  const moving=mm>.15;
  if(moving){
    P.walkT+=dt*10;P.lastDir=Math.atan2(my,mx);
    // facing 4 direções pelo direcional (eixo dominante)
    if(Math.abs(mx)>Math.abs(my))P.dir=mx>0?'right':'left';
    else P.dir=my>0?'down':'up';
  }
  if(!isTouch&&!attackHold&&!moving){if(mouse.wx>P.x+4)P.face=1;else if(mouse.wx<P.x-4)P.face=-1;}
  else if(moving){if(P.dir==='right')P.face=1;else if(P.dir==='left')P.face=-1;}
  const ACC=isFrost()?4.5:12; // gelo escorrega: mantém o embalo
  P.vx+=(mx*stats.spd-P.vx)*Math.min(1,dt*ACC);
  P.vy+=(my*stats.spd-P.vy)*Math.min(1,dt*ACC);
  // Botas do Vento: dash atravessa fossos (pulo-duplo do jogo)
  const onPit=isPit(Math.floor(P.x/TS),Math.floor(P.y/TS));
  const pitOK=canCrossPit()&&(dashT>0||onPit);
  if(dashT>0){dashT-=dt;tryMove(P,dashDX*520*dt,dashDY*520*dt,pitOK);
    if(Math.random()<.6)parts.push({x:P.x,y:P.y,vx:rnd(-30,30),vy:rnd(-30,30),life:.25,max:.25,col:'#8fd0ff',s:3});}
  else{tryMove(P,P.vx*dt,P.vy*dt,pitOK);
    // poeira de passos
    const spd=Math.hypot(P.vx,P.vy);
    if(spd>120){P.stepT-=dt;if(P.stepT<=0){P.stepT=.22;
      parts.push({x:P.x+rnd(-6,6),y:P.y+10,vx:rnd(-20,20),vy:rnd(-40,-10),life:.35,max:.35,col:'#5a5348',s:2});}}}

  // ataque
  if(attackHold){
    if(isTouch){ // auto-aim
      let best=null,bd=1e9;
      for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<170&&d<bd){bd=d;best=e;}}
      doAttack(best?Math.atan2(best.y-P.y,best.x-P.x):P.lastDir);
    }else doAttack(Math.atan2(mouse.wy-P.y,mouse.wx-P.x));
  }
  for(let i=swings.length-1;i>=0;i--){swings[i].t+=dt;if(swings[i].t>swings[i].dur)swings.splice(i,1);}

  // inimigos
  for(const e of enemies){
    if(e.dead)continue;
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
    e.flash=Math.max(0,e.flash-dt);
    if(e.burn>0){e.burn-=dt;e.hp-=burnDps*dt;if(optDmg&&Math.random()<dt*4)texts.push({x:e.x,y:e.y-e.r-8,txt:Math.round(burnDps),life:.4,max:.4,size:10,col:'#ff7a2e',vy:-40});if(e.hp<=0){killEnemy(e);continue;}}
    e.kx*=1-8*dt;e.ky*=1-8*dt;
    tryMove(e,e.kx*dt,e.ky*dt);
    if(!e.waked){
      if(d<250||(e.boss&&d<320)){e.waked=true;if(e.boss){sfx.boss();if(optShake)shake+=8;
        const tier=Math.floor(floorNum/3);
        bigText(tier>=3?'UMBRA DESPERTOU':tier>=2?'GUARDIÃO ANCESTRAL':'GUARDIÃO DA PROFUNDIDADE');}}
      else continue;
    }
    if(e.boss){ // máquina de estados do chefe (tiers por profundidade)
      e.cdRing-=dt;e.cdDash-=dt;
      const tier=Math.floor(floorNum/3);
      if(e.st==='idle')e.st='chase';
      if(e.st==='chase'){
        tryMove(e,dx/d*e.spd*dt,dy/d*e.spd*dt);
        if(e.cdRing<=0&&d<420){e.cdRing=Math.max(1.6,3.2-tier*.4);
          const n=8+tier*2;
          for(let i=0;i<n;i++){const a=i/n*TAU+vt;
            projs.push({x:e.x,y:e.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,dmg:Math.round(e.dmg*.7),life:2.6});}
          if(tier>=2){ // tier 2+: invoca 2 slimes
            for(let k=0;k<2;k++)enemies.push(mkEnemy('slime',e.x+rnd(-60,60),e.y+rnd(-60,60)));
            texts.push({x:e.x,y:e.y-50,txt:'O Guardião invoca a prole!',life:1.2,max:1.2,size:13,col:'#c77dff',vy:-30});}
          sfx.eshoot();}
        if(e.cdDash<=0&&d<380){e.st='tele';e.stT=.55;e.ang=Math.atan2(dy,dx);}
      }else if(e.st==='tele'){e.stT-=dt;if(e.stT<=0){e.st='dash';e.stT=.42;e.vx=Math.cos(e.ang)*460;e.vy=Math.sin(e.ang)*460;}}
      else if(e.st==='dash'){tryMove(e,e.vx*dt,e.vy*dt);e.stT-=dt;
        if(d<e.r+P.r)damagePlayer(Math.round(e.dmg*1.3));
        if(e.stT<=0){e.st='chase';e.cdDash=Math.max(2.5,4.5-tier*.5);}}
      if(d<e.r+P.r-4)damagePlayer(e.dmg);
      continue;
    }
    if(e.type==='cultist'){
      if(d<130)tryMove(e,-dx/d*e.spd*dt,-dy/d*e.spd*dt);
      else if(d>240)tryMove(e,dx/d*e.spd*dt,dy/d*e.spd*dt);
      if(d<320){e.shootT-=dt;
        if(e.shootT<=0){e.shootT=1.7;
          projs.push({x:e.x,y:e.y,vx:dx/d*230,vy:dy/d*230,dmg:e.dmg,life:2.4});sfx.eshoot();}}
    }else if(e.type==='bat'){
      const a=Math.atan2(dy,dx)+Math.sin(vt*4+e.seed)*.7;
      tryMove(e,Math.cos(a)*e.spd*dt,Math.sin(a)*e.spd*dt);
    }else if(e.type==='wasp'){
      // voa: ignora fossos; seno + rasante telegrafado
      e.rasT-=dt;
      if(e.rasT<=0&&d<300&&d>60){e.tele=.5;e.rasT=4;e.rasA=Math.atan2(dy,dx);}
      if(e.tele>0){e.tele-=dt;
        if(e.tele<=0){e.rasVX=Math.cos(e.rasA)*330;e.rasVY=Math.sin(e.rasA)*330;e.rasD=.35;sfx.eshoot();}}
      else if(e.rasD>0){e.rasD-=dt;tryMove(e,e.rasVX*dt,e.rasVY*dt,true);}
      else{const a=Math.atan2(dy,dx)+Math.sin(vt*5+e.seed)*.5;
        tryMove(e,Math.cos(a)*e.spd*dt,Math.sin(a)*e.spd*dt,true);}
    }else if(e.type==='ghoul'){
      // suicida: cola, acende 0.8s e explode (raio 80)
      if(e.fuse>0){e.fuse-=dt;e.flash=(Math.floor(vt*14)%2)?.12:0;
        if(e.fuse<=0){explode(e.x,e.y,80,e.dmg);e.dead=true;gainXP(e.xp);continue;}}
      else{tryMove(e,dx/d*e.spd*(d<120?1.5:1)*dt,dy/d*e.spd*(d<120?1.5:1)*dt);
        if(d<120){e.fuse=.8;tone(900,.4,'square',.08,-400);}}
    }else if(e.type==='shaman'){
      // suporte: foge de perto, cura o aliado mais ferido
      if(d<150)tryMove(e,-dx/d*e.spd*dt,-dy/d*e.spd*dt);
      else if(d>280)tryMove(e,dx/d*e.spd*dt,dy/d*e.spd*dt);
      e.healT-=dt;
      if(e.healT<=0){e.healT=2.5;
        let al=null,bf=1;
        for(const o of enemies){if(o.dead||o===e)continue;
          if(dist2(e.x,e.y,o.x,o.y)<280*280&&o.hp/o.maxhp<bf){bf=o.hp/o.maxhp;al=o;}}
        if(al){const hv=20+10*Math.max(0,floorNum-1);
          al.hp=Math.min(al.maxhp,al.hp+hv);
          burst(al.x,al.y,'#63c96e',10,3);
          texts.push({x:al.x,y:al.y-20,txt:'+'+hv,life:.7,max:.7,size:12,col:'#63c96e',vy:-40});}
        else if(d<320){projs.push({x:e.x,y:e.y,vx:dx/d*200,vy:dy/d*200,dmg:e.dmg,life:2});sfx.eshoot();}}
    }else{
      tryMove(e,dx/d*e.spd*dt,dy/d*e.spd*dt);
    }
    if((e.type!=='ghoul'||e.fuse<=0)&&d<e.r+P.r-4)damagePlayer(e.dmg);
  }
  enemies=enemies.filter(e=>!e.dead);

  // armadilhas: espinhos temporizados + dardos de parede
  for(const t of traps){
    if(t.kind==='spike'){
      t.t+=dt;const cyc=t.t%3, active=cyc>2;
      t.active=active;
      if(active&&dist2(t.x,t.y,P.x,P.y)<20*20)damagePlayer(6+floorNum);
    }else if(t.kind==='dart'){
      t.cd-=dt;
      if(t.cd<=0){
        const ax=P.x-t.x,ay=P.y-t.y;
        const along=ax*t.dx+ay*t.dy, perp=Math.abs(ax*t.dy-ay*t.dx);
        if(along>0&&along<5*TS&&perp<16){
          t.cd=3;t.flash=.2;
          projs.push({x:t.x,y:t.y,vx:t.dx*260,vy:t.dy*260,dmg:8+floorNum,life:2});sfx.eshoot();
        }
      }
      t.flash=Math.max(0,(t.flash||0)-dt);
    }
  }
  // placas de pressão abrem portas (ficam abertas)
  for(const pl of plates){
    if(!pl.on&&dist2(pl.x,pl.y,P.x,P.y)<24*24){
      pl.on=true;pl.door.open=true;sfx.chest();
      burst(pl.x,pl.y,'#ffd97a',10,2);
      texts.push({x:pl.x,y:pl.y-18,txt:lang==='en'?'CLICK... something opened':'CLIC... algo se abriu',life:1.2,max:1.2,size:12,col:'#ffd97a',vy:-30});
    }
  }

  // projéteis
  for(let i=projs.length-1;i>=0;i--){
    const p=projs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    const tx=Math.floor(p.x/TS),ty=Math.floor(p.y/TS);
    if(p.life<=0||isWall(tx,ty)||doorAt(tx,ty)){projs.splice(i,1);continue;}
    if(dist2(p.x,p.y,P.x,P.y)<23*23){damagePlayer(p.dmg);projs.splice(i,1);}
  }

  // magias do jogador (atravessam parede? não — colidem e explodem)
  for(let i=spells.length-1;i>=0;i--){
    const s=spells[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    const tx=Math.floor(s.x/TS),ty=Math.floor(s.y/TS);
    if(Math.random()<.5)parts.push({x:s.x,y:s.y,vx:rnd(-30,30),vy:rnd(-30,30),life:.25,max:.25,col:s.kind==='fire'?'#ff7a2e':'#8fd0ff',s:3});
    if(s.life<=0||isWall(tx,ty)||doorAt(tx,ty)){
      burst(s.x,s.y,s.kind==='fire'?'#ff7a2e':'#8fd0ff',10,3);
      if(s.kind==='bolt'){ // AoE do raio
        for(const e of enemies){if(e.dead)continue;
          if(dist2(s.x,s.y,e.x,e.y)<70*70){const crit=Math.random()<stats.crit;
            damageEnemy(e,Math.round(s.dmg*.6*(crit?2:1)),0,0,crit);}}
      }
      spells.splice(i,1);continue;}
    let hit=false;
    for(const e of enemies){
      if(e.dead)continue;
      if(dist2(s.x,s.y,e.x,e.y)<(e.r+s.r)*(e.r+s.r)){
        let dm=s.dmg;
        if(e.boss)dm=Math.round(dm*1.25); // magias derretem chefe
        const crit=Math.random()<stats.crit;
        damageEnemy(e,Math.round(dm*(crit?2:1)),s.vx*.15,s.vy*.15,crit);
        if(s.kind==='fire'){e.burn=(e.burn||0)+2;burst(s.x,s.y,'#ff7a2e',10,3);}
        if(!s.pierce){hit=true;break;}
      }
    }
    if(hit)spells.splice(i,1);
  }

  // moedas
  coinTxtT-=dt;
  for(let i=coins.length-1;i>=0;i--){
    const c=coins[i];c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=.9;c.vy*=.9;
    const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy)||1;
    if(d<80){const s=150+320*(1-d/80);c.x+=dx/d*s*dt;c.y+=dy/d*s*dt;}
    if(d<22){coins.splice(i,1);goldRun+=c.v;sfx.coin();
      if(coinTxtT<=0){coinTxtT=.3;texts.push({x:P.x,y:P.y-26,txt:'+'+c.v+' ◉',life:.7,max:.7,size:12,col:'#ffd97a',vy:-45});}}
  }
  // drops no chão (E para pegar — evita loot acidental, padrão comercial)
  nearChest=null;let nearDrop=null;
  for(const dr of drops){const d=Math.hypot(P.x-dr.x,P.y-dr.y);if(d<40){nearDrop=dr;break;}}
  // baús (E para abrir)
  for(const c of chests){
    if(!c.open&&dist2(P.x,P.y,c.x,c.y)<46*46)nearChest=c;
  }
  // escada / portal
  nearStairs=dist2(P.x,P.y,stairs.x,stairs.y)<40*40;
  // mercador (só na masmorra)
  nearShop=biome==='dungeon'&&dist2(P.x,P.y,merchant.x,merchant.y)<75*75;
  // NPCs e santuários (só no overworld)
  let nNPC=null,nShr=null;
  if(biome==='overworld'){nNPC=nearNPC();nShr=nearShrine();}
  let promptTxt='';
  const L=lang==='en';
  if(nNPC)promptTxt=(L?'E · TALK TO ':'E · FALAR COM ')+nNPC.name.toUpperCase();
  else if(nShr)promptTxt=L?'E · REST & SAVE':'E · DESCANSAR E SALVAR';
  else if(nearShop)promptTxt=T('talk');
  else if(nearChest)promptTxt=nearChest.dawn?(L?'E · CLAIM THE DAWNBLADE':'E · RECLAMAR A AMANHECER'):nearChest.boots?(L?'E · TAKE THE WIND BOOTS':'E · PEGAR AS BOTAS DO VENTO'):nearChest.rusty?(L?'E · TAKE THE RUSTY SWORD':'E · PEGAR A ESPADA ENFERRUJADA'):T('chest');
  else if(nearDrop)promptTxt=T('take')+(nearDrop.kind==='potion'?(lang==='en'?'POTION':'POÇÃO'):nearDrop.it.name.toUpperCase());
  else if(nearStairs){
    if(biome==='overworld')promptTxt=L?'E · ENTER THE DUNGEON':'E · ENTRAR NA MASMORRA';
    else if(floorNum===3&&bossDown)promptTxt=L?'E · RETURN TO VALVERDE':'E · VOLTAR A VALVERDE';
    else promptTxt=T('down')+(floorNum+1);
  }
  const pr=$('prompt');
  if(promptTxt&&!document.body.classList.contains('touch')){pr.textContent=promptTxt;pr.classList.remove('hidden');}
  else pr.classList.add('hidden');
  $('btnShopT').classList.toggle('hidden',!(nearShop||nearChest||nearDrop||nearStairs||nNPC||nShr));
  // tutorial contextual (primeira run)
  updateHint();
  updateFx(dt);
  if(levelQueue>0){openLevelUp();return;}

  // câmera (com leve antecipação na direção da mira do mouse)
  const WW=MW*TS,WH=MH*TS;
  let lax=0,lay=0;
  if(mouse.act){
    mouse.t=(mouse.t||0)+dt;
    if(mouse.t>2.5)mouse.act=false; // mira esfriou: recentraliza a câmera
  }
  if(mouse.act&&!isTouch){
    lax=clamp((mouse.wx-P.x)*.22,-70,70);
    lay=clamp((mouse.wy-P.y)*.22,-56,56);
  }
  const cx=WW<=view.w?(WW-view.w)/2:clamp(P.x+lax-view.w/2,0,WW-view.w);
  const cy=WH<=view.h?(WH-view.h)/2:clamp(P.y+lay-view.h/2,0,WH-view.h);
  cam.x+=(cx-cam.x)*Math.min(1,dt*8);
  cam.y+=(cy-cam.y)*Math.min(1,dt*8);
}

