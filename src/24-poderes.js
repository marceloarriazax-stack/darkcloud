// ===================== PODER ÚNICO DE CADA ARMA + EFECTOS DE IMPACTO =====================
// Cada arma del juego (base, evoluciones, de era y raras) recibe un poder propio: una mecánica elegida
// por su elemento, familia o tipo, con números según su rango, un nombre propio y su efecto al golpear.
const MECH={
  cadena:{n:'Cadena',col:'#fff6a0',snd:[880,'square'],fx:'bolt',d:p=>'Cada '+p.n+' golpes, un rayo salta a '+p.k+' enemigo'+(p.k>1?'s':'')+' cercano'+(p.k>1?'s':'')+' con '+p.p+'% del daño.',pr:t=>({n:Math.max(3,6-t),k:Math.min(3,1+(t>>1)),p:40+t*8})},
  brasa:{n:'Brasa',col:'#ff7a2a',snd:[160,'sawtooth'],fx:'ember',d:p=>'Quema: el enemigo pierde '+p.p+'% del golpe por segundo durante 2 s.',pr:t=>({p:20+t*6})},
  escarcha:{n:'Escarcha',col:'#8ae8ff',snd:[1200,'triangle'],fx:'shard',d:p=>p.q+'% de congelar al enemigo '+p.s+' s.',pr:t=>({q:12+t*3,s:(0.6+t*.15).toFixed(1)})},
  vendaval:{n:'Vendaval',col:'#a8ffb8',snd:[300,'triangle'],fx:'ring',d:p=>'Empuja lejos y cada '+p.n+' golpes lanza una ráfaga alrededor con '+p.p+'% del daño.',pr:t=>({n:Math.max(3,6-t),p:35+t*7})},
  luz:{n:'Luz',col:'#fff3b0',snd:[990,'sine'],fx:'star',d:p=>'Cada golpe te cura '+p.p+'% del daño que hace.',pr:t=>({p:4+t*2})},
  estallido:{n:'Estallido',col:'#ffb04a',snd:[90,'square'],fx:'boom',d:p=>'Cada '+p.n+' golpes, una explosión daña a todo lo cercano con '+p.p+'% del daño.',pr:t=>({n:Math.max(3,6-t),p:50+t*10})},
  eco:{n:'Eco',col:'#d8c8ff',snd:[660,'triangle'],fx:'slash2',d:p=>p.q+'% de golpear otra vez con '+p.p+'% del daño.',pr:t=>({q:18+t*4,p:50+t*8})},
  verdugo:{n:'Verdugo',col:'#ff4a5a',snd:[120,'sawtooth'],fx:'slashR',d:p=>'+'+p.p+'% de daño a enemigos con menos de un tercio de vida.',pr:t=>({p:35+t*12})},
  marca:{n:'Marca',col:'#e07aff',snd:[520,'square'],fx:'mark',d:p=>'Un golpe marca al enemigo; el siguiente golpe a esa marca hace +'+p.p+'%.',pr:t=>({p:50+t*15})},
  furia:{n:'Furia',col:'#ff6a3a',snd:[200,'square'],fx:'spark',d:p=>'Golpes seguidos suman +'+p.p+'% de daño cada uno, hasta 5 veces.',pr:t=>({p:4+t*2})},
  perforar:{n:'Perforación',col:'#e8e8ff',snd:[740,'sawtooth'],fx:'line',d:p=>'El golpe atraviesa y daña al enemigo que está detrás con '+p.p+'%.',pr:t=>({p:45+t*10})},
  veneno:{n:'Veneno',col:'#7aff5a',snd:[240,'triangle'],fx:'pix',d:p=>'Envenena: '+p.p+'% del golpe por segundo durante 3 s, y se acumula.',pr:t=>({p:10+t*4})},
  meteoro:{n:'Meteoro',col:'#ffe14a',snd:[70,'sawtooth'],fx:'meteor',d:p=>'Cada '+p.n+' golpes cae una estrella sobre el enemigo con '+p.p+'% del daño.',pr:t=>({n:Math.max(4,7-t),p:90+t*20})},
  fortuna:{n:'Fortuna',col:'#ffd84a',snd:[1320,'square'],fx:'coin',d:p=>p.q+'% de que el golpe suelte monedas.',pr:t=>({q:10+t*3})},
  alma:{n:'Sed de Alma',col:'#b48cff',snd:[440,'sine'],fx:'pix',d:p=>p.q+'% de que el golpe dé '+p.v+' de ABS extra.',pr:t=>({q:15+t*3,v:2+t*2})},
  reloj:{n:'Reloj',col:'#7ab8ff',snd:[1500,'sine'],fx:'ring',d:p=>'Cada golpe adelanta '+p.s+' s la recarga del ★.',pr:t=>({s:(0.25+t*.08).toFixed(2)})},
  escudo:{n:'Égida',col:'#ffffff',snd:[600,'triangle'],fx:'shield',d:p=>'Cada golpe te da '+p.v+' de escudo que absorbe daño (hasta '+(p.v*4)+').',pr:t=>({v:2+t*2})}};
