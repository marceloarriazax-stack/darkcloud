// ===================== INVENTARIO MEJORADO: ARMAS Y BOLSA =====================
UI.invF=null;UI.invSort='rango';UI.bagTab='obj';UI.bagSel=null;UI.gemF='todas';UI.allStats=false;
function wOwner(w){return ownerOfType(wDef(w).t);}
function cmpAtq(w){const eq=G.weapon;if(eq.fists||eq.uid===w.uid||wOwner(w)!==G.ext.cur)return '';const d=wStats(w).atq-wStats(eq).atq;return d?' <b class="'+(d>0?'up':'down')+'">'+(d>0?'▲':'▼')+Math.abs(d)+'</b>':'';}
function wReady(w){return absFull(w)||evoOptions(w).some(o=>o.ok);}
function invList(){const f=UI.invF||G.ext.cur;let L=G.weapons.filter(w=>f==='todas'||wOwner(w)===f);
  const by={rango:(a,b)=>wDef(b).tier-wDef(a).tier||b.lv-a.lv,atq:(a,b)=>wStats(b).atq-wStats(a).atq,listas:(a,b)=>wReady(b)-wReady(a)||wDef(b).tier-wDef(a).tier,whp:(a,b)=>a.whp/maxWhp(a)-b.whp/maxWhp(b),rar:(a,b)=>(b.rar||0)-(a.rar||0)||wDef(b).tier-wDef(a).tier}[UI.invSort];
  return L.slice().sort((a,b)=>(b.uid===G.equip)-(a.uid===G.equip)||by(a,b));}
// ---------- Ventana de armas ----------
UI.weaponList=function(A){A.open=v=>{this.detail=v;this.renderMenu();};A.wf=v=>{this.invF=v;this.renderMenu();};A.ws=v=>{this.invSort=v;this.renderMenu();};
  const f=this.invF||G.ext.cur;const ready=G.weapons.filter(wReady).length;
  let h='<div class="invhead"><span>Armas <b>'+G.weapons.length+'/'+MAX_WEAPONS+'</b></span>'+(ready?'<span class="gold">'+ready+' lista'+(ready>1?'s':'')+' para subir o evolucionar</span>':'')+'</div>';
  h+='<div class="fchips">'+['todas',...CH_ORDER].map(k=>{const n=k==='todas'?G.weapons.length:G.weapons.filter(w=>wOwner(w)===k).length;if(k!=='todas'&&!n&&!G.ext.party.includes(k))return '';
    return '<button class="fc'+(f===k?' on':'')+'" data-a="wf" data-v="'+k+'">'+(k==='todas'?'Todas':CHARS[k].n)+' <small>'+n+'</small></button>';}).join('')+'</div>';
  h+='<div class="fchips sort"><span>Ordenar:</span>'+[['rango','Rango'],['rar','Rareza'],['atq','Ataque'],['listas','Listas'],['whp','Más gastadas']].map(([k,n])=>'<button class="fc sm'+(this.invSort===k?' on':'')+'" data-a="ws" data-v="'+k+'">'+n+'</button>').join('')+'</div>';
  const L=invList();if(!L.length)h+='<div class="txt">'+(G.weapons.length?'No hay armas de '+(CHARS[f]?CHARS[f].n:'')+'. Brom vende la primera de cada tipo.':'No tienes armas. Brom, el herrero, vende armas en el pueblo.')+'</div>';
  h+='<div class="wgrid">';for(const w of L){const d=wDef(w),s=wStats(w),mx=maxWhp(w),need=absNeed(w),el=weaponTopElem(s),by=equippedBy(w),own=wOwner(w),maxed=w.lv>=wMaxLv(w);
    const badges=[];if(w.rar&&typeof RARITY!=='undefined')badges.push('<span class="bd" style="background:'+RARITY[w.rar].col+';color:#111">'+RARITY[w.rar].n+(w.leg?' · '+LEGS[w.leg].n:'')+'</span>');if(by)badges.push('<span class="bd eq">'+(by===G.ext.cur?'Equipada':'La usa '+CHARS[by].n)+'</span>');if(absFull(w))badges.push('<span class="bd gold">¡Subir nivel!</span>');
    if(evoOptions(w).some(o=>o.ok))badges.push('<span class="bd gold">¡Evolucionar!</span>');if(w.whp<=mx*.25)badges.push('<span class="bd red">WHP baja</span>');if(canBreak(w)&&!evoOptions(w).length)badges.push('<span class="bd">Lista para esfera</span>');
    h+='<button class="wc2'+(by===G.ext.cur?' eq':'')+(wReady(w)?' full':'')+'" '+(w.rar?'style="border-color:'+RARITY[w.rar].col+'" ':'')+'data-a="open" data-v="'+w.uid+'"><div class="wtop"><img src="'+wIcon(w)+'"><span class="lvb">+'+w.lv+'</span>'+(el?'<span class="elb" style="background:'+ELEM_COL[el]+'">'+ELEM_NAME[el]+' '+s[el]+'</span>':'')+'</div>'
      +'<b style="color:'+d.col+'">'+esc(d.n)+'</b><small>'+WTYPE[d.t].n+' de '+CHARS[own].n+(G.ext.party.includes(own)?'':' (aún no llega)')+' · '+stars(d.tier)+'</small><small class="kst">ATQ <b>'+s.atq+'</b>'+cmpAtq(w)+' · RES '+s.res+' · VEL '+s.vel+' · MAG '+s.mag+'</small>'
      +this.bar('abs',maxed?100:100*w.abs/need,maxed?'Nivel máximo':'ABS '+Math.floor(w.abs)+'/'+need)+this.bar('whp'+(w.whp<=mx*.25?' low':''),100*w.whp/mx,'WHP '+w.whp+'/'+mx)
      +'<div class="slotdots">'+w.gems.map(g=>g?'<img src="'+gemIcon(g)+'">':'<i></i>').join('')+(w.sphere?'<img src="'+sphereIcon(w.sphere.col)+'">':'<i class="sp"></i>')+'</div>'+(badges.length?'<div class="bds">'+badges.join('')+'</div>':'')+'</button>';}
  return h+'</div>';};
