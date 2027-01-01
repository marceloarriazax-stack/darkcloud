// ===================== BOTÍN: RAREZAS, AFIJOS, LEGENDARIAS Y CONJUNTOS =====================
// Las armas que caen en el pozo traen rareza y afijos al azar. Las legendarias tienen un poder único y
// las de conjunto dan bonos cuando varios personajes llevan piezas del mismo conjunto.
// Datos en el arma: w.rar (0-4), w.afx [{k,v}], w.leg, w.set. Polvo de Alma en G.ext.alma.
const RARITY=[{n:'Común',col:'#e8e8e8'},{n:'Mágica',col:'#6aa8ff',na:[1,2]},{n:'Rara',col:'#ffd84a',na:[3,4]},{n:'Legendaria',col:'#ff9a3a',na:[2,3]},{n:'De conjunto',col:'#5aff7a',na:[2,2]}];
const AFFIX={crit:{n:'Prob. de crítico',u:'%',r:[3,8]},critd:{n:'Daño crítico',u:'%',r:[20,60]},vamp:{n:'Robo de vida',u:'%',r:[1,4]},oro:{n:'Oro encontrado',u:'%',r:[10,40]},
  absx:{n:'ABS ganado',u:'%',r:[10,30]},jefe:{n:'Daño a jefes y élites',u:'%',r:[10,30]},whpx:{n:'Durabilidad (WHP)',u:'%',r:[20,50]},espx:{n:'Recarga del ★',u:'%',r:[10,30]},
  regen:{n:'Vida al vencer',u:'',r:[1,4]},botin:{n:'Hallazgo de gemas y piezas',u:'%',r:[10,25]},dmg:{n:'Daño',u:'%',r:[5,12]},def:{n:'Daño recibido',u:'% menos',r:[4,10]}};
const LEGS={trueno:{n:'Eco del Trueno',d:'Cada 5.º golpe llama un rayo que hace 150% de daño extra.'},brasa:{n:'Corazón Ardiente',d:'Al vencer a un enemigo, explota y quema a los que están cerca.'},
  sed:{n:'Sed Eterna',d:'Cada golpe te cura 1% de tu vida máxima.'},eterna:{n:'Hoja Eterna',d:'No pierde WHP: nunca se rompe.'},gemaviva:{n:'Gema Viva',d:'Las gemas puestas en sus ranuras cuentan doble.'},
  errante:{n:'Filo Errante',d:'Los críticos también golpean a los enemigos cercanos (50%).'},avaricia:{n:'Avaricia del Pozo',d:'Los enemigos sueltan el doble de oro.'},compartida:{n:'Alma Compartida',d:'El ABS que gana también lo reciben las armas de tus compañeros (50%).'}};
const SETS={cuarteto:{n:'Juramento del Cuarteto',b:{2:'+10% de daño para todos',3:'+20% de ABS',4:'El ★ se recarga el doble de rápido y +15% más de daño'}},
  velmora:{n:'Legado de Velmora',b:{2:'+15% de oro',3:'Todos reciben 10% menos daño',4:'+2 de vida por golpe y +20% de daño a jefes'}}};
const ALMA_GAIN=[1,3,6,12,12];
const _defExtB=defaultExt;defaultExt=function(){const d=_defExtB();d.alma=0;return d;};
function partyWeapons(){const out=[];for(const k of G.ext.party){const uid=k===G.ext.cur?G.equip:G.ext.equips[k];const w=G.weapons.find(x=>x.uid===uid);if(w)out.push(w);}return out;}
function setCount(id){return partyWeapons().filter(w=>w.set===id).length;}
function setBonus(k){let v=0;const c=setCount('cuarteto'),d=setCount('velmora');
  if(k==='dmg'){if(c>=2)v+=10;if(c>=4)v+=15;}if(k==='absx'&&c>=3)v+=20;if(k==='espx'&&c>=4)v+=100;
  if(k==='oro'&&d>=2)v+=15;if(k==='def'&&d>=3)v+=10;if(k==='jefe'&&d>=4)v+=20;if(k==='hit'&&d>=4)v+=2;return v;}