const MECH_PREF={fue:['brasa','estallido','meteoro'],hie:['escarcha','marca'],ray:['cadena','reloj'],vie:['vendaval','eco'],sag:['luz','meteoro','escudo'],
  bes:['verdugo','veneno'],nmu:['luz','verdugo'],acu:['escarcha','perforar'],roc:['estallido','furia'],pla:['veneno','fortuna'],vol:['cadena','perforar'],met:['furia','escudo'],arc:['marca','alma'],
  esp:['furia','marca','eco'],dag:['eco','fortuna','reloj'],maz:['estallido','escudo','furia'],lan:['perforar','vendaval','verdugo']};
const MECH_ADJ=[['Voraz'],['Sereno','Serena'],['Errante'],['Antiguo','Antigua'],['Salvaje'],['Callado','Callada'],['Feroz'],['del Alba'],['del Ocaso'],['Profundo','Profunda'],['Eterno','Eterna'],['Veloz'],['Roto','Rota'],['Sagrado','Sagrada'],['Maldito','Maldita'],['Altivo','Altiva'],['Manso','Mansa'],['Ciego','Ciega'],['del Pozo'],['Estelar'],['Carmesí'],['de Plata'],['de Hierro'],['del Norte'],['Lunar'],['Solar'],['Gemelo','Gemela'],['Último','Última']];
const MECH_FEM={cadena:1,brasa:1,escarcha:1,luz:1,marca:1,furia:1,perforar:1,fortuna:1,alma:1,escudo:1};
const POWERS={};
(function(){const cnt={},adj={};for(const id of Object.keys(WEAPONS)){const d=WEAPONS[id];if(d.t==='pun')continue;const s=d.s,t=d.tier||1;
  let el=null,ev=0;for(const k of ELEMS)if((s[k]||0)>ev){ev=s[k];el=k;}let fa=null,fv=0;for(const k of FAMS)if((s[k]||0)>fv){fv=s[k];fa=k;}
  const L=[...new Set([].concat(el?MECH_PREF[el]:[],fa?MECH_PREF[fa]:[],MECH_PREF[d.t]))];let m=L[0];for(const x of L)if((cnt[x]||0)<(cnt[m]||0))m=x;cnt[m]=(cnt[m]||0)+1;
  adj[m]=(adj[m]||0);const off=Object.keys(MECH).indexOf(m)*5;const A2=MECH_ADJ[(adj[m]+off)%MECH_ADJ.length],a=MECH_FEM[m]&&A2[1]?A2[1]:A2[0];adj[m]++;const p=MECH[m].pr(t);
  POWERS[id]={m,n:MECH[m].n+' '+a,p,t,col:d.col||MECH[m].col};}})();
