/* =================== GERAÇÃO DA MASMORRA =================== */

const isWall=(tx,ty)=>tx<0||ty<0||tx>=MW||ty>=MH?true:map[ty*MW+tx]===0;
const isPit=(tx,ty)=>(tx<0||ty<0||tx>=MW||ty>=MH)?false:map[ty*MW+tx]===3;
/* Bioma por profundidade: 1-3 cripta, 4+ caverna glacial (gela e escorrega) */
const isFrost=()=>biome==='dungeon'&&floorNum>=4;
function doorAt(tx,ty){for(const d of doors)if(!d.open&&d.tx===tx&&d.ty===ty)return d;return null;}
function blocked(x,y,r,allowPit){
  const x0=Math.floor((x-r)/TS),x1=Math.floor((x+r)/TS),y0=Math.floor((y-r)/TS),y1=Math.floor((y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(isWall(tx,ty))return true;
    if(doorAt(tx,ty))return true;
    if(!allowPit&&isPit(tx,ty))return true;
  }
  return false;
}
function tryMove(e,dx,dy,allowPit){
  if(dx&&!blocked(e.x+dx,e.y,e.cr,allowPit))e.x+=dx;
  if(dy&&!blocked(e.x,e.y+dy,e.cr,allowPit))e.y+=dy;
}
function losClear(x0,y0,x1,y1){
  let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy,x=x0,y=y0;
  while(true){
    if(!(x===x0&&y===y0)&&!(x===x1&&y===y1)&&map[y*MW+x]===0)return false;
    if(x===x1&&y===y1)return true;
    const e2=2*err;
    if(e2>-dy){err-=dy;x+=sx;}
    if(e2<dx){err+=dx;y+=sy;}
  }
}
function updateFOV(){
  litNow.fill(0);
  const ptx=Math.floor(player.x/TS),pty=Math.floor(player.y/TS),R=8;
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
    if(dx*dx+dy*dy>R*R)continue;
    const tx=ptx+dx,ty=pty+dy;
    if(tx<0||ty<0||tx>=MW||ty>=MH)continue;
    if(losClear(ptx,pty,tx,ty)){const i=ty*MW+tx;
      if(!seen[i]){seen[i]=1;fctx.clearRect(tx,ty,1,1);} // revela na névoa
      litNow[i]=1;}
  }
}
const litXY=(x,y)=>!!litNow[Math.floor(y/TS)*MW+Math.floor(x/TS)];
const seenXY=(x,y)=>!!seen[Math.floor(y/TS)*MW+Math.floor(x/TS)];

const POOLS=f=>{const p=['slime','slime','bat'];if(f>=2)p.push('skeleton','skeleton','wasp');
  if(f>=3)p.push('cultist','ghoul');if(f>=4)p.push('skeleton','golem','shaman');if(f>=6)p.push('golem','cultist','wasp','shaman');return p;};
