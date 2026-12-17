/* ================= OVERWORLD Valverde (grama + árvores, estilo Zelda) =================
   Biomas: 'overworld' (Valverde) | 'dungeon' (masmorra).
   Tiles: 0 parede/árvore · 1 chão · 2 escada/portal · 3 fosso (só dash + Botas do Vento)
*/
let biome='dungeon';
let npcs=[],shrines=[],bossDown=false;

function tileAt(tx,ty){
  if(tx<0||ty<0||tx>=MW||ty>=MH)return 0;
  return map[ty*MW+tx];
}
function genOverworld(){
  biome='overworld';
  map=new Uint8Array(MW*MH);seen=new Uint8Array(MW*MH);litNow=new Uint8Array(MW*MH);
  rooms=[];torches=[];chests=[];enemies=[];coins=[];drops=[];projs=[];swings=[];spells=[];
  traps=[];doors=[];plates=[];
  bossRef=null;npcs=[];shrines=[];
  // base de grama
  for(let i=0;i<MW*MH;i++)map[i]=1;
  // bordas: floresta fechada
  for(let x=0;x<MW;x++){map[x]=0;map[(MH-1)*MW+x]=0;}
  for(let y=0;y<MH;y++){map[y*MW]=0;map[y*MW+MW-1]=0;}
  const rect=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)map[y*MW+x]=v;};
  // casas da vila (paredes) — colisão igual ao desenho (6-15 x 29-33):
  // antes só 2 blocos 3x3 eram sólidos e dava para atravessar a parede/telhado
  rect(6,29,15,33,0);
  // bosque a leste: mata fechada com clareira
  for(let y=27;y<=39;y++)for(let x=27;x<=39;x++){
    if(x>=31&&x<=35&&y>=31&&y<=35)continue;
    if(Math.random()<.82)map[y*MW+x]=0;
  }
  // árvores espalhadas (evita vila, bosque, entrada e faixa dos fossos)
  for(let i=0;i<70;i++){
    const x=2+(Math.random()*(MW-4)|0),y=2+(Math.random()*(MH-4)|0);
    if(x>=5&&x<=16&&y>=28&&y<=39)continue;
    if(x>=26&&x<=40&&y>=26&&y<=40)continue;
    if(y>=17&&y<=19)continue;
    if(x>=18&&x<=25&&y<=9)continue;
    if(Math.random()<.6)map[y*MW+x]=0;
  }
  // faixa de fossos separando norte (1 tile — atravessável com dash + botas)
  for(let x=4;x<=39;x++){if(map[18*MW+x]!==0)map[18*MW+x]=3;}
  // fossos avulsos no norte (obstáculos)
  rect(10,10,11,11,3);rect(30,12,31,13,3);
  // portal da masmorra ao norte
  map[5*MW+21]=2;map[5*MW+22]=2;
  stairs={x:21.5*TS,y:5*TS+TS/2};
  // santuários (salvar + curar)
  shrines=[{x:13.5*TS,y:37*TS},{x:24*TS,y:6*TS}];
  // baús: enferrujada (vila), botas (clareira do bosque)
  if(!flags.rusty)chests.push({x:7*TS+TS/2,y:37*TS+TS/2,open:false,rusty:true});
  if(!flags.boots)chests.push({x:33*TS+TS/2,y:33*TS+TS/2,open:false,boots:true});
  // NPCs
  npcs.push({id:'elder',name:(lang==='en'?'Elder Maren':'Ancião Maren'),x:10.5*TS,y:35*TS,seed:2});
  if(flags.sealed&&!flags.lyra)
    npcs.push({id:'lyra',name:'Lyra',x:11.5*TS,y:35*TS,seed:5});
  npcs.push({id:'bard',name:(lang==='en'?'Bard':'Bardo'),x:14.5*TS,y:37*TS,seed:7});
  // inimigos fracos ao norte (treino)
  const spots=[[15,8],[28,8],[20,12],[33,20],[9,22]];
  for(const s of spots){
    if(map[s[1]*MW+s[0]]!==1)continue;
    enemies.push(mkEnemy(Math.random()<.6?'slime':'bat',s[0]*TS+TS/2,s[1]*TS+TS/2));
  }
  merchant={x:-9999,y:-9999}; // sem mercador na superfície
  player.x=10.5*TS;player.y=38*TS;
  player.vx=0;player.vy=0;
  cam.x=player.x-view.w/2;cam.y=player.y-view.h/2;
  floorNum=0;
  seen.fill(1); // Valverde à luz do dia: sem névoa
  rebuildFog();
  updateFOV();
  markTilesDirty();
}
function returnToVillage(){
  state='descend';sfx.stairs();$('fade').classList.add('on');
  setTimeout(()=>{
    player.hp=stats.maxhp;player.mp=stats.maxmp;
    genOverworld();
    $('fade').classList.remove('on');
    showBanner(lang==='en'?'VALVERDE':'VALVERDE');
    state='play';autosave();
  },560);
}
function nearNPC(){
  for(const n of npcs){
    if(dist2(player.x,player.y,n.x,n.y)<44*44)return n;
  }
  return null;
}
function nearShrine(){
  for(const s of shrines){
    if(dist2(player.x,player.y,s.x,s.y)<44*44)return s;
  }
  return null;
}
/* ---------- desenho estilo Zelda SNES ---------- */
function drawTileOW(tx,ty,t,X,Y,h,g){
  g=g||ctx;
  if(t===1){
    g.fillStyle=(tx+ty)&1?'#5cab4e':'#55a247';g.fillRect(X,Y,TS,TS);
    if(h%7===0){g.fillStyle=h%2?'#fff':'#ffd97a';g.beginPath();g.arc(X+10+(h%20),Y+12+(h%18),2.2,0,TAU);g.fill();}
    if(h%5===0){g.strokeStyle='#3e7d34';g.lineWidth=2;g.beginPath();
      const gx=X+8+(h%26),gy=Y+10+(h%22);
      g.moveTo(gx,gy);g.lineTo(gx-3,gy-7);g.moveTo(gx+3,gy);g.lineTo(gx+5,gy-8);g.moveTo(gx+6,gy);g.lineTo(gx+7,gy-6);g.stroke();}
    if(h%11===0){g.fillStyle='#8a8a7a';g.fillRect(X+30-(h%12),Y+30-(h%10),5,4);}
  }else if(t===3){
    g.fillStyle='#4c8f41';g.fillRect(X,Y,TS,TS);
    g.fillStyle='#5a4028';g.beginPath();g.ellipse(X+TS/2,Y+TS/2,20,15,0,0,TAU);g.fill();
    g.fillStyle='#050308';g.beginPath();g.ellipse(X+TS/2,Y+TS/2,15,10,0,0,TAU);g.fill();
  }else if(t===2){
    g.fillStyle='#9a9a8a';g.fillRect(X,Y,TS,TS);
    g.fillStyle='#6e6e60';g.fillRect(X+4,Y+4,TS-8,TS-8);
    const gl=.6+.3*Math.sin(vt*4);
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=gl;
    g.fillStyle='#7ae0ff';g.beginPath();g.ellipse(X+TS/2,Y+TS/2,13,17,0,0,TAU);g.fill();
    g.restore();g.globalAlpha=1;
    g.fillStyle='#e8e4d8';g.fillRect(X+TS/2-2,Y+6,4,TS-12);
  }else{
    // casa da vila ou árvore
    if(tx>=6&&tx<=15&&ty>=29&&ty<=33){
      g.fillStyle='#5cab4e';g.fillRect(X,Y,TS,TS);
      g.fillStyle='#7a5a3a';g.fillRect(X+6,Y+14,TS-12,TS-14);
      g.fillStyle='#a8442e';
      g.beginPath();g.moveTo(X+2,Y+16);g.lineTo(X+TS/2,Y-2);g.lineTo(X+TS-2,Y+16);g.closePath();g.fill();
      g.fillStyle='#4a2c14';g.fillRect(X+TS/2-4,Y+22,8,12);
    }else{
      g.fillStyle='#4c8f41';g.fillRect(X,Y,TS,TS);
      g.fillStyle='#5a4028';g.fillRect(X+TS/2-3,Y+TS/2-2,6,16);
      g.fillStyle='#2e6e2a';
      g.beginPath();g.arc(X+TS/2-7,Y+TS/2-6,11,0,TAU);g.arc(X+TS/2+7,Y+TS/2-6,11,0,TAU);g.arc(X+TS/2,Y+TS/2-13,12,0,TAU);g.fill();
      g.fillStyle='#3e9c3f';
      g.beginPath();g.arc(X+TS/2-4,Y+TS/2-11,5,0,TAU);g.fill();
    }
  }
}
/* portal animado desenhado por cima do gramado em cache */
function drawPortalTile(X,Y){
  ctx.fillStyle='#9a9a8a';ctx.fillRect(X,Y,TS,TS);
  ctx.fillStyle='#6e6e60';ctx.fillRect(X+4,Y+4,TS-8,TS-8);
  const gl=.6+.3*Math.sin(vt*4);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=gl;
  ctx.fillStyle='#7ae0ff';ctx.beginPath();ctx.ellipse(X+TS/2,Y+TS/2,13,17,0,0,TAU);ctx.fill();
  ctx.restore();ctx.globalAlpha=1;
  ctx.fillStyle='#e8e4d8';ctx.fillRect(X+TS/2-2,Y+6,4,TS-12);
}
function drawNPC(n){
  shadow(n.x,n.y+12,11);
  const bob=Math.sin(vt*2+n.seed)*1.5;
  ctx.save();ctx.translate(n.x,n.y+bob*.4);
  if(n.id==='elder'){
    ctx.fillStyle='#3a3a5a';
    ctx.beginPath();ctx.moveTo(-10,13);ctx.quadraticCurveTo(-12,-8,0,-12);ctx.quadraticCurveTo(12,-8,10,13);ctx.closePath();ctx.fill();
    ctx.fillStyle='#d8b48f';ctx.beginPath();ctx.arc(0,-6,5,0,TAU);ctx.fill();
    ctx.fillStyle='#eee';ctx.fillRect(-5,-9,10,3); // barba/cabelo branco
    ctx.fillStyle='#1a1a2a';ctx.beginPath();ctx.arc(-1.8,-6,1,0,TAU);ctx.arc(1.8,-6,1,0,TAU);ctx.fill();
    ctx.fillStyle='#8a6a3a';ctx.fillRect(-1.5,0,3,12); // cajado
    ctx.fillStyle='#c77dff';ctx.beginPath();ctx.arc(0,-2,3,0,TAU);ctx.fill();
  }else if(n.id==='bard'){
    ctx.fillStyle='#3e6b4a'; // túnica verde
    ctx.beginPath();ctx.moveTo(-9,13);ctx.quadraticCurveTo(-10,-6,0,-10);ctx.quadraticCurveTo(10,-6,9,13);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f0c8a0';ctx.beginPath();ctx.arc(0,-5,5,0,TAU);ctx.fill();
    ctx.fillStyle='#6a4a1a';ctx.beginPath();ctx.arc(0,-8,5.5,Math.PI,0);ctx.fill(); // cabelo
    ctx.fillStyle='#1a1a2a';ctx.beginPath();ctx.arc(-1.8,-5,1,0,TAU);ctx.arc(1.8,-5,1,0,TAU);ctx.fill();
    // alaúde
    ctx.fillStyle='#8a5c30';ctx.beginPath();ctx.ellipse(7,4,4,5.5,.4,0,TAU);ctx.fill();
    ctx.fillStyle='#c9a227';ctx.fillRect(6,-6,1.6,12);
  }else{ // Lyra
    ctx.fillStyle='#7a3a5a';
    ctx.beginPath();ctx.moveTo(-9,13);ctx.quadraticCurveTo(-10,-6,0,-10);ctx.quadraticCurveTo(10,-6,9,13);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f0c8a0';ctx.beginPath();ctx.arc(0,-5,5,0,TAU);ctx.fill();
    ctx.fillStyle='#6a2a1a';ctx.beginPath();ctx.arc(0,-8,5.5,Math.PI,0);ctx.fill(); // cabelo
    ctx.fillStyle='#1a1a2a';ctx.beginPath();ctx.arc(-1.8,-5,1,0,TAU);ctx.arc(1.8,-5,1,0,TAU);ctx.fill();
    if(Math.sin(vt*3)>.6){ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,-14,2,0,TAU);ctx.fill();}
  }
  // marcador de interação
  ctx.fillStyle='#ffd97a';ctx.font='bold 13px '+FONT;ctx.textAlign='center';
  ctx.fillText(n.id==='bard'?'♪':'!',0,-20-Math.abs(Math.sin(vt*3))*3);
  ctx.restore();
}
function drawShrine(s){
  shadow(s.x,s.y+10,12);
  ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='#6e6e80';ctx.fillRect(-10,-2,20,14);
  ctx.fillStyle='#9a9ab0';ctx.fillRect(-7,-16,14,16);
  ctx.fillStyle='#ffd97a';ctx.font='bold 13px '+FONT;ctx.textAlign='center';
  ctx.fillText('✦',0,-4+Math.sin(vt*3)*1.5);
  const gl=.25+.1*Math.sin(vt*4);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=gl;
  ctx.fillStyle='#ffd97a';ctx.beginPath();ctx.arc(0,-4,16,0,TAU);ctx.fill();
  ctx.restore();
  ctx.restore();
}