function powerOf(w){return w&&!w.fists?POWERS[w.id]:null;}
function powerText(P){return MECH[P.m].d(P.p);}
// ---------- efectos visuales (pocos y cortos, para que el celular no se trabe) ----------
function fxAdd(f){if(G.fx.length<70)G.fx.push(f);}
function impact(e,P,big){const x=e.x,y=e.y-e.r*.6;fxAdd({k:'spark',x,y,col:P.col,t:0,life:.16,n:4+P.t,r:5+P.t*1.5,a:rand(0,TAU)});if(big)G.shake=Math.max(G.shake,.08+P.t*.02);}
function procFx(e,P,kind){const M=MECH[P.m],x=e.x,y=e.y-e.r*.6;Snd.tone(M.snd[0],.09,M.snd[1],.05,kind==='boom'?.4:1.4);addText(e.x,e.y-e.r-16,M.n+'!',M.col,false);
  const f=M.fx;if(f==='ember'){for(let i=0;i<4;i++)G.parts.push({x:x+rand(-5,5),y:y+rand(-3,3),vx:rand(-20,20),vy:-rand(20,50),t:0,life:.5,col:'#ff8a2a',s:2});}
  else if(f==='shard'){for(let i=0;i<5;i++)G.parts.push({x,y,vx:rand(-50,50),vy:rand(-60,10),t:0,life:.45,col:i%2?'#8ae8ff':'#ffffff',s:2});}
  else if(f==='ring'||f==='boom'){fxAdd({k:'ring',x:e.x,y:e.y-2,r:f==='boom'?40:30,col:M.col,t:0,life:.3,flat:true});}
  else if(f==='star'){fxAdd({k:'star',x,y,col:M.col,t:0,life:.3,r:10});}
  else if(f==='slash2'||f==='slashR'){fxAdd({k:'slash',x,y,col:M.col,t:0,life:.2,r:12,a:rand(0,TAU)});}
  else if(f==='mark'){fxAdd({k:'mark',x:e.x,y:e.y-e.r-6,col:M.col,t:0,life:.5});}
  else if(f==='pix'||f==='coin'){for(let i=0;i<5;i++)G.parts.push({x,y,vx:rand(-40,40),vy:rand(-50,-10),t:0,life:.4,col:f==='coin'?'#ffd84a':M.col,s:2});}
  else if(f==='meteor'){fxAdd({k:'line',x1:e.x+30,y1:e.y-80,x2:e.x,y2:e.y-6,w:4,col:'#ffe14a',t:0,life:.25});fxAdd({k:'star',x:e.x,y:e.y-6,col:'#ffffff',t:0,life:.35,r:16});G.shake=Math.max(G.shake,.15);}
  else if(f==='shield'){const p=G.player;fxAdd({k:'ring',x:p.x,y:p.y-8,r:14,col:'#ffffff',t:0,life:.25});}
  else fxAdd({k:'spark',x,y,col:M.col,t:0,life:.22,n:8,r:12,a:0});}
const _renderPwr=render;
render=function(){_renderPwr();if(!G.cam||!G.fx.length)return;const c=CX;c.save();c.translate(-G.cam.x,-G.cam.y);
  for(const f of G.fx){const k=f.t/f.life;if(k>=1)continue;c.globalAlpha=1-k;c.strokeStyle=f.col||'#fff';c.fillStyle=f.col||'#fff';
    if(f.k==='spark'){c.lineWidth=1;for(let i=0;i<f.n;i++){const a=f.a+i*TAU/f.n,r0=f.r*k*.6,r1=f.r*(.5+k);c.beginPath();c.moveTo(f.x+Math.cos(a)*r0,f.y+Math.sin(a)*r0);c.lineTo(f.x+Math.cos(a)*r1,f.y+Math.sin(a)*r1);c.stroke();}}
    else if(f.k==='star'){const r=f.r*(.6+k*.6);c.fillRect(f.x-r,f.y-1,r*2,2);c.fillRect(f.x-1,f.y-r,2,r*2);c.fillRect(f.x-2,f.y-2,4,4);}
    else if(f.k==='slash'){c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,f.r,f.a,f.a+2.2*(.3+k));c.stroke();}
    else if(f.k==='mark'){c.lineWidth=1;c.strokeRect(f.x-3,f.y-3,6,6);c.fillRect(f.x-1,f.y-1,2,2);}}
  c.globalAlpha=1;c.lineWidth=1;c.restore();};
