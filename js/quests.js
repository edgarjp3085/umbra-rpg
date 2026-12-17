/* ================= QUESTS — UMBRA RPG =================
   Cadeia principal: salvar Lyra.
   Flags de progressão que destravam o jogo:
   - flags.rusty    : Espada Enferrujada (dano base p/ sobreviver)
   - flags.boots    : Botas do Vento (dash atravessa fossos)
   - flags.dawnblade: Espada do Amanhecer (lendária: única que fere o Guardião)
*/
let questId='q_elder';
let flags={rusty:false,boots:false,dawnblade:false,metElder:false,entered:false,sealed:false,lyra:false,
  ch2:false,embers:0,dawnV2:false};

const QUESTS={
  q_elder:{ic:'🧙',pt:'Fale com o Ancião na vila',en:'Talk to the Elder in the village'},
  q_rusty:{ic:'🗡️',pt:'Abra o baú da vila e pegue a Espada Enferrujada',en:'Open the village chest and take the Rusty Sword'},
  q_boots:{ic:'🥾',pt:'Ache as Botas do Vento no Bosque (dash atravessa fossos)',en:'Find the Wind Boots in the Grove (dash crosses pits)'},
  q_enter:{ic:'🕳️',pt:'Atravesse os fossos e entre na masmorra',en:'Cross the pits and enter the dungeon'},
  q_dawn:{ic:'🌅',pt:'Ache a Espada do Amanhecer no Andar 2 (baú dourado)',en:'Find the Dawnblade on Floor 2 (golden chest)'},
  q_boss:{ic:'👹',pt:'Desça e destrua o Guardião (só a Amanhecer o fere)',en:'Descend and slay the Guardian (only Dawnblade harms it)'},
  q_lyra:{ic:'🌟',pt:'Libertada! Fale com Lyra',en:'Freed! Talk to Lyra'},
  q_free:{ic:'🕊️',pt:'Valverde está a salvo. A masmorra infinita o aguarda...',en:'Valverde is safe. The endless dungeon awaits...'},
  q_fever:{ic:'🤒',pt:'Lyra arde em febre — fale com Maren na praça',en:'Lyra burns with fever — talk to Maren in the plaza'},
  q_embers:{ic:'🔥',pt:'Reúna 3 Brasas da Aurora nos Guardiões (6F+)',en:'Gather 3 Dawn Embers from Guardians (6F+)'},
};
function questText(){const q=QUESTS[questId];if(!q)return'';
  let t=q.ic+' '+((lang==='en')?q.en:q.pt);
  if(questId==='q_embers')t+=' ('+flags.embers+'/3)';
  return t;}
function setQuest(id){questId=id;renderQuest();}
function renderQuest(){
  const t=$('questTxt'),w=$('questTracker');
  if(!t||!w)return;
  if(state==='menu'){w.classList.add('hidden');return;}
  t.textContent=questText();w.classList.remove('hidden');
}
function hasDawnblade(){return!!flags.dawnblade;}
function canCrossPit(){return!!flags.boots;}
