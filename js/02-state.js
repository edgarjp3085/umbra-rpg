/* =================== ESTADO =================== */

let state='menu';
let map,seen,litNow,rooms,stairs,torches,chests,merchant;
let enemies,coins,drops,projs,parts,texts,swings;
let traps=[],doors=[],plates=[];
let floorNum=1,runTime=0,kills=0,goldRun=0,potions=1;
let bossRef=null,cam={x:0,y:0},shake=0;
let levelQueue=0,frame=0,vt=0,vtVisual=0,coinTxtT=0;
let combo=0,comboT=0,comboBest=0;
let potCD=0,dashCD=0,dashT=0,dashDX=0,dashDY=1,nearStairs=false,nearChest=null,hintStep=0;
let fireCD=0,boltCD=0,castFlash=0;
let spells=[];
let lastFovTX=-999,lastFovTY=-999;
let bag=[],equipped={weapon:null,armor:null,trinket:null};
let shopOffers=[],nearShop=false,selIdx=-1;
let pStr=0,pVit=0,pAgi=0,pLuk=0;
let stats={dmg:0,spd:175,maxhp:100,maxmp:40,mregen:2.5,def:0,crit:.05,regen:0,atkMul:1};
let player=null;
const nextXp=l=>Math.round(16+l*13+l*l*1.1);

function newPlayer(){return{x:0,y:0,vx:0,vy:0,r:13,cr:10,hp:100,mp:40,inv:0,flash:0,walkT:0,stepT:0,atkCD:0,lastDir:0,face:1,dir:'down',level:1,xp:0,xpNext:nextXp(1)};}
function calcStats(){
  const w=equipped.weapon,a=equipped.armor,t=equipped.trinket;
  stats.dmg=6+player.level+pStr*2+(w?w.dmg:0)+(t&&t.b==='dmg'?t.v:0);
  stats.spd=175*(1+pAgi*.06)*(1+(t&&t.b==='spd'?t.v/100:0));
  stats.maxhp=100+player.level*4+pVit*20+(t&&t.b==='hp'?t.v:0);
  stats.maxmp=40+player.level*6+pVit*4+(t&&t.b==='hp'?Math.round(t.v/2):0);
  stats.mregen=2.5+pLuk*.4;
  stats.def=a?a.def:0;
  stats.crit=.05+pLuk*.06+(t&&t.b==='crit'?t.v/100:0);
  stats.regen=t&&t.b==='regen'?t.v:0;
  stats.atkMul=Math.pow(.94,pAgi);
  player.hp=Math.min(player.hp,stats.maxhp);
  player.mp=Math.min(player.mp==null?stats.maxmp:player.mp,stats.maxmp);
}

