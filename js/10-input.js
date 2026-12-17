/* =================== ENTRADA =================== */

const keys={},mouse={x:0,y:0,wx:0,wy:0};
let attackHold=false,isTouch=false;
const joy={on:false,id:null,ox:0,oy:0,dx:0,dy:0};
function syncSettingsUI(){
  ['setSound','setSound2'].forEach(id=>{const el=$(id);if(el)el.checked=!muted;});
  ['setShake','setShake2'].forEach(id=>{const el=$(id);if(el)el.checked=optShake;});
  const d=$('setDmg');if(d)d.checked=optDmg;
  const f=$('setFlash');if(f)f.checked=optFlash;
  const v=$('volRange');if(v)v.value=Math.round(volLevel*100);
  const q=$('setQual');if(q)q.value=optQuality;
  $('btnMute').textContent=muted?'🔇':'🔊';
}
function bindSettings(){
  const s1=$('setSound'),s2=$('setSound2'),h1=$('setShake'),h2=$('setShake2'),d=$('setDmg');
  const apply=()=>{if(master)master.gain.value=muted?0:volLevel;saveOpts();syncSettingsUI();};
  if(s1)s1.onchange=e=>{muted=!e.target.checked;apply();};
  if(s2)s2.onchange=e=>{muted=!e.target.checked;apply();};
  if(h1)h1.onchange=e=>{optShake=e.target.checked;saveOpts();syncSettingsUI();};
  if(h2)h2.onchange=e=>{optShake=e.target.checked;saveOpts();syncSettingsUI();};
  if(d)d.onchange=e=>{optDmg=e.target.checked;saveOpts();};
  const f=$('setFlash');if(f)f.onchange=e=>{optFlash=e.target.checked;saveOpts();syncSettingsUI();};
  const q=$('setQual');if(q)q.onchange=e=>{optQuality=e.target.value;resize();saveOpts();syncSettingsUI();};
  const v=$('volRange');if(v)v.oninput=e=>{volLevel=(+e.target.value)/100;if(volLevel>0)muted=false;apply();};
  const lp=$('langPT'),le=$('langEN');
  if(lp)lp.onclick=()=>{lang='pt';applyLang();};
  if(le)le.onclick=()=>{lang='en';applyLang();};
  syncSettingsUI();
}
addEventListener('keydown',e=>{
  const k=(e.key||'').toLowerCase();keys[k]=true;
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
  if(k==='enter'&&state==='menu')startGame();
  if((k==='p'||k==='escape')&&!e.repeat){
    if(state==='inv')closeInv();else if(state==='shop')closeShop();else if(state==='levelup'){}else togglePause();
  }
  if(k==='m'&&!e.repeat)toggleMute();
  if(k==='v'&&!e.repeat)toggleFS();
  if(k==='i'&&!e.repeat){state==='inv'?closeInv():openInv();}
  if(k==='q'&&!e.repeat)usePotion();
  if(k==='e'&&!e.repeat){if(state==='dialog')advanceDialog();else doInteract();}
  if((k===' '||k==='enter')&&state==='dialog'&&!e.repeat)advanceDialog();
  if(k==='f'&&!e.repeat)castFire();
  if(k==='r'&&!e.repeat)castBolt();
  if(k==='shift'&&!e.repeat)doDash();
  if(k===' '&&state==='play'&&!e.repeat)doAttack(player.lastDir);
});
addEventListener('keyup',e=>{keys[(e.key||'').toLowerCase()]=false;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.act=true;mouse.t=0;});
cv.addEventListener('mousedown',e=>{if(e.button===0){attackHold=true;initAudio();}else if(e.button===2){initAudio();castFire();}});
addEventListener('mouseup',()=>{attackHold=false;});
/* joystick visual para itch.io mobile */
function showJoy(x,y){const b=$('joyBase');b.style.display='block';b.style.left=(x-55)+'px';b.style.top=(y-55)+'px';}
function moveJoy(){const s=$('joyStick');s.style.transform='translate(calc(-50% + '+joy.dx+'px),calc(-50% + '+joy.dy+'px))';}
function hideJoy(){$('joyBase').style.display='none';}
cv.addEventListener('touchstart',e=>{
  e.preventDefault();initAudio();
  if(!document.body.classList.contains('touch')){document.body.classList.add('touch');isTouch=true;}
  const t=e.changedTouches[0];
  if(!joy.on){joy.on=true;joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.dx=0;joy.dy=0;showJoy(t.clientX,t.clientY);}
},{passive:false});
cv.addEventListener('touchmove',e=>{
  e.preventDefault();
  for(const t of e.changedTouches)if(t.identifier===joy.id){
    let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const d=Math.hypot(dx,dy),m=50;
    if(d>m){dx=dx/d*m;dy=dy/d*m;}joy.dx=dx;joy.dy=dy;moveJoy();}
},{passive:false});
const endT=e=>{for(const t of e.changedTouches)if(t.identifier===joy.id){joy.on=false;joy.dx=0;joy.dy=0;hideJoy();}};
cv.addEventListener('touchend',endT);cv.addEventListener('touchcancel',endT);
/* botões touch */
const bindHold=(id,fn)=>{const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true);});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>fn(false)));};
bindHold('btnAtk',v=>{attackHold=v;if(v)initAudio();});
 $('btnPot').addEventListener('pointerdown',e=>{e.preventDefault();usePotion();});
 $('btnFire').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();castFire();});
 $('btnBolt').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();castBolt();});
 $('btnShopT').addEventListener('pointerdown',e=>{e.preventDefault();doInteract();});
 $('btnDash').addEventListener('pointerdown',e=>{e.preventDefault();doDash();});
 $('btnBag').onclick=e=>{state==='inv'?closeInv():openInv();e.currentTarget.blur();};
 $('btnMute').onclick=e=>{toggleMute();e.currentTarget.blur();};
 $('btnFS').onclick=e=>{toggleFS();e.currentTarget.blur();};
 $('btnPlay').onclick=e=>{e.currentTarget.blur();startGame();};
 $('btnContinue').onclick=e=>{e.currentTarget.blur();continueGame();};
 $('btnRetry').onclick=e=>{e.currentTarget.blur();respawn();};
 $('btnMenu2').onclick=e=>{e.currentTarget.blur();toMenu();};
 $('btnResume').onclick=e=>{e.currentTarget.blur();togglePause();};
 $('btnQuit').onclick=e=>{e.currentTarget.blur();toMenu();};
 $('btnInvClose').onclick=e=>{e.currentTarget.blur();closeInv();};
 $('btnShopClose').onclick=e=>{e.currentTarget.blur();closeShop();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause();});