// suma de un bono: arma equipada + conjuntos + eco (si hay)
function B(k){const w=G.weapon;let v=0;if(w&&!w.fists&&w.afx)for(const a of w.afx)if(a.k===k)v+=a.v;v+=setBonus(k);if(typeof ecoBonus==='function')v+=ecoBonus(k);return v;}
function hasLeg(id){const w=G.weapon;return !!(w&&!w.fists&&w.leg===id);}
// ---------- tirar un arma ----------
function rollAffixes(n,tier,skip){const keys=Object.keys(AFFIX).filter(k=>!(skip||[]).includes(k));const out=[];for(let i=0;i<n&&keys.length;i++){const k=keys.splice(irand(0,keys.length-1),1)[0];out.push(rollAffix(k,tier));}return out;}
function rollAffix(k,tier){const r=AFFIX[k].r;return {k,v:Math.max(1,Math.round(rand(r[0],r[1])*(1+(tier-1)*.15)))};}
function rollRarity(minR){const f=G.floor||1;let r=Math.random()*100,rar=r<2&&f>=10?4:r<6&&f>=6?3:r<21?2:r<51?1:0;return Math.max(rar,minR||0);}
function lootWeapon(minR){const f=G.floor||1;const maxT=f<=5?1:f<=12?2:f<=20?3:f<=28?4:5;const t=irand(Math.max(1,maxT-1),maxT);const era=(typeof erasOpen==='function'&&erasOpen())?eraNow():0;
  const pool=Object.values(WEAPONS).filter(d=>d.tier===t&&d.t!=='pun'&&!(typeof RARE!=='undefined'&&RARE.includes(d.id))&&(!d.era||d.era<=era));const d=pick(pool.length?pool:[WEAPONS.e1]);
  const w=newWeapon(d.id);w.rar=rollRarity(minR);const R=RARITY[w.rar];if(R.na)w.afx=rollAffixes(irand(R.na[0],R.na[1]),d.tier);
  if(w.rar===3)w.leg=pick(Object.keys(LEGS));if(w.rar===4)w.set=pick(Object.keys(SETS));w.whp=maxWhp(w);return w;}
function giveLoot(w){if(!G.seenW.includes(w.id))G.seenW.push(w.id);const R=RARITY[w.rar||0];
  if(G.weapons.length>=MAX_WEAPONS){const g=salvageValue(w);G.gold+=g.oro;G.ext.alma+=g.alma;UI.toast('Mochila llena: desarmaste '+wDef(w).n+' ('+R.n+') por '+g.oro+' de oro y '+g.alma+' Polvo de Alma');return;}
  G.weapons.push(w);Snd.sfx(w.rar>=3?'evolve':'pick');UI.toast('¡'+R.n+'! '+wDef(w).n+(w.leg?' · '+LEGS[w.leg].n:w.set?' · '+SETS[w.set].n:''));}
function salvageValue(w){const t=wDef(w).tier||1;return {oro:Math.round(t*50*(1+(w.rar||0))),alma:ALMA_GAIN[w.rar||0]};}
// ---------- caídas ----------
const _killB=killEnemy;
killEnemy=function(e){const last=G._lastHit;_killB(e);if(G.mode!=='dungeon')return;
  const reg=B('regen');if(reg>0)G.hp=Math.min(G.hpMax,G.hp+reg);
  if(hasLeg('brasa')&&last){for(const o of G.enemies)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<55)_dmgB(o,{dmg:Math.max(1,Math.round(last*.6)),el:'fue'},Math.atan2(o.y-e.y,o.x-e.x),4);burst(e.x,e.y-6,'#ff6a2a',22,90);}
  const bt=B('botin');if(bt>0&&Math.random()<bt/100){if(Math.random()<.5&&typeof rollMat==='function')dropAt('mat',e.x,e.y,{id:rollMat()});else{const gs=Object.keys(GEMS).filter(k=>GEMS[k].price&&GEMS[k].unlock<=Math.ceil(G.floor/5));if(gs.length)dropAt('gem',e.x,e.y,{id:pick(gs)});}}
  const ch=e.boss?1:e.elite?.1:.015;if(Math.random()<ch)dropAt('wpn',e.x,e.y-4,{w:lootWeapon(e.boss?2:0)});};
