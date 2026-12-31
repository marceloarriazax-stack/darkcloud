// ===================== SISTEMA DE ARMAS =====================
// Arma guardada: {uid,id,lv,abs,whp,base:{stats absorbidos},gems:[idGema|null],sphere:{n,s,col}|null}
const MAX_WEAPONS = 10;
function wDef(w){return w.id==='pun'?FISTS:WEAPONS[w.id];}
function newWeapon(id){const d=WEAPONS[id];const w={uid:uid(),id,lv:0,abs:0,whp:0,base:addStats(emptyStats(),d.s),gems:Array(TIER[d.tier].slots).fill(null),sphere:null};w.whp=maxWhp(w);return w;}
function fistsWeapon(){return {uid:'fists',id:'pun',lv:0,abs:0,whp:1,base:addStats(emptyStats(),FISTS.s),gems:[],sphere:null,fists:true};}
function wSlots(w){const d=wDef(w);return d.tier?TIER[d.tier].slots:0;}
function wMaxLv(w){const d=wDef(w);return d.tier?TIER[d.tier].max:0;}
function wStats(w){const s=Object.assign({},w.base);for(const g of w.gems)if(g&&GEMS[g])addStats(s,GEMS[g].s);if(w.sphere)addStats(s,w.sphere.s);return s;}
function maxWhp(w){if(w.fists)return 1;return 30+Math.floor(wStats(w).res*3);}
function absNeed(w){const d=wDef(w);return Math.round(40*(1+w.lv*.6)*(1+(d.tier-1)*.35));}
function absFull(w){return !w.fists&&w.lv<wMaxLv(w)&&w.abs>=absNeed(w);}
function wName(w){const d=wDef(w);return w.fists?d.n:d.n+' +'+w.lv;}
function attackCd(w){const t=WTYPE[wDef(w).t];return t.cd*100/(100+wStats(w).vel*1.6);}
function wReach(w){return WTYPE[wDef(w).t].range;}

function levelUp(w){
  if(!absFull(w))return null;
  const d=wDef(w),gr=WTYPE[d.t].grow,before=Object.assign({},w.base);
  w.lv++;w.abs=0;addStats(w.base,gr);
  const absorbed=[];for(let i=0;i<w.gems.length;i++){const g=w.gems[i];if(g){addStats(w.base,GEMS[g].s);absorbed.push(GEMS[g].n);w.gems[i]=null;}}
  if(w.sphere){addStats(w.base,w.sphere.s);absorbed.push(w.sphere.n);w.sphere=null;}
  w.whp=maxWhp(w);
  const gained={};for(const k of STATS){const v=w.base[k]-before[k];if(v)gained[k]=v;}
  return {absorbed,gained};
}
function reqMet(w,req){for(const k in req)if((w.base[k]||0)<req[k])return false;return true;}
function evoOptions(w){const d=wDef(w);return d.ev.map(e=>({to:e.to,def:WEAPONS[e.to],req:e.req,ok:reqMet(w,e.req)}));}
function returnAttachments(w,bag){for(let i=0;i<w.gems.length;i++){const g=w.gems[i];if(g){bag.gems[g]=(bag.gems[g]||0)+1;w.gems[i]=null;}}if(w.sphere){bag.spheres.push(w.sphere);w.sphere=null;}}
function evolve(w,toId,bag){
  const opt=evoOptions(w).find(o=>o.to===toId);if(!opt||!opt.ok)return false;
  returnAttachments(w,bag);const nd=WEAPONS[toId];
  for(const k of STATS)w.base[k]=Math.max(w.base[k],nd.s[k]||0);
  w.id=toId;w.lv=0;w.abs=0;w.gems=Array(TIER[nd.tier].slots).fill(null);w.whp=maxWhp(w);
  if(!G.seenW.includes(toId))G.seenW.push(toId);
  return true;
}
function canBreak(w){return !w.fists&&w.lv>=5;}
function breakToSphere(w,bag){
  returnAttachments(w,bag);const s={};for(const k of STATS){const v=Math.floor(w.base[k]*.6);if(v>0)s[k]=v;}
  const sp={uid:uid(),n:'Esfera de '+wDef(w).n+' +'+w.lv,s,col:wDef(w).col};bag.spheres.push(sp);return sp;
}
// ---------- Daño ----------
function calcDamage(w,foe,kind){
  const s=wStats(w);let base=kind==='wave'?(s.mag*1.6+s.atq*.5):s.atq;if(kind==='combo')base*=1.4;
  let mult=1+(s[foe.fam]||0)/100;let weak=false,resist=false;const el=weaponTopElem(s);
  if(el){const v=s[el];if(foe.weak===el){mult*=1+v/55;weak=true;}else if(foe.resist===el){mult*=Math.max(.35,1-v/120);resist=true;}else mult*=1+v/250;}
  let dmg=base*mult*rand(.9,1.1);const crit=Math.random()<.06;if(crit)dmg*=1.5;
  return {dmg:Math.max(1,Math.round(dmg)),weak,resist,crit,el};
}
function damageTaken(raw){const w=G.weapon;const r=w?wStats(w).res:0;return Math.max(1,Math.round(raw*(1-r/(r+110))));}
function statSummary(s){const out=[];for(const k of STATS)if(s[k])out.push(STAT_SHORT[k]+' +'+s[k]);return out.join(', ');}
