/* =================== ITENS =================== */

const RCOL=['#a8a29a','#63c96e','#4da3ff','#b06bff','#ffa02e'];
const RNAME=['COMUM','BOM','RARO','ÉPICO','LENDÁRIO'];
const RICON={weapon:'⚔️',armor:'🛡️',trinket:'📿'};
const SUF=['da Brasa','do Lobo','das Sombras','do Titã','do Rei Caído','da Víbora','do Abismo','da Tempestade'];
function genItem(f,minR){
  const sr=Math.random();const slot=sr<.42?'weapon':sr<.75?'armor':'trinket';
  let r;
  if(minR!==undefined)r=Math.min(4,minR+(Math.random()<.3?1:0));
  else{const l=f+pLuk,w=[Math.max(18,48-l*2.2),26,14+l*.5,8+l*.4,4+l*.3];
    let x=Math.random()*w.reduce((a,b)=>a+b,0);r=0;
    for(let i=0;i<5;i++){if(x<w[i]){r=i;break;}x-=w[i];}}
  const lvl=f+(Math.random()<.2?1:0);
  const it={slot,rar:r,lvl,value:12+lvl*8+r*24};
  if(slot==='weapon'){
    const n=['Adaga','Espada Curta','Machado','Clava','Lâmina Longa','Alabarda'];
    it.name=n[Math.random()*n.length|0];
    it.dmg=Math.round((5+Math.random()*4)*(1+(lvl-1)*.4)*(1+r*.42));
  }else if(slot==='armor'){
    const n=['Túnica de Couro','Cota de Malha','Couraça de Placas','Manto Rúnico'];
    it.name=n[Math.random()*n.length|0];
    it.def=Math.round((3+Math.random()*3)*(1+(lvl-1)*.32)*(1+r*.36));
  }else{
    const n=['Amuleto','Talismã','Anel de Signo','Olho de Ídolo'];
    it.name=n[Math.random()*n.length|0];
    it.b=['spd','dmg','hp','crit','regen'][Math.random()*5|0];
    if(it.b==='spd')it.v=4+r*2;else if(it.b==='dmg')it.v=2+r*2;
    else if(it.b==='hp')it.v=15+r*13;else if(it.b==='crit')it.v=4+r*3;
    else it.v=+(0.5+r*.45).toFixed(1);
  }
  if(r>=2)it.name+=' '+SUF[Math.random()*SUF.length|0];
  return it;
}
function itemStat(it){
  if(it.slot==='weapon')return '⚔ +'+it.dmg+' de dano';
  if(it.slot==='armor')return '🛡 +'+it.def+' de defesa';
  const m={spd:'+'+it.v+'% velocidade',dmg:'+'+it.v+' de dano',hp:'+'+it.v+' de vida máxima',crit:'+'+it.v+'% de crítico',regen:'+'+it.v+' regeneração/s'};
  return m[it.b];
}
function addBag(it){if(bag.length>=12)return false;bag.push(it);return true;}

