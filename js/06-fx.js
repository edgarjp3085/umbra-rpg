/* =================== EFEITOS =================== */

function burst(x,y,col,n,s){
  if(parts.length>360)return;
  for(let i=0;i<n;i++){const a=Math.random()*TAU,sp=rnd(30,220),L=rnd(.25,.6);
    parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:L,max:L,col,s:rnd(2,2+s)});}
}
function bigText(t){texts.push({x:player.x,y:player.y-50,txt:t,life:1.8,max:1.8,size:24,col:'#ffd97a',vy:-22});}
function updateFx(dt){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy*=.93;p.life-=dt;if(p.life<=0)parts.splice(i,1);}
  for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.y+=t.vy*dt;t.life-=dt;if(t.life<=0)texts.splice(i,1);}
  if(texts.length>120)texts.splice(0,texts.length-120); // teto: evita crescimento e GC em combate longo
}