const _interactB=interact;
interact=function(o){const wasChest=o.type==='chest'&&!o.open;_interactB(o);if(wasChest&&o.open&&G.mode==='dungeon'&&Math.random()<(o.secret?.3:.08))dropAt('wpn',o.x,o.y+6,{w:lootWeapon(o.secret?1:0)});};
const _dropB=dropAt;
dropAt=function(type,x,y,o){if(type==='coin'&&o&&o.val){let m=1+B('oro')/100;if(hasLeg('avaricia'))m*=2;o=Object.assign({},o,{val:Math.max(1,Math.round(o.val*m))});}return _dropB(type,x,y,o);};
const _updDropsB=updateDrops;
updateDrops=function(dt){const p=G.player;if(p)for(const o of G.drops){if(o.type!=='wpn'||o.gone)continue;if(o.t>.4&&Math.hypot(p.x-o.x,p.y-o.y)<12){o.gone=true;giveLoot(o.w);}}_updDropsB(dt);};
const _drawDropB=drawDrop;
drawDrop=function(c,o){if(o.type!=='wpn')return _drawDropB(c,o);const im=weaponSprite(o.w),col=RARITY[o.w.rar||0].col;const bob=Math.round(Math.sin(G.time*4+o.x)*1.5),z=Math.round(o.z||0);
  shadow(c,o.x,o.y,8);c.fillStyle=col;c.globalAlpha=.25+Math.sin(G.time*6)*.1;c.fillRect(Math.round(o.x-3),Math.round(o.y-34-z),6,34);c.globalAlpha=1;c.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height-4-z+bob));};
// ---------- efectos en combate ----------
const _dmgB=damageEnemy;
damageEnemy=function(e,res,ang,kb){const w=G.weapon;if(!w||w.fists||!res||e.dead)return _dmgB(e,res,ang,kb);
  if(!res.crit&&Math.random()*100<B('crit')){res.crit=true;res.dmg=Math.round(res.dmg*1.5);}
  if(res.crit&&B('critd'))res.dmg=Math.round(res.dmg*(1+B('critd')/150));
  let m=1+B('dmg')/100;if(e.boss||e.elite)m+=B('jefe')/100;res.dmg=Math.max(1,Math.round(res.dmg*m));G._lastHit=res.dmg;
  _dmgB(e,res,ang,kb);
  let heal=res.dmg*B('vamp')/100+setBonus('hit');if(hasLeg('sed'))heal+=G.hpMax*.01;if(heal>0)G.hp=Math.min(G.hpMax,G.hp+Math.max(1,Math.round(heal)));
  if(hasLeg('trueno')){G._hitN=(G._hitN||0)+1;if(G._hitN%5===0&&!e.dead){G.fx.push({k:'bolt',x1:e.x+rand(-6,6),y1:e.y-70,x2:e.x,y2:e.y-6,t:0,life:.25});_dmgB(e,{dmg:Math.round(res.dmg*1.5),el:'ray',crit:false},ang,0);}}
  if(hasLeg('errante')&&res.crit){for(const o of G.enemies)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<45)_dmgB(o,{dmg:Math.max(1,Math.round(res.dmg*.5))},Math.atan2(o.y-e.y,o.x-e.x),3);}};
