/* ================= BOOT — UMBRA RPG ================= */
function continueGame(){
  initAudio();
  if(!loadSave()){startGame();return;}
  hideAll();show($('hud'));renderQuest();applyLang();state='play';
  showBanner(biome==='overworld'?'VALVERDE':(lang==='en'?'FLOOR ':'ANDAR ')+floorNum);
}
$('btnIntroNext').onclick=e=>{
  e.currentTarget.blur();initAudio();
  if(introIdx<INTRO.length-1){introIdx++;renderIntro();}
  else{hide(ovIntro);state='play';autosave();}
};
$('dialog').addEventListener('pointerdown',e=>{e.preventDefault();advanceDialog();});
$('btnPlay').textContent=lang==='en'?'⚔ NEW ADVENTURE':'⚔ NOVA AVENTURA';
if(hasSave())$('btnContinue').classList.remove('hidden');
