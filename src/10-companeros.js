// ===================== MEJORA 2: COMPAÑEROS CON SU ARMA Y HABILIDAD =====================
const CHARS={
  rian:{n:'Rian',t:null,look:HERO_LOOK,hab:'Versátil',desc:'Usa cualquier tipo de arma y su arma gana 15% más ABS.',from:null},
  kaela:{n:'Kaela',t:'dag',look:{skin:'#e8c0a0',hair:'#6a3aa0',coat:'#2e6a5a',coat2:'#245446',pants:'#2a2a3a',boots:'#3a2a1a',belt:'#d8b04a',scarf:'#e8e8e8'},
    hab:'Ojo de ladrona',desc:'Solo dagas (+10% de daño). Ve en el minimapa al monstruo con la llave y los cofres, nota los cofres que muerden y junta 10% más oro.',from:'zarza',
    intro:'Kaela estaba atrapada entre las raíces de la Zarza Madre. «¿Me sacaste de ahí? Entonces voy contigo. Mis dagas y mis ojos son tuyos.»'},
  tor:{n:'Tor',t:'maz',look:{skin:'#c08060',hair:'#3a2418',beard:'#5a3018',coat:'#a03a2a',coat2:'#82301f',pants:'#4a3a2a',boots:'#2a1a10',belt:'#d8b04a'},
    hab:'Rompemuros',desc:'Solo mazas (+10% de daño). Rompe los muros agrietados que esconden salas secretas y recibe 20% menos daño.',from:'campanero',
    intro:'Tor, el campanero de verdad, despertó cuando cayó el Campanero sin Rostro. «Ese monstruo me robó la campana. Ahora te debo una. ¡Vamos a romper cosas!»'},
  nerea:{n:'Nerea',t:'lan',look:{skin:'#f0d0b8',hair:'#3a8ad0',coat:'#e8f0ff',coat2:'#c0d0f0',pants:'#3a5a8a',boots:'#2a3a5a',belt:'#5ac8ff'},
    hab:'Marea curativa',desc:'Solo lanzas (+10% de daño). Recupera vida poco a poco si no la golpean, y las trampas de fuego no la queman.',from:'leviatan',
    intro:'Nerea, guardiana del lago, salió del agua cuando el Leviatán se calmó. «El lago vuelve a respirar. Te acompaño hasta el fondo del pozo.»'}
};
const CH_ORDER=['rian','kaela','tor','nerea'];
const STARTER={dag:'d1',maz:'m1',lan:'l1'};
function curChar(){return CHARS[G.ext.cur]||CHARS.rian;}
function canEquip(cid,w){const c=CHARS[cid];return !c.t||wDef(w).t===c.t;}
function equippedBy(w){if(G.equip===w.uid)return G.ext.cur;for(const k in G.ext.equips)if(k!==G.ext.cur&&G.ext.equips[k]===w.uid)return k;return null;}
function bestFor(cid){const taken=new Set(Object.keys(G.ext.equips).filter(k=>k!==cid).map(k=>G.ext.equips[k]));
  const c=G.weapons.filter(w=>canEquip(cid,w)&&!taken.has(w.uid)).sort((a,b)=>wStats(b).atq-wStats(a).atq);return c.length?c[0].uid:null;}
function equipWeapon(w){for(const k in G.ext.equips)if(G.ext.equips[k]===w.uid)G.ext.equips[k]=null;G.equip=w.uid;G.ext.equips[G.ext.cur]=w.uid;G.warned=0;}
function switchChar(to){if(!G.ext.party.includes(to)||to===G.ext.cur)return;G.ext.equips[G.ext.cur]=G.equip;G.ext.cur=to;let e=G.ext.equips[to];
  const w=G.weapons.find(x=>x.uid===e);if(!w||!canEquip(to,w)||Object.keys(G.ext.equips).some(k=>k!==to&&G.ext.equips[k]===e))e=bestFor(to);G.equip=e;G.ext.equips[to]=e;G.warned=0;
  if(G.player){burst(G.player.x,G.player.y-8,'#d8c8ff',16,60);G.player.atkT=0;G.player.charging=false;}Snd.sfx('pick');UI.toast('Ahora juegas con '+CHARS[to].n+(G.weapon.fists?' (sin arma de su tipo)':''));UI.hudArea();}
function cycleChar(){const p=G.ext.party;if(p.length<2)return;const i=p.indexOf(G.ext.cur);switchChar(p[(i+1)%p.length]);}
function unlockChar(cid,silent){if(G.ext.party.includes(cid))return false;G.ext.party.push(cid);const t=CHARS[cid].t;
  const taken=new Set(Object.values(G.ext.equips));const has=G.weapons.find(w=>wDef(w).t===t&&!taken.has(w.uid)&&w.uid!==G.equip);
  let gift=null;if(!has&&G.weapons.length<MAX_WEAPONS){gift=newWeapon(STARTER[t]);G.weapons.push(gift);if(!G.seenW.includes(gift.id))G.seenW.push(gift.id);}
  G.ext.equips[cid]=gift?gift.uid:(has?has.uid:null);
  if(!silent)UI.alert('¡'+CHARS[cid].n+' se une al grupo!',esc(CHARS[cid].intro)+'<br><br><b>'+esc(CHARS[cid].hab)+':</b> '+esc(CHARS[cid].desc)+(gift?'<br>Trae su '+esc(wDef(gift).n)+'.':'')+'<br><br>Cambia de personaje con el botón 👥 (o la tecla Q), o desde el menú → Equipo.');
  return true;}
