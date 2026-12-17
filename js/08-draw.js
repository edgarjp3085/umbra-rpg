/* =================== DESENHO =================== */

function shadow(x,y,w){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y,w,w*.45,0,0,TAU);ctx.fill();}
function hash2(x,y){let h=(x*73856093^y*19349663)>>>0;h=(h^(h>>13))*1274126177>>>0;return h%97;}

/* ---- cache de tiles: o mapa estático é pintado 1x; por frame só copiamos
   a região visível (1 drawImage) em vez de redesenharmos ~400 tiles ---- */
const tileCv=document.createElement('canvas'),tctx=tileCv.getContext('2d');
let tileDirty=true;
const fogCv=document.createElement('canvas'),fctx=fogCv.getContext('2d');
fogCv.width=MW;fogCv.height=MH;
function markTilesDirty(){tileDirty=true;}
function rebuildFog(){
  fctx.clearRect(0,0,MW,MH);
  if(biome!=='dungeon')return;
  fctx.fillStyle='#060510';
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++)
    if(!seen[ty*MW+tx])fctx.fillRect(tx,ty,1,1);
}
function drawTileDungeon(g,tx,ty,t,X,Y,h){
  const fr=isFrost();
  const pal=fr?{wall:'#5A7A9A',wallD:'#3d5a76',snow:'#F2FBFF',void:'#7fa3bd',voidD:'#6b93b3',fA:'#c9e4ef',fB:'#bcdcee',d0:'#a8cade',d1:'#eaf7fd'}
               :{wall:'#332c46',wallD:'#241f33',snow:null,void:'#1c1828',voidD:'#161320',fA:'#262233',fB:'#232030',d0:'#1e1b2b',d1:'#2c2840'};
  if(t===0){
    const below=ty+1<MH?map[(ty+1)*MW+tx]:0;
    if(below!==0){
      g.fillStyle=pal.wall;g.fillRect(X,Y,TS,TS);
      if(pal.snow){g.fillStyle=pal.snow;g.fillRect(X,Y,TS-40,8);}
      g.fillStyle=pal.wallD;g.fillRect(X,Y+TS-15,TS,15);
      g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;g.beginPath();
      g.moveTo(X,Y+15);g.lineTo(X+TS,Y+15);
      g.moveTo(X+(h%2?16:32),Y+15);g.lineTo(X+(h%2?16:32),Y+33);
      g.stroke();
    }else{
      g.fillStyle=pal.void;g.fillRect(X,Y,TS,TS);
      if(h%11===0){g.fillStyle=pal.voidD;g.fillRect(X+(h%20),Y+(h%25),10,8);}
    }
  }else{
    g.fillStyle=(tx+ty)&1?pal.fA:pal.fB;g.fillRect(X,Y,TS,TS);
    if(h%9===0){g.fillStyle=pal.d0;g.fillRect(X+(h%24),Y+(h%26),9,7);}
    if(h%13===0){g.fillStyle=pal.d1;
      if(fr){g.save();g.globalAlpha=.7;g.beginPath();
        g.moveTo(X+(h%30),Y+(h%20));g.lineTo(X+(h%30)+12,Y+(h%20));g.lineTo(X+(h%30)+6,Y+(h%20)+5);g.closePath();g.fill();g.restore();}
      else g.fillRect(X+(h%30),Y+(h%20),12,5);}
  }
}
function buildTileCache(){
  const W=MW*TS,H=MH*TS;
  if(tileCv.width!==W||tileCv.height!==H){tileCv.width=W;tileCv.height=H;}
  tctx.setTransform(1,0,0,1,0,0);tctx.clearRect(0,0,W,H);tctx.imageSmoothingEnabled=false;
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){
    const t=map[ty*MW+tx],X=tx*TS,Y=ty*TS,h=hash2(tx,ty);
    if(biome==='overworld')drawTileOW(tx,ty,t===2?1:t,X,Y,h,tctx);
    else drawTileDungeon(tctx,tx,ty,(t===2||t===4)?1:t,X,Y,h);
  }
  tileDirty=false;
}
function drawStairsTile(X,Y){
  ctx.fillStyle='#0a0812';ctx.fillRect(X+5,Y+5,TS-10,TS-10);
  ctx.fillStyle='#4a4030';ctx.fillRect(X+8,Y+8,TS-16,10);
  ctx.fillStyle='#5a4c36';ctx.fillRect(X+8,Y+19,TS-16,9);
  ctx.fillStyle='#6b5a40';ctx.fillRect(X+8,Y+29,TS-16,8);
  ctx.strokeStyle='rgba(255,217,122,'+(0.5+0.3*Math.sin(vt*3))+')';ctx.lineWidth=2;
  ctx.strokeRect(X+5,Y+5,TS-10,TS-10);
  const pl=1+Math.sin(vt*3)*.5;
  ctx.fillStyle='#ffd97a';
  ctx.beginPath();const cxx=X+TS/2,cyy=Y+TS/2+Math.sin(vt*3)*2;
  ctx.moveTo(cxx-6,cyy-4);ctx.lineTo(cxx+6,cyy-4);ctx.lineTo(cxx,cyy+6*pl);ctx.closePath();ctx.fill();
}
function drawTiles(){
  if(tileDirty)buildTileCache();
  const sx=Math.max(0,cam.x),sy=Math.max(0,cam.y);
  const ex=Math.min(MW*TS,cam.x+view.w),ey=Math.min(MH*TS,cam.y+view.h);
  if(ex>sx&&ey>sy)ctx.drawImage(tileCv,sx,sy,ex-sx,ey-sy,sx,sy,ex-sx,ey-sy);
  // overlays animados (escadas/portais/portas) apenas nos tiles visíveis
  const x0=Math.max(0,Math.floor(cam.x/TS)),y0=Math.max(0,Math.floor(cam.y/TS));
  const x1=Math.min(MW-1,Math.floor((cam.x+view.w)/TS)),y1=Math.min(MH-1,Math.floor((cam.y+view.h)/TS));
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(biome==='dungeon'&&!seen[ty*MW+tx])continue;
    const t=map[ty*MW+tx],X=tx*TS,Y=ty*TS;
    if(t===2){if(biome==='overworld')drawPortalTile(X,Y);else drawStairsTile(X,Y);}
    else if(t===4)drawDoorTile(X,Y);
  }
  // névoa do não explorado (uma única cópia escalada)
  if(biome==='dungeon'){
    const fx0=Math.max(0,Math.floor(cam.x/TS)),fy0=Math.max(0,Math.floor(cam.y/TS));
    const fx1=Math.min(MW,Math.floor((cam.x+view.w)/TS)+1),fy1=Math.min(MH,Math.floor((cam.y+view.h)/TS)+1);
    if(fx1>fx0&&fy1>fy0){ctx.imageSmoothingEnabled=false;
      ctx.drawImage(fogCv,fx0,fy0,fx1-fx0,fy1-fy0,fx0*TS,fy0*TS,(fx1-fx0)*TS,(fy1-fy0)*TS);
      ctx.imageSmoothingEnabled=true;}
  }
}
function drawTrap(t){
  if(t.kind==='spike'){
    const active=!!t.active;
    ctx.fillStyle=active?'#7a2020':'#3a3a44';
    ctx.fillRect(t.x-11,t.y-4,22,12);
    ctx.fillStyle=active?'#ff5c5c':'#8a8a96';
    for(let i=-1;i<=1;i++){ctx.beginPath();
      ctx.moveTo(t.x+i*7-3.5,t.y+6);ctx.lineTo(t.x+i*7,t.y-(active?4:0));ctx.lineTo(t.x+i*7+3.5,t.y+6);
      ctx.closePath();ctx.fill();}
  }else{
    ctx.fillStyle='#1c1828';ctx.fillRect(t.x-8,t.y-8,16,16);
    ctx.fillStyle=(t.flash||0)>0?'#ff5c5c':'#3a2c1a';
    ctx.beginPath();ctx.arc(t.x,t.y,4+(t.flash||0)*6,0,TAU);ctx.fill();
  }
}
function drawPlate(pl){
  ctx.fillStyle=pl.on?'#3e7d34':'#6b5f43';
  ctx.beginPath();ctx.ellipse(pl.x,pl.y,12,8,0,0,TAU);ctx.fill();
  ctx.fillStyle=pl.on?'#63c96e':'#8d8577';
  ctx.beginPath();ctx.ellipse(pl.x,pl.y-(pl.on?1:3),7,4,0,0,TAU);ctx.fill();
}
function drawDoorTile(X,Y,h){
  let open=false;
  for(const d of doors)if(d.tx===Math.floor(X/TS)&&d.ty===Math.floor(Y/TS))open=d.open;
  if(open){ctx.fillStyle='#262233';ctx.fillRect(X,Y,TS,TS);return;}
  ctx.fillStyle='#262233';ctx.fillRect(X,Y,TS,TS);
  ctx.fillStyle='#4a4a58';
  for(let i=0;i<4;i++)ctx.fillRect(X+8+i*9,Y+6,5,TS-12);
  ctx.fillStyle='#c9a227';ctx.fillRect(X+6,Y+TS/2-2,TS-12,4);
}
function drawTorch(t){  ctx.save();ctx.translate(t.x,t.y);
  ctx.fillStyle='#4a3620';ctx.fillRect(-2.5,-2,5,12);
  const f=1+Math.sin(vt*9+t.f)*.2;
  ctx.fillStyle='#e07020';ctx.beginPath();ctx.ellipse(0,-8,5*f,8*f,0,0,TAU);ctx.fill();
  ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.ellipse(0,-7,2.6*f,4.6*f,0,0,TAU);ctx.fill();
  ctx.restore();
}
function drawChest(c){
  shadow(c.x,c.y+12,15);
  ctx.save();ctx.translate(c.x,c.y);
  const gold=!!c.dawn;
  if(gold&&!c.open){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4+.2*Math.sin(vt*4);
    ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,-4,22,0,TAU);ctx.fill();ctx.restore();
    ctx.globalAlpha=1;
  }
  ctx.fillStyle=gold?'#8a6a1a':'#6e4a26';ctx.fillRect(-15,-8,30,20);
  ctx.fillStyle=c.open?'#3a2c17':(gold?'#c9a227':'#8a5c30');
  if(c.open){ctx.fillRect(-15,-20,30,9);}else{ctx.fillRect(-15,-16,30,12);}
  ctx.fillStyle=gold?'#fff2b0':'#ffd97a';ctx.fillRect(-3,-4,6,8);
  ctx.restore();
}
function drawDrop(d){
  const bob=Math.sin(vt*3+d.seed)*3;
  shadow(d.x,d.y+8,9);
  if(d.kind==='potion'){
    ctx.save();ctx.translate(d.x,d.y-8+bob);
    ctx.fillStyle='#d05050';ctx.beginPath();ctx.arc(0,2,7,0,TAU);ctx.fill();
    ctx.fillStyle='#9aa0a6';ctx.fillRect(-2.5,-9,5,6);
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(-2,0,2,0,TAU);ctx.fill();
    ctx.restore();
  }else{
    const c=RCOL[d.it.rar];
    ctx.save();ctx.translate(d.x,d.y-10+bob);ctx.rotate(vt*2);
    ctx.globalAlpha=.35;ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.fill();
    ctx.globalAlpha=1;ctx.fillStyle=c;
    ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,0);ctx.lineTo(0,8);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();
    ctx.restore();
  }
}
function drawEnemy(e){
  if(biome==='dungeon'&&!litXY(e.x,e.y))return;
  shadow(e.x,e.y+e.r*.7,e.r*.8);
  ctx.save();ctx.translate(e.x,e.y);
  const bob=Math.sin(vt*6+e.seed)*1.5;
  if(e.type==='slime'){
    const w=1+Math.sin(vt*7+e.seed)*.15;
    ctx.fillStyle=e.flash>0?'#fff':e.col;
    ctx.beginPath();ctx.ellipse(0,bob*.5,13*w,10/w,0,0,TAU);ctx.fill();
    ctx.fillStyle='#1a3320';ctx.beginPath();ctx.arc(-4,-2,1.8,0,TAU);ctx.arc(4,-2,1.8,0,TAU);ctx.fill();
  }else if(e.type==='bat'){
    const w=Math.sin(vt*14+e.seed);
    ctx.fillStyle=e.flash>0?'#fff':e.col;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-14,-8*w-3);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(14,-8*w-3);ctx.lineTo(6,2);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.arc(0,0,5.5,0,TAU);ctx.fill();
    ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(-2,-1,1.2,0,TAU);ctx.arc(2,-1,1.2,0,TAU);ctx.fill();
  }else if(e.type==='skeleton'){
    ctx.translate(0,bob*.6);
    ctx.fillStyle=e.flash>0?'#fff':'#cfcab8';ctx.fillRect(-5,0,10,12);
    ctx.fillRect(-8,3,16,3);
    ctx.beginPath();ctx.arc(0,-5,7,0,TAU);ctx.fill();
    ctx.fillStyle='#14121f';ctx.beginPath();ctx.arc(-2.5,-6,1.7,0,TAU);ctx.arc(2.5,-6,1.7,0,TAU);ctx.fill();
  }else if(e.type==='cultist'){
    ctx.translate(0,bob*.5);
    ctx.fillStyle=e.flash>0?'#fff':'#5b2a86';
    ctx.beginPath();ctx.moveTo(-9,12);ctx.quadraticCurveTo(-11,-6,0,-11);ctx.quadraticCurveTo(11,-6,9,12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#1a1024';ctx.beginPath();ctx.arc(0,-5,4.5,0,TAU);ctx.fill();
    ctx.fillStyle='#c77dff';ctx.beginPath();ctx.arc(-2,-5,1.2,0,TAU);ctx.arc(2,-5,1.2,0,TAU);ctx.fill();
  }else if(e.type==='golem'){
    ctx.translate(0,bob*.4);
    ctx.fillStyle=e.flash>0?'#fff':'#8a8296';
    ctx.beginPath();ctx.roundRect(-16,-16,32,32,6);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-10,-8);ctx.lineTo(-2,-2);ctx.moveTo(6,6);ctx.lineTo(12,10);ctx.stroke();
    ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(-6,-4,2.5,0,TAU);ctx.arc(6,-4,2.5,0,TAU);ctx.fill();
  }else if(e.type==='wasp'){
    const w=Math.sin(vt*20+e.seed);
    if(e.tele>0){ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(0,0,13+Math.sin(vt*20)*2,0,TAU);ctx.fill();}
    ctx.fillStyle='rgba(230,230,240,.7)';
    ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(-13,-10*w-4);ctx.lineTo(-7,2);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(3,-2);ctx.lineTo(13,-10*w-4);ctx.lineTo(7,2);ctx.closePath();ctx.fill();
    ctx.fillStyle=e.flash>0?'#fff':e.col;
    ctx.beginPath();ctx.ellipse(0,0,5,8,0,0,TAU);ctx.fill();
    ctx.fillStyle='#3a2c10';ctx.fillRect(-5,-4,10,2);ctx.fillRect(-5,1,10,2);
    ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(-2.5,13);ctx.lineTo(2.5,13);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ff5c5c';ctx.beginPath();ctx.arc(-2,-4,1.3,0,TAU);ctx.arc(2,-4,1.3,0,TAU);ctx.fill();
  }else if(e.type==='ghoul'){
    const armed=e.fuse>0;
    ctx.fillStyle=armed&&((frame>>1)&1)?'#ff7a2e':(e.flash>0?'#fff':e.col);
    ctx.beginPath();ctx.ellipse(0,bob*.5,11,13,0,0,TAU);ctx.fill();
    ctx.fillStyle='#2a3312';ctx.beginPath();ctx.arc(-3.5,-3,1.8,0,TAU);ctx.arc(3.5,-3,1.8,0,TAU);ctx.fill();
    ctx.strokeStyle='#2a3312';ctx.lineWidth=1.6;ctx.beginPath();
    ctx.moveTo(-4,5);ctx.lineTo(-1,7);ctx.lineTo(1,5);ctx.lineTo(4,7);ctx.stroke();
    if(armed){ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,-9-Math.abs(Math.sin(vt*14))*2,2.5,0,TAU);ctx.fill();}
  }else if(e.type==='shaman'){
    ctx.translate(0,bob*.5);
    ctx.fillStyle=e.flash>0?'#fff':'#2e6e4a';
    ctx.beginPath();ctx.moveTo(-9,12);ctx.quadraticCurveTo(-10,-6,0,-10);ctx.quadraticCurveTo(10,-6,9,12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c8b46a';ctx.beginPath();ctx.arc(0,-11,6,Math.PI,0);ctx.fill(); // chapéu cogumelo
    ctx.fillStyle='#e07a5a';ctx.beginPath();ctx.arc(-2.5,-12.5,1.2,0,TAU);ctx.arc(2.5,-12.5,1.2,0,TAU);ctx.fill();
    ctx.fillStyle='#10131c';ctx.beginPath();ctx.arc(-2,-4,1.3,0,TAU);ctx.arc(2,-4,1.3,0,TAU);ctx.fill();
    ctx.fillStyle='#63c96e';ctx.beginPath();ctx.arc(7*Math.sin(vt*3),4,2.4,0,TAU);ctx.fill(); // orbe
  }else if(e.type==='boss'){
    const tr=e.st==='tele'?rnd(-2,2):0;
    ctx.translate(tr,tr+Math.sin(vt*3)*2);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.12*Math.sin(vt*5);
    ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(0,0,50,0,TAU);ctx.fill();ctx.restore();
    ctx.fillStyle=e.flash>0?'#fff':'#3c2a52';
    ctx.beginPath();ctx.roundRect(-26,-26,52,52,10);ctx.fill();
    ctx.strokeStyle='#181022';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#cfcab8'; // chifres
    ctx.beginPath();ctx.moveTo(-20,-26);ctx.lineTo(-30,-46);ctx.lineTo(-12,-30);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(20,-26);ctx.lineTo(30,-46);ctx.lineTo(12,-30);ctx.closePath();ctx.fill();
    const gl=1+Math.sin(vt*6)*.4;
    ctx.fillStyle='#ff4d4d';
    ctx.beginPath();ctx.arc(-9,-6,4*gl,0,TAU);ctx.arc(9,-6,4*gl,0,TAU);ctx.fill();
  }
  ctx.restore();
  if(e.hp<e.maxhp&&!e.boss){
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(e.x-15,e.y-e.r-12,30,4);
    ctx.fillStyle='#b8433c';ctx.fillRect(e.x-15,e.y-e.r-12,30*clamp(e.hp/e.maxhp,0,1),4);
  }
}
function drawPlayer(){
  const P=player;
  if(P.hp<=0)return;
  shadow(P.x,P.y+12,12);
  const spd=Math.hypot(P.vx||0,P.vy||0);
  const run=clamp(spd/175,0,1.4);
  const legSw=Math.sin(P.walkT)*6*run;
  const bob=P.walkT?Math.abs(Math.sin(P.walkT))*1.8*run:Math.sin(vt*2)*.6;
  const face=P.face||1;
  ctx.save();ctx.translate(P.x,P.y+bob*.4);
  const blink=P.inv>0&&((frame>>2)&1);
  if(blink)ctx.globalAlpha=.4;
  const flash=P.flash>0;
  const wk=weaponKind();
  const wcol=equipped.weapon?RCOL[equipped.weapon.rar]:'#c9bfa8';
  const dir=P.dir||'down';
  // pernas (alternadas: lado a lado no perfil, passo vertical de frente/costas)
  if(dir==='up'||dir==='down'){
    ctx.fillStyle=flash?'#fff':'#1d2433';
    ctx.fillRect(-7,8+Math.max(0,legSw*.6),6,9-Math.abs(legSw*.3));
    ctx.fillRect(1,8+Math.max(0,-legSw*.6),6,9-Math.abs(legSw*.3));
    ctx.fillStyle=flash?'#fff':'#0f1420';
    ctx.fillRect(-7,15+Math.max(0,legSw*.6),6,3);
    ctx.fillRect(1,15+Math.max(0,-legSw*.6),6,3);
  }else{
    ctx.fillStyle=flash?'#fff':'#1d2433';
    ctx.fillRect(-7+legSw*.6,8,6,9);
    ctx.fillRect(1-legSw*.6,8,6,9);
    ctx.fillStyle=flash?'#fff':'#0f1420';
    ctx.fillRect(-7+legSw*.6,15,6,3);
    ctx.fillRect(1-legSw*.6,15,6,3);
  }
  // capa esvoaçante (vira junto com o corpo)
  ctx.fillStyle='#232c3d';ctx.beginPath();
  if(dir==='up'){
    // de costas: capa aberta cobrindo os ombros
    ctx.moveTo(-11,-6);ctx.quadraticCurveTo(-14,6,-8,13);
    ctx.lineTo(8,13);ctx.quadraticCurveTo(14,6,11,-6);ctx.closePath();ctx.fill();
  }else if(dir==='down'){
    // de frente: capa atrás, só as pontas aparecem
    ctx.moveTo(-8,-8);ctx.quadraticCurveTo(-14,4,-10,12);
    ctx.lineTo(-4,10);ctx.closePath();ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8,-8);ctx.quadraticCurveTo(14,4,10,12);
    ctx.lineTo(4,10);ctx.closePath();ctx.fill();
  }else{
    ctx.moveTo(-8*face,-8);
    ctx.quadraticCurveTo(-16*face-spd*.01,4,-9*face-spd*.008,13);
    ctx.lineTo(2*face,10);ctx.closePath();ctx.fill();
  }
  // corpo (tinta da armadura se equipada)
  const armorC=equipped.armor?'#4a5a7a':'#31415c';
  ctx.fillStyle=flash?'#fff':armorC;
  ctx.beginPath();ctx.roundRect(-9,-10,18,22,7);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-9,4,18,3);
  // braço de trás
  ctx.strokeStyle=flash?'#fff':'#2a3648';ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-4*face,-2);ctx.lineTo(-8*face+legSw*.3,6);ctx.stroke();
  // arma empunhada PRA CIMA (estilo Zelda) — gira só no golpe
  if(wk!=='none'){
    const sw=swings.length?swings[swings.length-1]:null;
    const hx=(dir==='left'||dir==='right')?6*face:7, hy=1;
    let ang;
    if(sw){const k=sw.t/sw.dur;ang=sw.ang+(-1.5+k*2.4);} // varredura do golpe
    else{ // descanso: lâmina pro alto, leve inclinação p/ o lado do corpo
      ang=-Math.PI/2+((dir==='left'||dir==='right')?face*.28:(dir==='up'?-.18:.18))+Math.sin(vt*2)*.03;
    }
    ctx.save();ctx.translate(hx,hy);
    ctx.rotate(ang+Math.PI/2); // modelo desenhado com a ponta p/ cima (-Y)
    const steel=flash?'#fff':'#dfe6f0', edge=flash?'#fff':'#ffffff',
      dark=flash?'#fff':'#8a93a6', grip='#3a2c1a';
    ctx.fillStyle=grip;ctx.fillRect(-2,-4,4,12); // cabo (mão fecha no meio)
    ctx.fillStyle=flash?'#fff':'#c9a227';ctx.beginPath();ctx.arc(0,9,2.5,0,TAU);ctx.fill(); // pomo
    if(wk==='sword'||wk==='dagger'){
      const L=wk==='sword'?21:14, W=wk==='sword'?3.4:2.8;
      const dawn=/Amanhecer|Dawnblade/i.test(equipped.weapon.name||'');
      if(dawn&&!sw){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(vt*5);
        ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,-12-L/2,L*.7,0,TAU);ctx.fill();ctx.restore();ctx.globalAlpha=1;}
      // guarda
      ctx.fillStyle=flash?'#fff':'#6b5a40';ctx.beginPath();ctx.roundRect(-7,-12,14,4.5,2);ctx.fill();
      ctx.fillStyle=dawn?'#ffd97a':wcol;ctx.beginPath();ctx.arc(0,-9.8,2.4,0,TAU);ctx.fill(); // gema
      // lâmina afunilada com fio e calha
      ctx.fillStyle=dawn?'#ffd97a':steel;
      ctx.beginPath();ctx.moveTo(-W,-12);ctx.lineTo(W,-12);
      ctx.lineTo(W*.55,-12-L+7);ctx.lineTo(0,-12-L);ctx.lineTo(-W*.55,-12-L+7);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle=dawn?'#fff2b0':edge;ctx.lineWidth=1.2;ctx.beginPath();
      ctx.moveTo(-W+1,-13);ctx.lineTo(-W*.55+1,-12-L+8);ctx.lineTo(0,-12-L+1);ctx.stroke();
      ctx.strokeStyle=dark;ctx.lineWidth=1;ctx.beginPath();
      ctx.moveTo(0,-14);ctx.lineTo(0,-12-L+5);ctx.stroke(); // calha central
    }else if(wk==='axe'){
      ctx.fillStyle=grip;ctx.fillRect(-1.8,-23,3.6,23);
      ctx.fillStyle=flash?'#fff':'#cfcab8';
      ctx.beginPath();ctx.arc(0,-23,8,-1.35,1.35);ctx.lineTo(0,-23);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(0,-23,8,Math.PI-1.35,Math.PI+1.35);ctx.lineTo(0,-23);ctx.closePath();ctx.fill();
      ctx.strokeStyle=wcol;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-23,8,-1.35,1.35);ctx.stroke();
      ctx.fillStyle=flash?'#fff':'#6b5a40';ctx.fillRect(-2.5,-26,5,5);
    }else if(wk==='mace'){
      ctx.fillStyle=grip;ctx.fillRect(-1.8,-18,3.6,22);
      ctx.fillStyle=flash?'#fff':'#8a8296';
      for(let s=0;s<8;s++){const a=s/8*TAU;ctx.beginPath();
        ctx.moveTo(Math.cos(a)*4,-18+Math.sin(a)*4);ctx.lineTo(Math.cos(a)*8,-18+Math.sin(a)*8);
        ctx.lineTo(Math.cos(a+.3)*5,-18+Math.sin(a+.3)*5);ctx.closePath();ctx.fill();}
      ctx.beginPath();ctx.arc(0,-18,5.2,0,TAU);ctx.fill();
      ctx.fillStyle=wcol;ctx.beginPath();ctx.arc(0,-18,2.4,0,TAU);ctx.fill();
    }else if(wk==='halberd'){
      ctx.fillStyle=grip;ctx.fillRect(-1.4,-30,2.8,34);
      ctx.fillStyle=flash?'#fff':steel;
      ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(4,-34);ctx.lineTo(-4,-34);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(2,-32,6.5,-1.2,1.1);ctx.lineTo(2,-32);ctx.closePath();ctx.fill();
      ctx.fillStyle=wcol;ctx.fillRect(-3.5,-33,2.6,5);
    }
    ctx.restore();
    // braço da frente até a arma
    ctx.strokeStyle=flash?'#fff':'#36435a';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(2*face,-2);ctx.lineTo(hx,hy);ctx.stroke();
    // mão fechada no cabo
    ctx.fillStyle=flash?'#fff':'#d8b48f';
    ctx.beginPath();ctx.arc(hx,hy+3,3.2,0,TAU);ctx.fill();
  }else{
    // sem arma: punhos
    ctx.fillStyle=flash?'#fff':'#d8b48f';
    ctx.beginPath();ctx.arc(7*face,4+legSw*.3,3.5,0,TAU);ctx.fill();
  }
  // cabeça com rosto em 4 direções (segue o direcional)
  if(dir==='up'){
    // de costas: só o capuz, sem rosto
    ctx.fillStyle=flash?'#fff':'#3d4f6e';ctx.beginPath();ctx.arc(0,-8,8.5,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(0,-8,8.5,Math.PI*.15,Math.PI*.85);ctx.fill();
    ctx.fillStyle='#2a3550';ctx.beginPath();ctx.arc(0,-9,3.5,0,TAU);ctx.fill(); // ponta do capuz
  }else if(dir==='down'){
    // de frente: rosto todo à mostra
    ctx.fillStyle=flash?'#fff':'#3d4f6e';ctx.beginPath();ctx.arc(0,-8,8.5,0,TAU);ctx.fill();
    ctx.fillStyle='#10131c';ctx.beginPath();ctx.arc(0,-7,5.5,0,TAU);ctx.fill();
    ctx.fillStyle=castFlash>0?'#8fd0ff':'#ffd97a';
    ctx.beginPath();ctx.arc(-2.2,-7,1.5,0,TAU);ctx.arc(2.2,-7,1.5,0,TAU);ctx.fill();
  }else{
    // lado: perfil para esquerda/direita
    ctx.fillStyle=flash?'#fff':'#3d4f6e';ctx.beginPath();ctx.arc(0,-8,8.5,0,TAU);ctx.fill();
    ctx.fillStyle='#10131c';ctx.beginPath();ctx.arc(2.5*face,-7,5,0,TAU);ctx.fill();
    ctx.fillStyle=castFlash>0?'#8fd0ff':'#ffd97a';
    ctx.beginPath();ctx.arc(1+3*face,-7.5,1.4,0,TAU);ctx.arc(4+3*face,-7,1.4,0,TAU);ctx.fill();
    // nariz pontudo do capuz no perfil
    ctx.fillStyle=flash?'#fff':'#3d4f6e';
    ctx.beginPath();ctx.moveTo(6*face,-10);ctx.lineTo(11*face,-6);ctx.lineTo(6*face,-4);ctx.closePath();ctx.fill();
  }
  if(castFlash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;
    ctx.fillStyle='#3d7bff';ctx.beginPath();ctx.arc(0,-7,11,0,TAU);ctx.fill();ctx.restore();}
  ctx.restore();
}
function drawMerchant(){
  if(!seenXY(merchant.x,merchant.y))return;
  shadow(merchant.x,merchant.y+12,12);
  ctx.save();ctx.translate(merchant.x,merchant.y+Math.sin(vt*2)*1.5);
  ctx.fillStyle='#2e6e5e';
  ctx.beginPath();ctx.moveTo(-10,13);ctx.quadraticCurveTo(-12,-8,0,-12);ctx.quadraticCurveTo(12,-8,10,13);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0d1f1a';ctx.beginPath();ctx.arc(0,-6,5,0,TAU);ctx.fill();
  ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(-1.8,-6,1.2,0,TAU);ctx.arc(2,-6,1.2,0,TAU);ctx.fill();
  // lamparina
  const fl=1+Math.sin(vt*8)*.25;
  ctx.fillStyle='#5a4a2a';ctx.fillRect(11,-2,3,10);
  ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.ellipse(12.5,-5,3*fl,4.5*fl,0,0,TAU);ctx.fill();
  ctx.restore();
}
function drawSwings(){
  for(const s of swings){
    const k=s.t/s.dur;
    const wc=equipped.weapon?RCOL[equipped.weapon.rar]:'#e8e4d8';
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.ang);
    ctx.strokeStyle=wc;ctx.lineCap='round';
    ctx.globalAlpha=(1-k)*.85;ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(0,0,52,-1.05,1.05);ctx.stroke();
    ctx.globalAlpha=(1-k)*.3;ctx.lineWidth=13;
    ctx.beginPath();ctx.arc(0,0,50,-.9,.9);ctx.stroke();
    ctx.restore();
  }
}
/* minimapa */
const mmCv=document.createElement('canvas');mmCv.width=MW*3;mmCv.height=MH*3;
const mctx=mmCv.getContext('2d');let mmT=0;
function updateMini(){
  mctx.clearRect(0,0,mmCv.width,mmCv.height);
  for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){
    if(!seen[ty*MW+tx])continue;
    const t=map[ty*MW+tx];
    if(t===0)continue;
    mctx.fillStyle=t===2?'#ffd166':'#454060';
    mctx.fillRect(tx*3,ty*3,3,3);
  }
  if(merchant){const mx=Math.floor(merchant.x/TS),my=Math.floor(merchant.y/TS);
    if(mx>=0&&my>=0&&mx<MW&&my<MH&&seen[my*MW+mx]){mctx.fillStyle='#63c96e';mctx.fillRect(mx*3,my*3,3,3);}}
}
function drawMini(){
  const w=mmCv.width,x=view.w-w-12,y=62;
  ctx.globalAlpha=.92;ctx.drawImage(mmCv,x,y);
  ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(224,168,60,.4)';ctx.lineWidth=1;ctx.strokeRect(x-.5,y-.5,w+1,mmCv.height+1);
  ctx.fillStyle='#fff';ctx.fillRect(x+player.x/TS*3-1.5,y+player.y/TS*3-1.5,3,3);
}
let radSprite=null;
function lightSprite(){
  if(radSprite)return radSprite;
  const S=128;radSprite=document.createElement('canvas');radSprite.width=radSprite.height=S;
  const g=radSprite.getContext('2d');
  const grd=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);
  grd.addColorStop(0,'rgba(0,0,0,1)');
  grd.addColorStop(.45,'rgba(0,0,0,.8)');
  grd.addColorStop(.75,'rgba(0,0,0,.45)');
  grd.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=grd;g.fillRect(0,0,S,S);
  return radSprite;
}
function drawLight(){
  const lw=lightCv.width,lh=lightCv.height;
  lctx.setTransform(1,0,0,1,0,0);
  lctx.globalCompositeOperation='source-over';
  lctx.clearRect(0,0,lw,lh);
  lctx.fillStyle='rgba(4,2,10,.72)';lctx.fillRect(0,0,lw,lh);
  lctx.globalCompositeOperation='destination-out';
  const spr=lightSprite();
  const hole=(x,y,r)=>{x*=LIGHT_SCALE;y*=LIGHT_SCALE;r*=LIGHT_SCALE;
    lctx.drawImage(spr,x-r,y-r,r*2,r*2);};
  hole(player.x-cam.x,player.y-cam.y,300);
  for(const t of torches){
    const sx=t.x-cam.x,sy=t.y-cam.y;
    if(sx<-120||sy<-120||sx>view.w+120||sy>view.h+120)continue;
    if(litXY(t.x,t.y))hole(sx,sy,120+Math.sin(vt*9+t.f)*8);
  }
  ctx.drawImage(lightCv,0,0,view.w,view.h);
}
const inView=(x,y,m)=>x>cam.x-m&&x<cam.x+view.w+m&&y>cam.y-m&&y<cam.y+view.h+m;
function drawWorld(){
  ctx.fillStyle='#060510';ctx.fillRect(0,0,view.w,view.h);
  const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
  ctx.save();ctx.translate(-cam.x+sx,-cam.y+sy);
  drawTiles();
  for(const t of torches)if(seenXY(t.x,t.y)&&inView(t.x,t.y,120))drawTorch(t);
  for(const tr of traps)if(seenXY(tr.x,tr.y)&&inView(tr.x,tr.y,60))drawTrap(tr);
  for(const pl of plates)if(seenXY(pl.x,pl.y)&&inView(pl.x,pl.y,60))drawPlate(pl);
  for(const c of chests)if((biome==='overworld'||seenXY(c.x,c.y))&&inView(c.x,c.y,90))drawChest(c);
  if(biome==='overworld'){for(const s of shrines)if(inView(s.x,s.y,90))drawShrine(s);
    for(const n of npcs)if(inView(n.x,n.y,90))drawNPC(n);}
  else if(inView(merchant.x,merchant.y,110))drawMerchant();
  for(const d of drops)if(seenXY(d.x,d.y)&&inView(d.x,d.y,60))drawDrop(d);
  // moedas
  for(const c of coins){
    if(!seenXY(c.x,c.y)||!inView(c.x,c.y,40))continue;
    ctx.save();ctx.translate(c.x,c.y);ctx.scale(Math.abs(Math.sin(vt*5+c.x)),1);
    ctx.fillStyle='#c9922a';ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();
    ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,0,3.4,0,TAU);ctx.fill();
    ctx.restore();
  }
  for(const e of enemies)if(inView(e.x,e.y,140))drawEnemy(e);
  drawPlayer();
  drawSwings();
  // projéteis
  for(const p of projs){
    if(!seenXY(p.x,p.y)||!inView(p.x,p.y,60))continue;
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='rgba(199,125,255,.3)';ctx.beginPath();ctx.arc(p.x,p.y,11,0,TAU);ctx.fill();
    ctx.fillStyle='#c77dff';ctx.beginPath();ctx.arc(p.x,p.y,5,0,TAU);ctx.fill();
    ctx.restore();
  }
  // magias do jogador
  for(const s of spells){
    if(!seenXY(s.x,s.y)||!inView(s.x,s.y,60))continue;
    ctx.save();ctx.globalCompositeOperation='lighter';
    if(s.kind==='fire'){
      ctx.fillStyle='rgba(255,122,46,.35)';ctx.beginPath();ctx.arc(s.x,s.y,14,0,TAU);ctx.fill();
      ctx.fillStyle='#ff7a2e';ctx.beginPath();ctx.arc(s.x,s.y,7,0,TAU);ctx.fill();
      ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(s.x,s.y,3.5,0,TAU);ctx.fill();
    }else{
      ctx.strokeStyle='#8fd0ff';ctx.lineWidth=3;ctx.beginPath();
      ctx.moveTo(s.x-s.vx*.02,s.y-s.vy*.02);ctx.lineTo(s.x,s.y);ctx.stroke();
      ctx.fillStyle='#dbefff';ctx.beginPath();ctx.arc(s.x,s.y,5,0,TAU);ctx.fill();
    }
    ctx.restore();
  }
  // partículas (com culling)
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const p of parts){if(!inView(p.x,p.y,24))continue;ctx.globalAlpha=Math.max(p.life/p.max,0);ctx.fillStyle=p.col;
    ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);}
  ctx.restore();
  // textos (fonte só muda quando o tamanho muda)
  ctx.textAlign='center';let _lf='';
  for(const t of texts){if(!inView(t.x,t.y,80))continue;ctx.globalAlpha=clamp(t.life/t.max,0,1);ctx.fillStyle=t.col;
    const f='bold '+t.size+'px '+FONT;if(f!==_lf){ctx.font=f;_lf=f;}ctx.fillText(t.txt,t.x,t.y);}
  ctx.globalAlpha=1;
  ctx.restore();
  if(biome==='dungeon')drawLight(); // Valverde é à luz do dia
  drawMotes();
  drawVignette();
  drawCombo();
  drawMini();
}
/* poeira/brasas flutuantes no ar da masmorra (barato: sem alocação) */
function drawMotes(){
  if(biome!=='dungeon')return;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ffd97a';
  for(let i=0;i<16;i++){
    const x=((i*137.5+vt*9+(i%3)*40)%(view.w+40))-20;
    const y=((i*89.3+Math.sin(vt*.5+i*1.7)*22+vt*5+(i%4)*70)%(view.h+40))-20;
    ctx.globalAlpha=.05+.045*(1+Math.sin(vt*2+i*1.3));
    ctx.fillRect(x,y,2,2);
  }
  ctx.restore();ctx.globalAlpha=1;
}
/* vinheta em cache (gerada só quando a tela muda) + alerta de HP baixo */
let vigCv=null,vigW=0,vigH=0;
function drawVignette(){
  if(!vigCv)vigCv=document.createElement('canvas');
  if(vigW!==view.w||vigH!==view.h){
    vigW=view.w;vigH=view.h;vigCv.width=Math.max(1,vigW);vigCv.height=Math.max(1,vigH);
    const g=vigCv.getContext('2d'),cx=vigW/2,cy=vigH/2,r=Math.hypot(cx,cy);
    const grd=g.createRadialGradient(cx,cy,r*.5,cx,cy,r);
    grd.addColorStop(0,'rgba(0,0,0,0)');
    grd.addColorStop(.72,'rgba(0,0,0,.16)');
    grd.addColorStop(1,'rgba(0,0,0,.5)');
    g.fillStyle=grd;g.fillRect(0,0,vigW,vigH);
  }
  ctx.drawImage(vigCv,0,0,view.w,view.h);
  const hpf=player.hp/stats.maxhp;
  if(hpf<.32){
    const a=(.16+.13*Math.sin(vt*7))*(1-hpf/.32);
    ctx.fillStyle='rgba(150,22,22,'+a.toFixed(3)+')';ctx.fillRect(0,0,view.w,view.h);
  }
}
/* contador de combo na tela */
function drawCombo(){
  if(combo<2||comboT<=0)return;
  const a=clamp(comboT/1.2,0,1);
  ctx.save();ctx.textAlign='center';ctx.globalAlpha=a;
  ctx.font='bold 20px '+FONT;
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillText('COMBO ×'+combo,view.w/2+1,73);
  ctx.fillStyle=combo>=6?'#ff7a2e':'#ffd97a';ctx.fillText('COMBO ×'+combo,view.w/2,72);
  ctx.restore();ctx.globalAlpha=1;
}
/* menu: brasas */
let embers=[];
function drawMenu(dt){
  ctx.fillStyle='#0a0910';ctx.fillRect(0,0,view.w,view.h);
  if(embers.length<50&&Math.random()<.3)
    embers.push({x:Math.random()*view.w,y:view.h+10,vy:rnd(-30,-80),vx:rnd(-10,10),s:rnd(1,3),a:rnd(.2,.7),ph:Math.random()*7});
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=embers.length-1;i>=0;i--){
    const e=embers[i];e.x+=e.vx*dt+Math.sin(vt*2+e.ph)*.4;e.y+=e.vy*dt;e.a-=dt*.06;
    if(e.y<-10||e.a<=0){embers.splice(i,1);continue;}
    ctx.globalAlpha=e.a;ctx.fillStyle='#e0a83c';ctx.fillRect(e.x,e.y,e.s,e.s);
  }
  ctx.restore();ctx.globalAlpha=1;
}
/* HUD: atualiza o DOM ~12x/s e só quando o valor muda (evita layout thrash) */
let hudAcc=1,hudC={};
function hs(id,p,v){const k=id+':'+p;if(hudC[k]===v)return;hudC[k]=v;const el=$(id);if(el&&el.style)el.style[p]=v;}
function ht(id,v){const k=id+':t';if(hudC[k]===v)return;hudC[k]=v;const el=$(id);if(el)el.textContent=v;}
function drawHUD(dt){
  hudAcc+=(dt||0);
  if(hudAcc<.08)return;hudAcc=0;
  const P=player;
  hs('hpFill','width',clamp(P.hp/stats.maxhp*100,0,100)+'%');
  ht('hpTxt',Math.ceil(P.hp)+' / '+Math.round(stats.maxhp));
  const mpv=P.mp==null?stats.maxmp:P.mp;
  hs('mpFill','width',clamp(mpv/stats.maxmp*100,0,100)+'%');
  const cd=(fireCD>0||boltCD>0)?(' · 🔥'+(fireCD>0?fireCD.toFixed(1):'ok')+' ⚡'+(boltCD>0?boltCD.toFixed(1):'ok')):(isTouch?'':' · F 🔥 / R ⚡');
  ht('mpTxt',Math.floor(mpv)+' / '+Math.round(stats.maxmp)+cd);
  hs('xpFill','width',clamp(P.xp/P.xpNext*100,0,100)+'%');
  ht('lvlTxt',(lang==='en'?'LV ':'NV ')+P.level+'  ·  '+(lang==='en'?'DMG ':'DANO ')+stats.dmg+'  ·  DEF '+stats.def);
  ht('floorTxt',biome==='overworld'?'VALVERDE':T('floor')+floorNum);
  ht('goldTxt',''+goldRun);
  ht('killTxt',''+kills);
  ht('potTxt',potions+(potCD>0?' ('+potCD.toFixed(1)+'s)':''));
  const pc=$('potCD');if(pc&&pc.style)pc.style.display=potCD>0?'block':'none';
  const showBoss=!!(bossRef&&bossRef.waked);
  $('bossWrap').classList.toggle('hidden',!showBoss);
  if(showBoss)hs('bossFill','width',clamp(bossRef.hp/bossRef.maxhp*100,0,100)+'%');
}