// ---------- mecánicas ----------
const _dmgPwr=damageEnemy;
damageEnemy=function(e,res,ang,kb){const w=G.weapon,P=powerOf(w);if(G._pw||!P||!res||e.dead)return _dmgPwr(e,res,ang,kb);const m=P.m,p=P.p;let procd=null;
  // antes del golpe
  if(m==='verdugo'&&e.hp<e.maxhp/3){res.dmg=Math.round(res.dmg*(1+p.p/100));procd=1;}
  if(m==='marca'){if(e.mark){e.mark=false;res.dmg=Math.round(res.dmg*(1+p.p/100));procd=1;}else e.mark=true;}
  if(m==='furia'){const F=G._fur||(G._fur={n:0,t:-9});F.n=G.time-F.t<1.2?Math.min(5,F.n+1):1;F.t=G.time;res.dmg=Math.round(res.dmg*(1+F.n*p.p/100));if(F.n>=5)procd=1;}
  if(m==='vendaval')kb*=1.8;
  _dmgPwr(e,res,ang,kb);impact(e,P,res.crit);
  const hits=G._pwN=(G._pwN||0)+1,extra=(t,pct,a)=>{if(t.dead)return;G._pw=true;try{_dmgPwr(t,{dmg:Math.max(1,Math.round(res.dmg*pct/100)),el:res.el},a===undefined?ang:a,3);}finally{G._pw=false;}};
  const near=r=>G.enemies.filter(o=>!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<r);
  if(m==='cadena'&&hits%p.n===0){for(const o of near(70).slice(0,p.k)){fxAdd({k:'bolt',x1:e.x,y1:e.y-6,x2:o.x,y2:o.y-6,t:0,life:.25});extra(o,p.p);}procd='boom';}
  else if(m==='brasa'){if(!e.dead){e.burnDps=Math.max(e.burnDps||0,res.dmg*p.p/100);e.burnT=2;}if(hits%3===0)procd=1;}
  else if(m==='escarcha'&&Math.random()*100<p.q&&!e.dead){e.stun=Math.max(e.stun||0,+p.s*(e.boss?.3:1));e.slowT=Math.max(e.slowT||0,+p.s*2);procd=1;}
  else if(m==='vendaval'&&hits%p.n===0){for(const o of near(48))extra(o,p.p,Math.atan2(o.y-e.y,o.x-e.x));procd=1;}
  else if(m==='luz'){const h=Math.max(1,Math.round(res.dmg*p.p/100));G.hp=Math.min(G.hpMax,G.hp+h);if(hits%4===0)procd=1;}
  else if(m==='estallido'&&hits%p.n===0){extra(e,p.p);for(const o of near(50))extra(o,p.p,Math.atan2(o.y-e.y,o.x-e.x));procd='boom';}
  else if(m==='eco'&&Math.random()*100<p.q){extra(e,p.p);procd=1;}
  else if(m==='perforar'){const bx=e.x+Math.cos(ang)*28,by=e.y+Math.sin(ang)*28;const t=G.enemies.find(o=>!o.dead&&o!==e&&Math.hypot(o.x-bx,o.y-by)<20);if(t){fxAdd({k:'line',x1:e.x,y1:e.y-6,x2:t.x,y2:t.y-6,w:2,col:'#ffffff',t:0,life:.18});extra(t,p.p);procd=1;}}
  else if(m==='veneno'&&!e.dead){e.poisDps=(e.poisT>0?e.poisDps||0:0)+res.dmg*p.p/100;e.poisT=3;if(hits%3===0)procd=1;}
  else if(m==='meteoro'&&hits%p.n===0){extra(e,p.p);procd='boom';}
  else if(m==='fortuna'&&Math.random()*100<p.q){dropAt('coin',e.x,e.y,{val:irand(2,5)+G.floor});procd=1;}
  else if(m==='alma'&&Math.random()*100<p.q){addAbs(p.v);procd=1;}
  else if(m==='reloj'){const pl=G.player;if(pl)pl.specCd=Math.max(0,(pl.specCd||0)-(+p.s));if(hits%5===0)procd=1;}
  else if(m==='escudo'){const pl=G.player;if(pl){pl.shield=Math.min(p.v*4,(pl.shield||0)+p.v);}if(hits%4===0)procd=1;}
  if(procd){procFx(e,P,procd);if(procd==='boom')G.hitstop=Math.max(G.hitstop,.05);}};
