
'use strict';
/* =================== BASE =================== */

const cv=document.getElementById('game'),ctx=cv.getContext('2d',{alpha:false,desynchronized:true});
const view={w:0,h:0};
/* Qualidade gráfica (low/med/high). Controla a resolução interna do canvas:
   menos pixels = menos custo de fill/composição = mais FPS em máquinas fracas. */
let optQuality='med';
function renderPixelRatio(){
  const dpr=(window.devicePixelRatio||1);
  if(optQuality==='low')return Math.min(0.8,dpr);
  if(optQuality==='high')return Math.min(dpr,2);
  return Math.min(dpr,1.5); // med (padrão)
}
let lightCv=document.createElement('canvas'),lctx=lightCv.getContext('2d');
const LIGHT_SCALE=.5; // buffer de luz em meia resolução (blur suave + rápido)
function resize(){const d=renderPixelRatio();view.w=innerWidth;view.h=innerHeight;
  cv.width=Math.max(1,Math.round(view.w*d));cv.height=Math.max(1,Math.round(view.h*d));
  ctx.setTransform(d,0,0,d,0,0);ctx.imageSmoothingEnabled=true;
  lightCv.width=Math.max(1,Math.ceil(view.w*LIGHT_SCALE));
  lightCv.height=Math.max(1,Math.ceil(view.h*LIGHT_SCALE));}
/* redimensionamento coalescido: evita reflow repetido ao arrastar a janela */
let _rzPending=false;
const _raf=typeof requestAnimationFrame==='function'?requestAnimationFrame:(fn=>setTimeout(fn,16));
function requestResize(){if(_rzPending)return;_rzPending=true;_raf(()=>{_rzPending=false;resize();});}
addEventListener('resize',requestResize);resize();
const TS=48,MW=44,MH=44,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist2=(ax,ay,bx,by)=>(ax-bx)*(ax-bx)+(ay-by)*(ay-by);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d;};
const FONT='Segoe UI,system-ui,Arial,sans-serif';
const $=id=>document.getElementById(id);

/* compat: roundRect em WebView antigo (itch.io mobile) */
if(!CanvasRenderingContext2D.prototype.roundRect){
  CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(r||4,w/2,h/2);
    this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);
    this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this;};
}
