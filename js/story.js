/* ================= HISTÓRIA — salvar Lyra ================= */
let dlgPages=[],dlgIdx=0,dlgDone=null;

const INTRO=[
 {t:'A Vila Valverde',pt:'Anos de paz entre trigais e pinheiros. Você é Ash, aprendiz do ferreiro — e Lyra, sua irmã, toca o sino da capela toda manhã.',en:'Years of peace among wheat and pines. You are Ash, the blacksmith apprentice — and Lyra, your sister, rings the chapel bell every morning.'},
 {t:'A Noite Sem Estrelas',pt:'Numa noite sem estrelas, a terra rachou ao norte e a UMBRA engoliu Lyra. O Ancião jura: ela está viva, selada sob a masmorra, e o Guardião cobra uma lâmina lendária de quem ousa descer.',en:'On a starless night, the earth split north and the UMBRA swallowed Lyra. The Elder swears: she lives, sealed beneath the dungeon, and the Guardian demands a legendary blade from any who descend.'},
 {t:'O Juramento',pt:'Pegue a Espada Enferrujada do baú da vila. Ache as Botas do Vento no bosque. Entre na masmorra, recupere a ESPADA DO AMANHECER no Andar 2 — só ela fere o Guardião. Traga Lyra de volta.',en:'Take the Rusty Sword from the village chest. Find the Wind Boots in the grove. Enter the dungeon, recover the DAWNBLADE on Floor 2 — only it harms the Guardian. Bring Lyra back.'},
];
let introIdx=0;
function openIntro(){state='intro';introIdx=0;renderIntro();show($('ovIntro'));}
function renderIntro(){
  const p=INTRO[introIdx];
  $('introTitle').textContent=p.t;
  $('introText').textContent=(lang==='en'?p.en:p.pt);
  $('btnIntroNext').textContent=(introIdx<INTRO.length-1)
    ?(lang==='en'?'CONTINUE ▸':'CONTINUAR ▸')
    :(lang==='en'?'⚔ BEGIN THE SEARCH':'⚔ COMEÇAR A BUSCA');
}
function openDialog(name,pages,done){
  state='dialog';dlgPages=pages;dlgIdx=0;dlgDone=done||null;
  $('dlgName').textContent=name;renderDlg();$('dialog').classList.remove('hidden');
}
function renderDlg(){$('dlgText').textContent=dlgPages[dlgIdx];}
function advanceDialog(){
  if(state!=='dialog')return;
  dlgIdx++;
  if(dlgIdx>=dlgPages.length){$('dialog').classList.add('hidden');state='play';
    const f=dlgDone;dlgDone=null;if(f)f();}
  else renderDlg();
}
function elderDialog(){
  const L=lang==='en';
  if(questId==='q_fever'){
    openDialog(L?'Elder Maren':'Ancião Maren',L?[
      'A Black Crystal... the Umbra COPIED her light to grow a body. If its Heart beats 7 times, Lyra becomes the new Guardian.',
      'Gather 3 DAWN EMBERS from the Guardians below (floor 6 and beyond). Bring them and I reforge the Dawnblade into V2.',
      'Go, Ash. And this time... come back with her.'
    ]:[
      'Um Cristal Negro... a Umbra COPIOU a luz dela para criar um corpo. Se o Coração bater 7 vezes, Lyra vira a nova Guardiã.',
      'Reúna 3 BRASAS DA AURORA dos Guardiões lá embaixo (andar 6 em diante). Traga-as e eu reforjo a Amanhecer na V2.',
      'Vá, Ash. E desta vez... volte com ela.'
    ],()=>{flags.ch2=true;setQuest('q_embers');autosave();});
    return;
  }
  if(questId==='q_embers'&&flags.embers>=3){
    if(!flags.dawnV2){flags.dawnV2=true;
      if(equipped.weapon&&/Amanhecer|Dawnblade/i.test(equipped.weapon.name)){equipped.weapon.dmg=52;equipped.weapon.name=(L?'Dawnblade V2':'Amanhecer V2');}
      calcStats();}
    openDialog(L?'Elder Maren':'Ancião Maren',L?[
      'The forge sang! DAWNBLADE V2 — double pain on Guardians. Finish the Heart, Ash!'
    ]:[
      'A forja cantou! AMANHECER V2 — dano dobrado em Guardiões. Termine o Coração, Ash!'
    ],()=>{autosave();});
    return;
  }
  if(questId==='q_embers'){
    openDialog(L?'Elder Maren':'Ancião Maren',[(L?'Embers: ':'Brasas: ')+flags.embers+'/3. '+(L?'Guardians from floor 6 drop them. The forge waits.':'Guardiões do andar 6 em diante as dropam. A forja espera.')]);
    return;
  }
  if(!flags.metElder){
    openDialog(L?'Elder Maren':'Ancião Maren',L?[
      'Ash... the Umbra took Lyra through the north breach. I saw the seal myself.',
      'Take the RUSTY SWORD from the village chest. Then find the WIND BOOTS in the eastern grove — dash over the pits with them.',
      'Below, on Floor 2, sleeps the DAWNBLADE in a golden chest. Only it can wound the Guardian. GO — and save her.'
    ]:[
      'Ash... a Umbra levou Lyra pela fenda ao norte. Eu vi o selo com meus olhos.',
      'Pegue a ESPADA ENFERRUJADA no baú da vila. Depois ache as BOTAS DO VENTO no bosque a leste — dê dash sobre os fossos com elas.',
      'Lá embaixo, no Andar 2, dorme a ESPADA DO AMANHECER num baú dourado. Só ela fere o Guardião. VÁ — e traga-a de volta.'
    ],()=>{flags.metElder=true;setQuest('q_rusty');autosave();});
  }else openDialog(L?'Elder Maren':'Ancião Maren',[L?'The Dawnblade, Ash. Floor 2, golden chest. Hurry.':'A Amanhecer, Ash. Andar 2, baú dourado. Corra.']);
}
/* Bardo de Valverde: cor flavor que muda com o progresso (worldbuilding) */
function bardDialog(){
  const L=lang==='en';
  if(flags.ch2){
    openDialog(L?'Bard':'Bardo',L?[
      'They say the Umbra is learning to wear a face...',
      'Keep your sister close, Ash. Some lights are only borrowed.'
    ]:[
      'Dizem que a Umbra anda aprendendo a usar um rosto...',
      'Fique perto da sua irmã, Ash. Algumas luzes são apenas emprestadas.'
    ]);
    return;
  }
  if(flags.sealed){
    openDialog(L?'Bard':'Bardo',L?[
      'Fifteen years I sang of the sealed well. Never thought I would sing of it opening.',
      'The Guardian is gone, but the stair still dreams. Rest while the wheat is gold.'
    ]:[
      'Quinze anos cantei do poço selado. Nunca pensei que cantaria dele aberto.',
      'O Guardião se foi, mas a escada ainda sonha. Descanse enquanto o trigo é dourado.'
    ]);
    return;
  }
  openDialog(L?'Bard':'Bardo',L?[
    'The north well hums at night. Elder Maren pretends not to hear it.',
    'Take a blade and a lantern, blacksmith. Songs are cheaper than swords — and last longer.'
  ]:[
    'O poço do norte zumbe à noite. O Ancião Maren finge não ouvir.',
    'Leve uma lâmina e uma lanterna, ferreiro. Canções são mais baratas que espadas — e duram mais.'
  ]);
}
function lyraDialog(){
  const L=lang==='en';
  if(questId==='q_free'&&!flags.ch2){
    // pós-jogo: Lyra passa mal -> começa o Capítulo 2
    openDialog('Lyra',L?[
      'Ash... my chest burns. Something dark stayed inside me.',
      'Elder Maren will know what it is. Please... ask him. Fast.'
    ]:[
      'Ash... meu peito queima. Algo escuro ficou dentro de mim.',
      'O Ancião Maren vai saber o que é. Por favor... pergunte a ele. Rápido.'
    ],()=>{setQuest('q_fever');autosave();});
    return;
  }
  openDialog('Lyra',L?[
    'Ash? ...ASH! The light — I can see the wheat fields again!',
    'Take my charm. Valverde is free because of you. The endless dungeon still whispers... but we go home first.'
  ]:[
    'Ash? ...ASH! A luz — consigo ver os trigais de novo!',
    'Leve meu amuleto. Valverde está livre por sua causa. A masmorra infinita ainda sussurra... mas antes vamos para casa.'
  ],()=>{setQuest('q_free');showBanner(L?'VALVERDE IS SAFE':'VALVERDE ESTÁ A SALVO');autosave();});
}
