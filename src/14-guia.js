// ===================== MEJORA 6: TUTORIAL Y COMPARAR ARMAS =====================
const TUT=[
  ['mover','Mueve al personaje con el lado izquierdo de la pantalla (o WASD).'],
  ['hablar','Habla con un vecino: acércate y toca Hablar. Brom vende armas, Ilsa gemas y Tama comida.'],
  ['pozo','Sube a la plaza del pozo y baja al piso 1.'],
  ['pelear','Toca ⚔ para atacar. Mantenlo apretado para cargar una onda mágica.'],
  ['llave','El monstruo con la llave dorada abre la escalera. Derrótalo y recógela.'],
  ['absorber','Tu arma bebe ABS al vencer monstruos. Cuando la barra brille, abre ☰ → Armas y súbela de nivel.'],
  ['gema','Pon gemas en las ranuras antes de subir de nivel: el arma se las queda para siempre.'],
  ['evolucion','Mira ☰ → Árbol: cuando lo absorbido cumple los requisitos, el arma evoluciona.'],
  ['especial','Toca ★ para el golpe especial. Cada tipo de arma tiene uno distinto.'],
  ['pueblo','Las ruinas del pueblo se reconstruyen con piezas del pozo. Acércate a una y toca Construir.']];
function tutDone(k){if(!G.ext||G.ext.tut[k])return;G.ext.tut[k]=1;Snd.sfx('pick');}
function tutCheck(){const T=G.ext.tut;if(G.mode==='dungeon')T.pozo=1;if(G.stats.kills>0)T.pelear=1;if(G.hasKey||G.maxFloor>1)T.llave=1;
  if(G.weapons.some(w=>w.lv>0||wDef(w).tier>1))T.absorber=1;if(G.weapons.some(w=>w.gems.some(g=>g)||wDef(w).tier>1))T.gema=1;if(G.weapons.some(w=>wDef(w).tier>1))T.evolucion=1;if(G.ext.built.length)T.pueblo=1;}
UI.tipT=0;
const _tickG=UI.tick.bind(UI);UI.tick=function(dt){_tickG(dt);this.tipT-=dt;if(this.tipT>0)return;this.tipT=.4;const el=$('tip');
  if(!G.ext||G.ext.tutOff||(G.mode!=='town'&&G.mode!=='dungeon')){el.classList.add('hide');return;}tutCheck();const s=TUT.find(([k])=>!G.ext.tut[k]);
  if(!s){el.classList.add('hide');return;}if(s[0]==='pueblo'&&G.mode!=='town'){el.classList.add('hide');return;}el.classList.remove('hide');if(el.dataset.k!==s[0]){el.dataset.k=s[0];el.textContent='Consejo: '+s[1];}};
let _tutLast=null;
const _updG=update;update=function(dt){_updG(dt);const p=G.player;if(!p||G.ext.tut.mover)return;if(!_tutLast)_tutLast={x:p.x,y:p.y};if(Math.hypot(p.x-_tutLast.x,p.y-_tutLast.y)>48)tutDone('mover');};
const _npcG=UI.npc.bind(UI);UI.npc=function(o){tutDone('hablar');_npcG(o);};
const _treeG=UI.treeView.bind(UI);UI.treeView=function(A){tutDone('evolucion');return _treeG(A);};
const _specG=doSpecial;doSpecial=function(){if(G.player&&!G.weapon.fists&&!(G.player.specCd>0))tutDone('especial');_specG();};
const _buildG=UI.buildMenu.bind(UI);UI.buildMenu=function(b){tutDone('pueblo');_buildG(b);};
const _setG=UI.settings.bind(UI);UI.settings=function(A){A.tut=()=>{G.ext.tutOff=!G.ext.tutOff;saveGame();this.renderMenu();};A.tutr=()=>{G.ext.tut={};G.ext.tutOff=false;_tutLast=null;saveGame();this.renderMenu();};
  return '<div class="col"><button class="b tg'+(G.ext.tutOff?'':' pri')+'" data-a="tut">Consejos en pantalla: '+(G.ext.tutOff?'No':'Sí')+'</button><button class="b" data-a="tutr">Repetir los consejos desde el principio</button></div><br>'+_setG(A);};
// ---------- comparar armas ----------
const KEYSTATS=['atq','res','vel','mag'];
function cmpChips(w,ref){const a=wStats(w),b=wStats(ref);const out=[];for(const k of STATS){const d=(a[k]||0)-(b[k]||0);if(!d)continue;if(!KEYSTATS.includes(k)&&!a[k]&&!b[k])continue;
  out.push('<span class="chip '+(d>0?'ok':'no')+'">'+STAT_SHORT[k]+' '+(d>0?'▲':'▼')+Math.abs(d)+'</span>');}return out.length?out.join(''):'<span class="chip">Iguales</span>';}
function cardLine(w){const s=wStats(w),el=weaponTopElem(s);const eq=G.weapon;let h='ATQ '+s.atq+(el?' · '+ELEM_NAME[el]+' '+s[el]:'');
  const own=ownerOfType(wDef(w).t);if(own&&own!==G.ext.cur)h+=' · arma de '+CHARS[own].n+(G.ext.party.includes(own)?'':' (aún no llega)');
  else if(!eq.fists&&eq.uid!==w.uid){const d=s.atq-wStats(eq).atq;if(d)h+=' <b class="'+(d>0?'up':'down')+'">'+(d>0?'▲':'▼')+Math.abs(d)+' ATQ</b>';}
  if(evoOptions(w).some(o=>o.ok))h+=' <b class="gold">¡Puede evolucionar!</b>';return h;}
function evoAdvice(w){const ev=evoOptions(w);if(!ev.length)return '';const lvLeft=wMaxLv(w)-w.lv;
  if(ev.some(o=>o.ok))return '<div class="tipbox">Conviene evolucionar ahora: ganas ranuras, nivel máximo más alto y te quedas con todo lo absorbido.</div>';
  const o=ev.slice().sort((a,b)=>missTotal(w,a)-missTotal(w,b))[0];const miss=Object.keys(o.req).filter(k=>(w.base[k]||0)<o.req[k]);
  const sug=miss.map(k=>{const gems=Object.keys(G.bag.gems).filter(g=>G.bag.gems[g]>0&&GEMS[g]&&GEMS[g].s[k]);return STAT_SHORT[k]+' '+(o.req[k]-(w.base[k]||0))+(gems.length?' (tienes '+gems.map(g=>GEMS[g].n+' x'+G.bag.gems[g]).join(', ')+')':' (búscalo en gemas)');});
  return '<div class="tipbox">Lo más cercano: <b>'+esc(o.def.n)+'</b>. Te falta '+esc(sug.join('; '))+'. '+(lvLeft>0?'Le quedan '+lvLeft+' niveles para absorberlo.':'Ya no sube más: convierte otra arma en esfera para darle lo que falta.')+'</div>';}
function missTotal(w,o){let s=0;for(const k in o.req)s+=Math.max(0,o.req[k]-(w.base[k]||0));return s;}
const _lvlUpG=levelUp;levelUp=function(w){const r=_lvlUpG(w);if(r&&w.lv>=wMaxLv(w)&&!evoOptions(w).some(o=>o.ok)&&evoOptions(w).length)setTimeout(()=>UI.toast(wDef(w).n+' llegó a su nivel máximo: revisa qué le falta para evolucionar'),1200);return r;};
const _hudG=UI.hud;UI.hud=function(){_hudG.call(UI);if(G.player&&G.mode!=='title'&&G.weapons.some(w=>evoOptions(w).some(o=>o.ok)))$('bMenu').classList.add('ping');};
