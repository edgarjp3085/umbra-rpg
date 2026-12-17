/* =================== ÁUDIO =================== */

let AC=null,master=null,muted=false,musStep=0,volLevel=.33;
let optShake=true,optDmg=true,optFlash=true;
let lang='pt';
try{const l=localStorage.getItem('umbraLang');if(l==='en'||l==='pt')lang=l;}catch(e){}
const I18N={
pt:{play:'⚔ NOVA AVENTURA',desc:'A UMBRA levou Lyra! Explore Valverde, ache a Espada Enferrujada, as Botas do Vento e a lendária Espada do Amanhecer — só ela fere o Guardião. Traga sua irmã de volta.',level:'SUBIU DE NÍVEL',bless:'Escolha uma bênção',bag:'MOCHILA',close:'FECHAR',invEmpty:'Selecione um item para equipar ou vender.',shop:'MERCADOR Errante',exit:'SAIR',gold:'◉ Seu ouro:',paused:'PAUSADO',wait:'A masmorra espera por você...',resume:'CONTINUAR',quit:'ABANDONAR A EXPEDIÇÃO',interact:'E · INTERAGIR',talk:'E · FALAR COM O MERCADOR',chest:'E · ABRIR BAÚ',down:'E · DESCER PARA O ANDAR ',take:'E · PEGAR ',floor:'ANDAR ',vol:'🔊 Volume',sound:'Som',shake:'Tremor',dmg:'Dano',flash:'Flash',gfx:'Gráficos',demo:'DEMO — até o andar 3. Compre a versão completa na itch.io!'},
en:{play:'⚔ NEW ADVENTURE',desc:'The UMBRA took Lyra! Explore Valverde, find the Rusty Sword, the Wind Boots and the legendary Dawnblade — only it harms the Guardian. Bring your sister back.',level:'LEVEL UP',bless:'Choose a blessing',bag:'BACKPACK',close:'CLOSE',invEmpty:'Select an item to equip or sell.',shop:'Wandering MERCHANT',exit:'LEAVE',gold:'◉ Your gold:',paused:'PAUSED',wait:'The dungeon waits for you...',resume:'RESUME',quit:'ABANDON EXPEDITION',interact:'E · INTERACT',talk:'E · TALK TO MERCHANT',chest:'E · OPEN CHEST',down:'E · DESCEND TO FLOOR ',take:'E · TAKE ',floor:'FLOOR ',vol:'🔊 Volume',sound:'Sound',shake:'Shake',dmg:'Damage',flash:'Flash',gfx:'Graphics',demo:'DEMO — up to floor 3. Buy the full version on itch.io!'}};
function T(k){return(I18N[lang]&&I18N[lang][k])||I18N.pt[k]||k;}
const DEMO=(()=>{try{return/([?&])demo=1/.test(location.search);}catch(e){return false;}})();
function applyLang(){
  try{localStorage.setItem('umbraLang',lang);}catch(e){}
  $('btnPlay').textContent=T('play');
  $('menuDesc').textContent=T('desc');
  $('volLabel').textContent=T('vol');
  $('lbSound').textContent=T('sound');$('lbShake').textContent=T('shake');
  $('lbDmg').textContent=T('dmg');const lf=$('lbFlash');if(lf)lf.textContent=T('flash');
  const lg=$('lbGfx');if(lg)lg.textContent=T('gfx');
  $('langPT').classList.toggle('on',lang==='pt');
  $('langEN').classList.toggle('on',lang==='en');
  updateBestLine();
}
function loadOpts(){try{const o=JSON.parse(localStorage.getItem('umbraOpts'));if(o){muted=!!o.muted;volLevel=o.vol??.33;optShake=o.shake!==false;optDmg=o.dmg!==false;optFlash=o.flash!==false;
  optQuality=(o.quality==='low'||o.quality==='high')?o.quality:'med';}}catch(e){}}
function saveOpts(){try{localStorage.setItem('umbraOpts',JSON.stringify({muted,vol:volLevel,shake:optShake,dmg:optDmg,flash:optFlash,quality:optQuality}));}catch(e){}}
loadOpts();
if(typeof resize==='function')resize(); // aplica a qualidade salva
function initAudio(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=muted?0:volLevel;master.connect(AC.destination);}catch(e){return;}}
  if(AC.state==='suspended')AC.resume();
}
/* itch.io: iframe perde foco, primeiro clique/touch libera áudio */
addEventListener('pointerdown',()=>{initAudio();},{passive:true});
function tone(f,dur,type,vol,slide,delay){
  if(!AC||muted)return;const t=AC.currentTime+(delay||0);
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(25,f+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03);
}
function noise(dur,vol){
  if(!AC||muted)return;const n=AC.sampleRate*dur|0,buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=AC.createBufferSource();s.buffer=buf;const g=AC.createGain();g.gain.value=vol;
  s.connect(g);g.connect(master);s.start();
}
const sfx={
  swing(){noise(.06,.09);tone(320,.08,'sawtooth',.045,-160);},
  hit(){noise(.05,.09);tone(190,.07,'square',.07,-60);},
  crit(){tone(1250,.06,'square',.09,300);},
  die(){tone(180,.18,'sawtooth',.11,-120);noise(.1,.07);},
  coin(){tone(920,.05,'sine',.07);tone(1380,.09,'sine',.06,0,.045);},
  hurt(){tone(130,.25,'sawtooth',.22,-60);noise(.18,.14);},
  potion(){tone(480,.2,'sine',.11,420);},
  level(){[392,523,659,784].forEach((f,i)=>tone(f,.17,'square',.1,0,i*.09));},
  stairs(){tone(420,.5,'sine',.14,-310);},
  chest(){tone(560,.09,'square',.08);tone(840,.14,'square',.08,0,.09);noise(.08,.06);},
  buy(){tone(680,.07,'square',.09);tone(1020,.12,'square',.09,0,.07);},
  eshoot(){tone(640,.12,'sine',.05,-320);},
  boss(){tone(60,.9,'sawtooth',.26,-25);noise(.6,.2);},
  over(){[330,262,196,131].forEach((f,i)=>tone(f,.34,'sawtooth',.13,-40,i*.17));}
};
/* trilha ambiente de masmorra */
const BASSP=[55,0,55,0,65.41,0,49,0,55,0,58.27,0,49,0,0,0];
setInterval(()=>{
  if(!AC||muted||document.hidden)return;
  if(state!=='play'&&state!=='levelup'&&state!=='inv'&&state!=='shop')return;
  const s=musStep%16;
  if(BASSP[s])tone(BASSP[s],.5,'triangle',.075);
  if(musStep%16===8&&Math.random()<.7)tone([220,261.6,329.6,392][Math.random()*4|0],.9,'sine',.028);
  if(bossRef)tone(41.2,.4,'sawtooth',.05);
  musStep++;
},430);