// ficha del arma: pasar a la anterior o siguiente sin volver a la lista
const _wdI=UI.weaponDetail.bind(UI);UI.weaponDetail=function(id,A){const L=invList();const i=L.findIndex(w=>w.uid===id);
  A.prevw=()=>{if(L.length){this.detail=L[(i-1+L.length)%L.length].uid;this.renderMenu();}};A.nextw=()=>{if(L.length){this.detail=L[(i+1)%L.length].uid;this.renderMenu();}};A.allst=()=>{this.allStats=!this.allStats;this.renderMenu();};
  const nav=i>=0&&L.length>1?'<div class="wnav"><button class="b sm" data-a="prevw">◀</button><span>'+(i+1)+' de '+L.length+'</span><button class="b sm" data-a="nextw">▶</button></div>':'';
  return nav+_wdI(id,A);};
// estadísticas: solo las que importan, con opción de ver todas
const _stI=UI.statTable.bind(UI);UI.statTable=function(base,tot){if(this.allStats)return _stI(base,tot)+'<div class="row l"><button class="b sm" data-a="allst">Ver solo las que tiene</button></div>';
  const grp=[['Básicas',['atq','res','vel','mag']],['Elementos',ELEMS.filter(k=>tot[k])],['Contra familias',FAMS.filter(k=>tot[k])]];let h='<div class="stats">';
  for(const [n,ks] of grp){if(!ks.length)continue;h+='<div class="sg"><div class="sgn">'+n+'</div>';for(const k of ks){const b=base[k]||0,t=tot[k]||0,add=t-b,cap=k==='atq'||k==='res'||k==='mag'?150:99;
    h+='<div class="st"><span class="sk">'+STAT_NAME[k]+'</span><div class="sb"><i style="width:'+Math.min(100,100*b/cap)+'%;background:'+STAT_COL[k]+'"></i><i class="add" style="left:'+Math.min(100,100*b/cap)+'%;width:'+Math.min(100-Math.min(100,100*b/cap),100*add/cap)+'%"></i></div><span class="sv">'+b+(add?' <em>+'+add+'</em>':'')+'</span></div>';}h+='</div>';}
  return h+'</div><div class="row l"><button class="b sm" data-a="allst">Ver las 17 estadísticas</button></div>';};