const _updEPwr=updateEnemy;
updateEnemy=function(e,dt){if(e.poisT>0&&!e.dead){e.poisT-=dt;e.poisAcc=(e.poisAcc||0)+e.poisDps*dt;if(Math.random()<.2)G.parts.push({x:e.x+rand(-4,4),y:e.y-rand(4,12),vx:0,vy:-15,t:0,life:.4,col:'#7aff5a',s:2});
  if(e.poisAcc>=1){const n=Math.floor(e.poisAcc);e.poisAcc-=n;e.hp-=n;if(e.hp<=0){killEnemy(e);return;}}}_updEPwr(e,dt);};
const _hurtPwr=hurtPlayer;
hurtPlayer=function(raw,sx,sy){const p=G.player;if(p&&p.shield>0&&p.inv<=0&&G.mode!=='dead'){const a=Math.min(p.shield,raw);p.shield-=a;raw-=a;fxAdd({k:'ring',x:p.x,y:p.y-8,r:14,col:'#ffffff',t:0,life:.25});if(raw<=0){p.inv=.3;addText(p.x,p.y-16,'Égida','#ffffff');return;}}return _hurtPwr(raw,sx,sy);};
// escudo visible en el jugador
const _renderPwr2=render;render=function(){_renderPwr2();const p=G.player;if(!G.cam||!p||!(p.shield>0)||G.mode!=='dungeon')return;const c=CX;c.save();c.translate(-G.cam.x,-G.cam.y);c.globalAlpha=.35+Math.sin(G.time*8)*.1;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.ellipse(p.x,p.y-8,10,13,0,0,TAU);c.stroke();c.globalAlpha=1;c.restore();};
// al cambiar de piso se reinician contadores y escudo
const _floorPwr=enterFloor;enterFloor=function(f){_floorPwr(f);G._pwN=0;G._fur=null;if(G.player)G.player.shield=0;};
// ---------- en el menú ----------
function powerBox(w){const P=powerOf(w);if(!P)return '';return '<div class="pwr" style="border-color:'+P.col+'"><b style="color:'+MECH[P.m].col+'">✦ '+esc(P.n)+'</b><div>'+esc(powerText(P))+'</div></div>';}
const _wdPwr=UI.weaponDetail.bind(UI);
UI.weaponDetail=function(id,A){const h=_wdPwr(id,A);const w=G.weapons.find(x=>x.uid===id);if(!w)return h;const i=h.indexOf('<div class="rarbox"');const box=powerBox(w);return i<0?box+h:h.slice(0,i)+box+h.slice(i);};
const _wlPwr=UI.weaponList.bind(UI);
UI.weaponList=function(A){let h=_wlPwr(A);for(const w of G.weapons){const P=powerOf(w);if(!P)continue;h=h.replace('data-v="'+w.uid+'"><div class="wtop">','data-v="'+w.uid+'"><div class="wtop"><span class="pwb" style="color:'+MECH[P.m].col+'">✦ '+esc(P.n)+'</span>');}return h;};
