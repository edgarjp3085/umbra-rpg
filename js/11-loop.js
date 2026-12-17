/* =================== LOOP =================== */

let last=0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;frame++;
  if(document.hidden)return; // pausa de render quando a aba está oculta
  vtVisual+=dt; // visuais de menu sempre animam (itch.io friendly)
  if(state==='play'){
    mouse.wx=mouse.x+cam.x;mouse.wy=mouse.y+cam.y;
    pollPad();
    update(dt);
    mmT-=dt;if(mmT<=0){mmT=.55;updateMini();}
  }else if(state==='descend'){vt+=dt;}
  else if(state==='menu'){vt+=dt;drawMenu(dt);}
  if(!optShake)shake=0;
  shake=Math.max(0,shake-40*dt);
  if(state!=='menu'&&player){drawWorld();drawHUD(dt);}
}
player=newPlayer(); // evita null no primeiro frame
bindSettings();applyLang();updateBestLine();
requestAnimationFrame(loop);
