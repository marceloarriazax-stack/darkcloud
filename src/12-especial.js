// ===================== MEJORA 4: GOLPE ESPECIAL POR TIPO DE ARMA =====================
const SPECIALS={
  esp:{n:'Tajo Circular',d:'Gira y corta a todos a tu alrededor.'},
  dag:{n:'Danza de Sombras',d:'Atraviesas a los enemigos de un salto, sin recibir daño.'},
  maz:{n:'Terremoto',d:'Golpe al suelo que aturde a todos los que están cerca.'},
  lan:{n:'Estocada Perforante',d:'Una estocada larga que atraviesa toda la fila.'}};
const SPEC_ELEM={fue:'Además quema por unos segundos.',hie:'Además congela y los pone lentos.',ray:'Además el rayo salta a dos enemigos cercanos.',vie:'Además los lanza lejos.',sag:'Además te cura un poco por cada enemigo golpeado.'};
function specInfo(w){const t=wDef(w).t;if(!SPECIALS[t])return 'Sin golpe especial.';const el=weaponTopElem(wStats(w));return SPECIALS[t].n+': '+SPECIALS[t].d+(el?' '+SPEC_ELEM[el]:'');}
function specCdMax(w){return 7*100/(100+wStats(w).vel*1.2);}
G.fx=[];
function specHit(e,w,mul,ang,kb){if(e.dead)return 0;const r=calcDamage(w,e.def,'hit');r.dmg=Math.round(r.dmg*mul);const el=r.el;
  if(el==='vie')kb*=2.2;damageEnemy(e,r,ang,kb);if(e.dead)return 1;
  if(el==='fue'){e.burnT=3;e.burnDps=Math.max(1,r.dmg*.15);}else if(el==='hie'){e.slowT=3;}
  else if(el==='ray'){const near=G.enemies.filter(o=>!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<70).slice(0,2);for(const o of near){G.fx.push({k:'bolt',x1:e.x,y1:e.y-6,x2:o.x,y2:o.y-6,t:0,life:.25});const r2=calcDamage(w,o.def,'hit');r2.dmg=Math.round(r2.dmg*mul*.5);damageEnemy(o,r2,ang,20);}}
  return 1;}
function doSpecial(){const p=G.player,w=G.weapon;if(w.fists||p.specCd>0||p.rollT>0)return;const t=wDef(w).t;const el=weaponTopElem(wStats(w));const col=el?ELEM_COL[el]:'#e8e0ff';
  p.specCd=specCdMax(w);p.atkT=0;p.charging=false;let hits=0;const a=p.face;
  if(t==='esp'){const R=WTYPE.esp.range*1.5;for(const e of G.enemies){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<R+e.r&&lineFree(G.map,p.x,p.y-6,e.x,e.y-6))hits+=specHit(e,w,1.8,Math.atan2(e.y-p.y,e.x-p.x),120);}
    G.fx.push({k:'ring',x:p.x,y:p.y-6,r:R,t:0,life:.35,col});Snd.sfx('wave');}
  else if(t==='dag'){const sx=p.x,sy=p.y;let L=0;for(let i=0;i<14;i++){if(!moveEnt(G.map,p,Math.cos(a)*6,Math.sin(a)*6))L+=6;else break;}p.inv=Math.max(p.inv,.5);
    for(const e of G.enemies){const t2=clamp(((e.x-sx)*Math.cos(a)+(e.y-sy)*Math.sin(a))/(L||1),0,1);const qx=sx+Math.cos(a)*L*t2,qy=sy+Math.sin(a)*L*t2;if(Math.hypot(e.x-qx,e.y-qy)<e.r+12)hits+=specHit(e,w,2.2,a,60);}
    G.fx.push({k:'line',x1:sx,y1:sy-6,x2:p.x,y2:p.y-6,w:5,t:0,life:.3,col});Snd.sfx('roll');Snd.sfx('wave');}
  else if(t==='maz'){const R=58;for(const e of G.enemies){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<R+e.r){hits+=specHit(e,w,2.0,Math.atan2(e.y-p.y,e.x-p.x),180);if(!e.boss)e.stun=1;}}
    G.fx.push({k:'ring',x:p.x,y:p.y,r:R,t:0,life:.45,col,flat:1});G.shake=.5;Snd.sfx('boom');burst(p.x,p.y,'#a89a88',24,110);}
  else if(t==='lan'){const L=96;const ex=p.x+Math.cos(a)*L,ey=p.y-6+Math.sin(a)*L;for(const e of G.enemies){const rx=e.x-p.x,ry=e.y-6-(p.y-6);const along=rx*Math.cos(a)+ry*Math.sin(a),perp=Math.abs(-rx*Math.sin(a)+ry*Math.cos(a));
      if(along>0&&along<L+e.r&&perp<e.r+8&&lineFree(G.map,p.x,p.y-6,e.x,e.y-6))hits+=specHit(e,w,2.2,a,90);}
    G.fx.push({k:'line',x1:p.x,y1:p.y-6,x2:ex,y2:ey,w:7,t:0,life:.3,col});Snd.sfx('wave');}
  if(hits&&el==='sag'){const h=Math.min(.1,.02*hits)*G.hpMax;G.hp=Math.min(G.hpMax,G.hp+h);addText(p.x,p.y-20,'+'+Math.round(h),'#fff3a0');}
  useWhp(4);}
