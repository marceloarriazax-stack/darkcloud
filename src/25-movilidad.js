// ===================== MOVILIDAD =====================
// Aceleración y frenado suaves, correr, deslizarse en esquinas, rodada con búfer,
// esquiva perfecta (cámara lenta breve) y estocada al atacar justo después de rodar.
function approachV(a,b,d){return a<b?Math.min(b,a+d):Math.max(b,a-d);}
// se mueve y, si choca de costado con una esquina, se desliza alrededor en vez de trabarse
function moveSlide(m,e,dx,dy){const hw=e.hw||4,hh=e.hh||4;
  if(dx){if(boxFree(m,e.x+dx,e.y,hw,hh))e.x+=dx;else if(Math.abs(dy)<Math.abs(dx)*.6){for(let o=1;o<=6;o++){let ok=false;for(const s of [-1,1]){if(boxFree(m,e.x+dx,e.y+s*o,hw,hh)&&boxFree(m,e.x,e.y+s*Math.min(o,1),hw,hh)){e.y+=s*Math.min(o,Math.abs(dx)+.4);ok=true;break;}}if(ok)break;}}}
  if(dy){if(boxFree(m,e.x,e.y+dy,hw,hh))e.y+=dy;else if(Math.abs(dx)<Math.abs(dy)*.6){for(let o=1;o<=6;o++){let ok=false;for(const s of [-1,1]){if(boxFree(m,e.x+s*o,e.y+dy,hw,hh)&&boxFree(m,e.x+s*Math.min(o,1),e.y,hw,hh)){e.x+=s*Math.min(o,Math.abs(dy)+.4);ok=true;break;}}if(ok)break;}}}}
// esquiva perfecta: si un golpe llega mientras ruedas, el tiempo se frena un momento y ganas ABS
const _hurtMov=hurtPlayer;
hurtPlayer=function(raw,sx,sy){const p=G.player;if(p&&p.rollT>0&&!p.pdUsed&&G.mode==='dungeon'){p.pdUsed=true;G.slowT=.5;p.afterRoll=.5;addText(p.x,p.y-20,'¡Esquiva perfecta!','#8ad8ff');Snd.sfx('level');
  burst(p.x,p.y-8,'#8ad8ff',10,60);addAbs(3+Math.round((G.floor||1)*.6));return;}return _hurtMov(raw,sx,sy);};
const _updMov=update;
update=function(dt){if(G.slowT>0){G.slowT-=dt;dt*=.4;}return _updMov(dt);};
// estocada: el primer golpe justo después de rodar avanza y pega 30% más
const _dmgMov=damageEnemy;
damageEnemy=function(e,res,ang,kb){const p=G.player;if(p&&p.lungeT>0&&res&&!res.lunge){res.lunge=true;res.dmg=Math.round(res.dmg*1.3);if(!p.lungeShown){p.lungeShown=true;addText(e.x,e.y-e.r-18,'¡Estocada!','#ffe14a');setTimeout(()=>{p.lungeShown=false;},300);}}return _dmgMov(e,res,ang,kb);};
// al entrar a un mapa el personaje parte quieto
const _floorMov=enterFloor;enterFloor=function(f){_floorMov(f);G.slowT=0;if(G.player){G.player.vx=0;G.player.vy=0;}};