const _absB=addAbs;
addAbs=function(v){const m=1+B('absx')/100;_absB(v*m);if(hasLeg('compartida')){for(const w of partyWeapons())if(w.uid!==G.equip&&w.lv<wMaxLv(w))w.abs=Math.min(absNeed(w),w.abs+v*.5);}};
const _whpB=maxWhp;
maxWhp=function(w){const b=_whpB(w);if(!w||w.fists||!w.afx)return b;let x=0;for(const a of w.afx)if(a.k==='whpx')x+=a.v;return Math.round(b*(1+x/100));};
const _useWhpB=useWhp;useWhp=function(n){if(hasLeg('eterna'))return;return _useWhpB(n);};
const _wStatsB=wStats;
wStats=function(w){const s=_wStatsB(w);if(w&&w.leg==='gemaviva')for(const g of w.gems)if(g&&GEMS[g])addStats(s,GEMS[g].s);return s;};
const _cdB=specCdMax;specCdMax=function(w){return _cdB(w)/(1+B('espx')/100);};
const _takenB=damageTaken;damageTaken=function(raw){const d=_takenB(raw);const r=Math.min(60,B('def'));return Math.max(1,Math.round(d*(1-r/100)));};
// ---------- en el menú ----------
function rarName(w){return RARITY[w.rar||0];}
function afxText(a){const A=AFFIX[a.k];return A.n+' '+(a.k==='def'?'-':'+')+a.v+(A.u==='% menos'?'%':A.u);}
function lootBlock(w,A){const R=rarName(w),t=wDef(w).tier||1;const eqd=!!equippedBy(w);const sv=salvageValue(w);const rc=2+(w.rar||0)*2,ro=150*t;
  A.refo=v=>{const i=+v;if(!w.afx||!w.afx[i])return;if(G.ext.alma<rc||G.gold<ro){UI.toast('Te falta Polvo de Alma u oro');return;}G.ext.alma-=rc;G.gold-=ro;const keep=w.afx.map(a=>a.k);w.afx[i]=rollAffixes(1,t,keep)[0]||rollAffix(w.afx[i].k,t);Snd.sfx('evolve');saveGame();UI.renderMenu();};
  A.salv=()=>{if(eqd){UI.toast('Primero quítasela a quien la usa');return;}if(G.weapons.length<2)return;UI.confirm('¿Desarmar '+wDef(w).n+'?','Recibes '+sv.oro+' de oro y '+sv.alma+' Polvo de Alma. Se pierde el arma y sus gemas.',()=>{G.weapons=G.weapons.filter(x=>x.uid!==w.uid);G.gold+=sv.oro;G.ext.alma+=sv.alma;Snd.sfx('break');saveGame();UI.detail=null;UI.openMenu('armas');},()=>{UI.openMenu('armas');UI.detail=w.uid;UI.renderMenu();},'Desarmar');};
  let h='<div class="rarbox" style="border-color:'+R.col+'"><b style="color:'+R.col+'">'+R.n+'</b>';
  if(w.afx&&w.afx.length)h+='<div class="afl">'+w.afx.map((a,i)=>'<div class="afr"><span>• '+esc(afxText(a))+'</span><button class="b sm" data-a="refo" data-v="'+i+'">Reforjar</button></div>').join('')+'</div><div class="mini">Reforjar cambia ese afijo por otro al azar: '+rc+' Polvo de Alma y '+ro+' de oro. Tienes '+G.ext.alma+' Polvo.</div>';
  else h+='<div class="mini">Sin afijos. Las armas que caen en el pozo pueden traer afijos, poderes legendarios o ser de conjunto.</div>';
  if(w.leg)h+='<div class="leg"><b>'+esc(LEGS[w.leg].n)+':</b> '+esc(LEGS[w.leg].d)+'</div>';
  if(w.set){const S=SETS[w.set],c=setCount(w.set);h+='<div class="setb"><b>'+esc(S.n)+'</b> ('+c+'/4 equipadas en el grupo)'+[2,3,4].map(n=>'<div class="'+(c>=n?'on':'')+'">'+n+' piezas: '+esc(S.b[n])+'</div>').join('')+'<div class="mini">Cuentan las armas de este conjunto que lleve cada personaje.</div></div>';}
  h+='<div class="row l"><button class="b sm danger" data-a="salv" '+(G.weapons.length<2?'disabled':'')+'>Desarmar ('+sv.oro+' oro, '+sv.alma+' Polvo)</button></div></div>';return h;}
const _wdB=UI.weaponDetail.bind(UI);
UI.weaponDetail=function(id,A){const h=_wdB(id,A);const w=G.weapons.find(x=>x.uid===id);if(!w)return h;const blk=lootBlock(w,A);const i=h.indexOf('<h3>Estadísticas</h3>');return i<0?h+blk:h.slice(0,i)+blk+h.slice(i);};