// sprites
const _bsComp=buildSprites;
buildSprites=function(){_bsComp();SPR.chars={};for(const k in CHARS){const L=CHARS[k].look;const o={};for(const d of ['d','u','s'])o[d]=[drawHuman(L,d,0),drawHuman(L,d,1)];o.L=[flipCanvas(o.s[0]),flipCanvas(o.s[1])];SPR.chars[k]=o;}};
function charSpr(){return SPR.chars[G.ext.cur]||SPR.chars.rian;}
// habilidades
const _addAbsC=addAbs;addAbs=function(v){_addAbsC(G.ext.cur==='rian'?v*1.15:v);};
const _dmgTakenC=damageTaken;damageTaken=function(raw){return _dmgTakenC(G.ext.cur==='tor'?raw*.8:raw);};
const _calcC=calcDamage;calcDamage=function(w,foe,kind){const r=_calcC(w,foe,kind);const c=curChar();if(c.t&&wDef(w).t===c.t)r.dmg=Math.round(r.dmg*1.1);return r;};
const _hurtC=hurtPlayer;hurtPlayer=function(raw,sx,sy){const before=G.hp;_hurtC(raw,sx,sy);if(G.hp<before)G.lastHurt=G.time;};
const _updC=update;update=function(dt){if(Inp.swapPressed){Inp.swapPressed=false;if((G.mode==='town'||G.mode==='dungeon')&&!G.paused)cycleChar();}
  _updC(dt);if(G.mode==='dungeon'&&G.ext.cur==='nerea'&&G.hp<G.hpMax&&G.time-(G.lastHurt||-99)>4){G.regT=(G.regT||0)+dt;if(G.regT>=1.5){G.regT=0;G.hp=Math.min(G.hpMax,G.hp+1+Math.floor(G.hpMax/100));}}};
const _bossDefC=bossDefeated;bossDefeated=function(e){const first=!G.bosses.includes(e.k);_bossDefC(e);if(first){for(const k in CHARS)if(CHARS[k].from===e.k){setTimeout(()=>{unlockChar(k);saveGame();},1600);}}};
const _loadC=loadGame;loadGame=function(){const ok=_loadC();if(!ok)return ok;if(!G.ext.equips.rian&&G.ext.cur==='rian')G.ext.equips.rian=G.equip;
  for(const k in CHARS)if(CHARS[k].from&&G.bosses.includes(CHARS[k].from))unlockChar(k,true);
  for(const k in G.ext.equips)if(k!==G.ext.cur&&G.ext.equips[k]===G.equip)G.ext.equips[k]=null;
  const w=G.weapons.find(x=>x.uid===G.equip);if(!w||!canEquip(G.ext.cur,w))G.equip=bestFor(G.ext.cur);G.ext.equips[G.ext.cur]=G.equip;return ok;};
const _newGameC=newGame;newGame=function(){_newGameC();G.ext.equips.rian=G.equip;saveGame();};
UI.partyView=function(A){A.sw=v=>{switchChar(v);this.renderMenu();};let h='<div class="hint">Cada uno lleva su propia arma equipada. La vida es compartida.</div><div class="glist">';
  for(const k of CH_ORDER){const c=CHARS[k];const on=G.ext.party.includes(k);const img=iconURL('ch'+k,SPR.chars[k].d[0],4);
    if(!on){h+='<div class="gem" style="opacity:.55"><img src="'+img+'" style="filter:brightness(0)"><span><b>???</b><small>Se une al vencer a '+esc(BOSSES[c.from].n)+'.</small></span></div>';continue;}
    const eu=k===G.ext.cur?G.equip:G.ext.equips[k];const w=G.weapons.find(x=>x.uid===eu);
    h+='<div class="gem'+(k===G.ext.cur?' cur':'')+'"><img src="'+img+'"><span><b>'+c.n+'</b>'+(c.t?' · '+WTYPE[c.t].n+'s':' · Todas las armas')+'<small><b>'+esc(c.hab)+':</b> '+esc(c.desc)+'</small><small>Arma: '+(w?esc(wName(w)):'ninguna')+'</small></span>'+(k===G.ext.cur?'<span class="badge">En juego</span>':'<button class="b sm pri" data-a="sw" data-v="'+k+'">Jugar</button>')+'</div>';}
  return h+'</div>';};
const _hudC=UI.hud.bind(UI);UI.hud=function(){_hudC();if(!G.player||G.mode==='title')return;$('wName').textContent=curChar().n+' · '+wName(G.weapon);$('bSwap').classList.toggle('hide',G.ext.party.length<2);};