// ---------- Bolsa ----------
function gemCat(g){if(g.unlock>=99)return 'jefe';const k=Object.keys(g.s);if(k.some(x=>FAMS.includes(x)))return 'fam';if(k.some(x=>ELEMS.includes(x)))return 'elem';return 'basica';}
function gemUseful(id){const out=[];for(const w of G.weapons)for(const o of evoOptions(w)){if(o.ok)continue;for(const k in GEMS[id].s)if(o.req[k]&&(w.base[k]||0)<o.req[k]){out.push(wDef(w).n+' → '+o.def.n);break;}}return [...new Set(out)];}
UI.bagView=function(A){const t=this.bagTab;A.bt=v=>{this.bagTab=v;this.bagSel=null;this.renderMenu();};A.sel=v=>{this.bagSel=this.bagSel===v?null:v;this.renderMenu();};A.gf=v=>{this.gemF=v;this.bagSel=null;this.renderMenu();};
  const w=G.weapon,freeSlot=!w.fists?w.gems.indexOf(null):-1;
  A.use=v=>{const it=G.bag.items;if(!(it[v]>0))return;
    if(v==='pan')usePotion();
    else if(v==='tonico'){const pn=it.pan||0;it.pan=0;usePotion();it.pan=pn;}
    else if(v==='polvo'){if(!repairEquipped()){this.toast(w.fists?'No llevas arma':'El arma equipada ya está reparada');return;}}
    else if(v==='pluma'){if(G.mode!=='dungeon'){this.toast('Solo sirve dentro del pozo');return;}it.pluma--;this.close();enterTown('La pluma te llevó de vuelta al pueblo');return;}
    else if(v==='fruto'){it.fruto--;G.hpMax+=20;G.hp=G.hpMax;Snd.sfx('level');this.toast('Vida máxima: '+G.hpMax);}
    if(!(it[v]>0))this.bagSel=null;saveGame();this.renderMenu();};
  A.putg=v=>{if(freeSlot<0||!(G.bag.gems[v]>0))return;G.bag.gems[v]--;w.gems[freeSlot]=v;Snd.sfx('pick');this.toast(GEMS[v].n+' puesta en '+wDef(w).n);if(!(G.bag.gems[v]>0))this.bagSel=null;saveGame();this.renderMenu();};
  A.puts=v=>{if(w.fists||w.sphere)return;const i=G.bag.spheres.findIndex(s=>s.uid===v);if(i<0)return;w.sphere=G.bag.spheres.splice(i,1)[0];Snd.sfx('pick');this.bagSel=null;saveGame();this.renderMenu();};
  const nI=Object.keys(ITEMS).reduce((a,k)=>a+(G.bag.items[k]||0),0),nG=Object.values(G.bag.gems).reduce((a,b)=>a+Math.max(0,b),0),nS=G.bag.spheres.length,nM=Object.values(G.ext.mats).reduce((a,b)=>a+Math.max(0,b),0);
  let h='<div class="invhead"><span>Oro <b class="gold">'+G.gold+'</b></span><span>Monstruos vencidos: '+G.stats.kills+'</span></div><div class="fchips">'+[['obj','Objetos',nI],['gem','Gemas',nG],['esf','Esferas',nS],['pza','Piezas',nM]].map(([k,n,c])=>'<button class="fc'+(t===k?' on':'')+'" data-a="bt" data-v="'+k+'">'+n+' <small>'+c+'</small></button>').join('')+'</div>';
  const tiles=[];let det='';const sel=this.bagSel;
  if(t==='obj'){for(const k in ITEMS){const n=G.bag.items[k]||0;if(!n)continue;tiles.push(['i'+k,itemIcon(k),n,ITEMS[k].n]);
      if(sel==='i'+k){const lbl={pan:'Comer',tonico:'Beber',polvo:'Reparar '+(w.fists?'arma':wDef(w).n),pluma:'Volver al pueblo',fruto:'Comer (+20 vida máx.)'}[k];
        det='<b>'+ITEMS[k].n+'</b> x'+n+'<div class="mini">'+ITEMS[k].desc+(k==='pan'||k==='tonico'?' Cura a '+curChar().n+'; a los demás dales pan en la pestaña Equipo.':'')+'</div><div class="row l"><button class="b sm pri" data-a="use" data-v="'+k+'">'+lbl+'</button></div>';}}}
  else if(t==='gem'){h+='<div class="fchips sort">'+[['todas','Todas'],['basica','Básicas'],['elem','Elementos'],['fam','Familias'],['jefe','De jefes']].map(([k,n])=>'<button class="fc sm'+(this.gemF===k?' on':'')+'" data-a="gf" data-v="'+k+'">'+n+'</button>').join('')+'</div>';
    const ids=Object.keys(G.bag.gems).filter(k=>G.bag.gems[k]>0&&GEMS[k]&&(this.gemF==='todas'||gemCat(GEMS[k])===this.gemF)).sort((a,b)=>GEMS[a].n.localeCompare(GEMS[b].n));
    for(const k of ids){tiles.push(['g'+k,gemIcon(k),G.bag.gems[k],GEMS[k].n,gemUseful(k).length]);
      if(sel==='g'+k){const use=gemUseful(k);det='<b>'+esc(GEMS[k].n)+'</b> x'+G.bag.gems[k]+'<div class="chips">'+Object.keys(GEMS[k].s).map(s=>'<span class="chip ok">'+STAT_SHORT[s]+' +'+GEMS[k].s[s]+'</span>').join('')+'</div>'
        +(use.length?'<div class="mini">Te sirve para evolucionar: '+esc(use.slice(0,3).join(', '))+(use.length>3?' y '+(use.length-3)+' más':'')+'</div>':'')+(FUSE[k]&&hasB('taller')?'<div class="mini">Lino, en el Taller de Gemas, junta 3 en una '+esc(GEMS[FUSE[k]].n)+'.</div>':'')
        +'<div class="row l">'+(freeSlot>=0?'<button class="b sm pri" data-a="putg" data-v="'+k+'">Poner en '+esc(wDef(w).n)+'</button>':'<span class="mini">'+(w.fists?'No llevas arma.':'Tu arma no tiene ranuras libres: súbela de nivel para absorber las que tiene.')+'</span>')+'</div>';}}}
  else if(t==='esf'){for(const s of G.bag.spheres){tiles.push(['s'+s.uid,sphereIcon(s.col),1,s.n]);
      if(sel==='s'+s.uid)det='<b>'+esc(s.n)+'</b><div class="chips">'+Object.keys(s.s).map(k=>'<span class="chip ok">'+STAT_SHORT[k]+' +'+s.s[k]+'</span>').join('')+'</div><div class="row l">'+(!w.fists&&!w.sphere?'<button class="b sm pri" data-a="puts" data-v="'+s.uid+'">Poner en '+esc(wDef(w).n)+'</button>':'<span class="mini">La ranura ◆ de tu arma está ocupada o no llevas arma.</span>')+'</div>';}}
  else{for(const k in MATS){const n=G.ext.mats[k]||0;if(!n)continue;tiles.push(['m'+k,matIconURL(k),n,MATS[k].n]);
      if(sel==='m'+k){const need=BUILDINGS.filter(b=>!hasB(b.id)&&b.cost[k]).map(b=>b.n+' (pide '+b.cost[k]+')').concat(typeof eraNeeds==='function'?eraNeeds(k):[]);det='<b>'+MATS[k].n+'</b> x'+n+'<div class="mini">'+(need.length?'Se usa en: '+esc(need.join(', '))+'.':'Ya no la necesita ninguna ruina ni era.')+'</div>';}}}
  if(det)h+='<div class="idet">'+det+'</div>';
  if(!tiles.length)h+='<div class="txt">'+({obj:'Sin objetos.',gem:'No tienes gemas de este tipo. Salen de cofres y monstruos, o cómpralas a Ilsa.',esf:'Ninguna todavía. Lleva un arma a +5 y conviértela en esfera desde su ficha.',pza:'Búscalas en cofres, vasijas y jefes del pozo.'})[t]+'</div>';
  h+='<div class="igrid">'+tiles.map(([id,src,n,name,star])=>'<button class="it'+(sel===id?' on':'')+'" data-a="sel" data-v="'+id+'"><img src="'+src+'">'+(n>1?'<span class="cnt">'+n+'</span>':'')+(star?'<span class="star">★</span>':'')+'<small>'+esc(name)+'</small></button>').join('')+'</div>';
  if(t==='gem')h+='<div class="mini">★ = te sirve para una evolución que te falta.</div>';
  return h;};