function mkEnemy(type,x,y){
  const f=Math.max(1,floorNum),hm=1+(f-1)*.38,dm=1+(f-1)*.22,xm=1+(f-1)*.25;
  const b={slime:{r:12,hp:16,spd:54,dmg:8,xp:6,col:'#58c470'},bat:{r:9,hp:12,spd:118,dmg:6,xp:7,col:'#9b7fd4'},
    skeleton:{r:12,hp:30,spd:74,dmg:12,xp:11,col:'#d8d3c8'},cultist:{r:11,hp:20,spd:60,dmg:9,xp:13,col:'#8a4fd0'},
    golem:{r:20,hp:85,spd:38,dmg:18,xp:22,col:'#8a8296'},
    wasp:{r:10,hp:45,spd:130,dmg:10,xp:14,col:'#e0c53c'},
    ghoul:{r:11,hp:35,spd:110,dmg:30,xp:12,col:'#7a8a3a'},
    shaman:{r:11,hp:70,spd:75,dmg:8,xp:20,col:'#4caf6d'}}[type];
  return{type,x,y,r:b.r,cr:b.r*.75,hp:Math.round(b.hp*hm),maxhp:Math.round(b.hp*hm),spd:b.spd,dmg:Math.round(b.dmg*dm),
    xp:Math.round(b.xp*xm),col:b.col,seed:Math.random()*7,waked:false,flash:0,kx:0,ky:0,shootT:rnd(.5,1.6),dead:false,
    fuse:0,healT:2,rasT:3,fly:type==='wasp'};
}
function roomPos(r){return{x:(r.x+1+Math.random()*(r.w-2))*TS+TS/2,y:(r.y+1+Math.random()*(r.h-2))*TS+TS/2};}
function genLevel(){
  biome='dungeon';bossDown=false;
  map=new Uint8Array(MW*MH);seen=new Uint8Array(MW*MH);litNow=new Uint8Array(MW*MH);
  rooms=[];torches=[];chests=[];enemies=[];coins=[];drops=[];projs=[];swings=[];spells=[];bossRef=null;
  npcs=[];shrines=[];
  parts=parts||[];texts=texts||[];
  for(let t=0;t<220&&rooms.length<9;t++){
    const w=4+(Math.random()*5|0),h=4+(Math.random()*5|0);
    const x=2+(Math.random()*(MW-w-4)|0),y=2+(Math.random()*(MH-h-4)|0);
    let ok=true;
    for(const r of rooms)if(x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y){ok=false;break;}
    if(!ok)continue;
    rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)});
  }
  for(const r of rooms)for(let yy=r.y;yy<r.y+r.h;yy++)for(let xx=r.x;xx<r.x+r.w;xx++)map[yy*MW+xx]=1;
  const carve=(x,y)=>{if(x>0&&y>0&&x<MW-1&&y<MH-1)map[y*MW+x]=1;};
  for(let i=1;i<rooms.length;i++){
    let{cx,cy}=rooms[i];const a=rooms[i-1];
    const gx=()=>{while(cx!==a.cx){carve(cx,cy);carve(cx,cy+1);cx+=cx<a.cx?1:-1;}};
    const gy=()=>{while(cy!==a.cy){carve(cx,cy);carve(cx+1,cy);cy+=cy<a.cy?1:-1;}};
    if(Math.random()<.5){gx();gy();}else{gy();gx();}
  }
  // escada na sala mais distante
  let sd=rooms[0],best=-1;
  for(const r of rooms){const d=(r.cx-rooms[0].cx)**2+(r.cy-rooms[0].cy)**2;if(d>best){best=d;sd=r;}}
  map[sd.cy*MW+sd.cx]=2;
  stairs={x:sd.cx*TS+TS/2,y:sd.cy*TS+TS/2};
  // tochas
  for(const r of rooms){
    const per=[];
    for(let yy=r.y;yy<r.y+r.h;yy++)for(let xx=r.x;xx<r.x+r.w;xx++)
      if(isWall(xx,yy-1)||isWall(xx,yy+1)||isWall(xx-1,yy)||isWall(xx+1,yy))per.push([xx,yy]);
    const n=2+(Math.random()*3|0);
    for(let i=0;i<n&&per.length;i++){const p=per.splice(Math.random()*per.length|0,1)[0];
      torches.push({x:p[0]*TS+TS/2,y:p[1]*TS+TS/2,f:Math.random()*7});}
  }
  // baús
  const cand=rooms.slice(1);
  for(let i=0;i<2&&cand.length;i++){const r=cand.splice(Math.random()*cand.length|0,1)[0];
    chests.push({x:r.cx*TS+TS/2,y:(r.cy+1)*TS+TS/2,open:false});}
  // ESPADA DO AMANHECER: baú dourado no Andar 2 (gating do Guardião)
  if(floorNum===2&&!flags.dawnblade&&cand.length){
    const r=cand.splice(Math.random()*cand.length|0,1)[0];
    chests.push({x:r.cx*TS+TS/2,y:(r.cy+1)*TS+TS/2,open:false,dawn:true});
  }
  traps=[];doors=[];plates=[];
  // cofre trancado: corredor + porta + placa + baú + guardas (Sala 3 do especialista)
  if(rooms.length>2){
    const vr=rooms[1+((Math.random()*(rooms.length-1))|0)];
    const ox=vr.x+vr.w,oy=vr.cy;
    if(vr!==rooms[0]&&ox+6<MW-1&&oy-1>1&&oy+1<MH-1){
      for(let i=0;i<4;i++)map[oy*MW+ox+i]=1;
      for(let yy=oy-1;yy<=oy+1;yy++)for(let xx=ox+4;xx<=ox+6;xx++)map[yy*MW+xx]=1;
      map[oy*MW+ox+3]=4;doors.push({tx:ox+3,ty:oy,open:false});
      plates.push({x:(ox+1)*TS+TS/2,y:oy*TS+TS/2,door:doors[doors.length-1],on:false});
      chests.push({x:(ox+5)*TS+TS/2,y:oy*TS+TS/2,open:false,vault:true});
      enemies.push(mkEnemy('skeleton',(ox+5)*TS+TS/2,(oy-1)*TS+TS/2));
      enemies.push(mkEnemy('skeleton',(ox+5)*TS+TS/2,(oy+1)*TS+TS/2));
    }
  }
  // armadilhas: espinhos no chão + dardos nas paredes
  {
    const sx=(rooms[0].cx)*TS,sy=(rooms[0].cy)*TS;
    let placed=0,guard=0;
    while(placed<4&&guard++<300){
      const tx=2+(Math.random()*(MW-4)|0),ty=2+(Math.random()*(MH-4)|0);
      if(map[ty*MW+tx]!==1)continue;
      if(Math.hypot(tx*TS-sx,ty*TS-sy)<5*TS)continue;
      traps.push({kind:'spike',x:tx*TS+TS/2,y:ty*TS+TS/2,t:Math.random()*3});placed++;
    }
    placed=0;guard=0;
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    while(placed<2&&guard++<300){
      const tx=2+(Math.random()*(MW-4)|0),ty=2+(Math.random()*(MH-4)|0);
      if(map[ty*MW+tx]!==1)continue;
      const opts=dirs.filter(d=>isWall(tx-d[0],ty-d[1]));
      if(!opts.length)continue;
      const d=opts[(Math.random()*opts.length)|0];
      traps.push({kind:'dart',x:(tx-d[0])*TS+TS/2,y:(ty-d[1])*TS+TS/2,dx:d[0],dy:d[1],cd:1});placed++;
    }
  }
  // inimigos
  const pool=POOLS(floorNum),isBoss=floorNum%3===0;
  for(const r of rooms.slice(1)){
    const n=Math.min(6,2+(floorNum/2|0)+(Math.random()*3|0));
    for(let i=0;i<n&&enemies.length<46;i++){const p=roomPos(r);enemies.push(mkEnemy(pool[Math.random()*pool.length|0],p.x,p.y));}
  }
  if(isBoss){
    const e=mkEnemy('skeleton',stairs.x,stairs.y+TS*2.5);
    Object.assign(e,{type:'boss',boss:true,r:34,cr:28,hp:Math.round(320*hm2()),maxhp:e.hp,spd:56,dmg:Math.round(22*(1+(floorNum-1)*.22)),
      xp:Math.round(150*(1+(floorNum-1)*.25)),col:'#c0392b',waked:false,st:'idle',stT:0,cdRing:2.5,cdDash:3,ang:0,vx:0,vy:0});
    e.maxhp=e.hp;enemies.push(e);bossRef=e;
  }
  // mercador + jogador
  const r0=rooms[0];
  merchant={x:(r0.cx-2)*TS+TS/2,y:r0.cy*TS+TS/2};
  player.x=(r0.cx+1)*TS+TS/2;player.y=r0.cy*TS+TS/2;
  cam.x=player.x-view.w/2;cam.y=player.y-view.h/2;
  rebuildFog();updateFOV();markTilesDirty();
}
function hm2(){return(1+(floorNum-1)*.38)*(1+floorNum*.15);}
function genShop(){
  shopOffers=[{kind:'potion',name:'Poção de Cura',stat:'🧪 Cura 45% ao usar',price:16+floorNum*3,ic:'🧪'}];
  for(let i=0;i<2;i++){const it=genItem(floorNum);
    shopOffers.push({kind:'item',item:it,name:it.name,stat:itemStat(it),price:Math.round(it.value*1.6),ic:RICON[it.slot]});}
}