const _updS=update;update=function(dt){const p=G.player;if(Inp.specPressed){Inp.specPressed=false;if(p&&(G.mode==='dungeon'||G.mode==='town')&&!G.paused)doSpecial();}
  if(p)p.specCd=Math.max(0,(p.specCd||0)-dt);_updS(dt);for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.life);};
const _updE=updateEnemy;updateEnemy=function(e,dt){if(e.slowT>0){e.slowT-=dt;dt*=.45;}
  if(e.burnT>0&&!e.dead){e.burnT-=dt;e.burnAcc=(e.burnAcc||0)+e.burnDps*dt;if(Math.random()<.3)G.parts.push({x:e.x+rand(-4,4),y:e.y-rand(4,12),vx:0,vy:-20,t:0,life:.4,col:'#ff8a2a',s:2});
    if(e.burnAcc>=1){const n=Math.floor(e.burnAcc);e.burnAcc-=n;e.hp-=n;if(e.hp<=0){killEnemy(e);return;}}}
  _updE(e,dt);};
const _renderS=render;render=function(){_renderS();if(!G.cam||!G.fx.length)return;const c=CX;c.save();c.translate(-G.cam.x,-G.cam.y);
  for(const f of G.fx){const k=f.t/f.life;c.globalAlpha=1-k;c.strokeStyle=f.col||'#fff';c.fillStyle=f.col||'#fff';
    if(f.k==='ring'){c.lineWidth=3;c.beginPath();if(f.flat)c.ellipse(f.x,f.y,f.r*(.4+k*.6),f.r*.6*(.4+k*.6),0,0,TAU);else c.arc(f.x,f.y,f.r*(.5+k*.5),0,TAU);c.stroke();}
    else if(f.k==='line'){c.lineWidth=f.w*(1-k*.6);c.beginPath();c.moveTo(f.x1,f.y1);c.lineTo(f.x2,f.y2);c.stroke();}
    else if(f.k==='bolt'){c.lineWidth=2;c.strokeStyle='#fff6a0';c.beginPath();c.moveTo(f.x1,f.y1);for(let i=1;i<5;i++)c.lineTo(lerp(f.x1,f.x2,i/5)+rand(-4,4),lerp(f.y1,f.y2,i/5)+rand(-4,4));c.lineTo(f.x2,f.y2);c.stroke();}}
  c.globalAlpha=1;c.lineWidth=1;c.restore();};
const _hudS=UI.hud;UI.hud=function(){_hudS.call(UI);const p=G.player,b=$('bSpec');if(!p)return;const w=G.weapon;const cd=p.specCd||0;b.classList.toggle('hide',!!w.fists);b.textContent=cd>0?Math.ceil(cd):'★';b.classList.toggle('cd',cd>0);};