/* gamepad itch.io: XInput padrão */
let padAtk=false,padDash=false,padInt=false,padPot=false;
function pollPad(){
  try{
    const pads=navigator.getGamepads?navigator.getGamepads():[];
    const g=pads&&pads[0];if(!g)return;
    const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed);
    if(state==='dialog'){if(b(0)&&!pollPad._d){pollPad._d=true;advanceDialog();}else if(!b(0))pollPad._d=false;return;}
    if(state!=='play')return;
    const dz=v=>Math.abs(v)>.25?v:0;
    const ax=dz(g.axes[0]||0),ay=dz(g.axes[1]||0);
    if(ax||ay){tryMove(player,ax*stats.spd*.016,ay*stats.spd*.016);
      if(Math.hypot(ax,ay)>.3){player.lastDir=Math.atan2(ay,ax);
        if(Math.abs(ax)>Math.abs(ay)){player.dir=ax>0?'right':'left';player.face=ax>0?1:-1;}
        else player.dir=ay>0?'down':'up';}}
    if(b(0)||b(2)){if(!padAtk){const e=nearestEnemy(170);doAttack(e?Math.atan2(e.y-player.y,e.x-player.x):player.lastDir);}padAtk=true;}else padAtk=false;
    if(b(1)&&!padDash){doDash();padDash=true;}else if(!b(1))padDash=false;
    if(b(3)&&!padPot){usePotion();padPot=true;}else if(!b(3))padPot=false;
    if(b(4)&&!pollPad._f){pollPad._f=true;castFire();}else if(!b(4))pollPad._f=false;
    if(b(7)&&!pollPad._b){pollPad._b=true;castBolt();}else if(!b(7))pollPad._b=false;
    if(b(5)&&!padInt){doInteract();padInt=true;}else if(!b(5))padInt=false;
    if(b(9)&&!pollPad._s){pollPad._s=true;togglePause();}else if(!b(9))pollPad._s=false;
  }catch(e){}
}
function nearestEnemy(r){
  let best=null,bd=1e9;
  for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<r&&d<bd){bd=d;best=e;}}
  return best;
}
