// ===================== ECOS: ESPÍRITUS, BARAJADA, FUSIÓN Y LAZOS =====================
// Cada personaje lleva un Eco: un espíritu de un arcano que suma stats y un rasgo a su arma.
// Los Ecos se consiguen en la Barajada (tras jefes y a veces al bajar de piso), suben de nivel con el ABS
// y se fusionan en el pueblo. Pasar tiempo con los vecinos sube el lazo de su arcano y fortalece sus Ecos.
const ARCANA=[
  {id:'loco',n:'El Loco',col:'#f0e0a0',vec:'Pía',has:()=>true},{id:'mago',n:'El Mago',col:'#b48cff',vec:'Vela',has:()=>typeof erasOpen==='function'&&erasOpen()},
  {id:'sacer',n:'La Sacerdotisa',col:'#8ad8ff',vec:'Tama',has:()=>true},{id:'carro',n:'El Carro',col:'#ff8a6a',vec:'Brom',has:()=>true},
  {id:'fuerza',n:'La Fuerza',col:'#ffb04a',vec:'Nilo',has:()=>true},{id:'ermit',n:'El Ermitaño',col:'#a0a0c0',vec:'Abuelo Oren',has:()=>true},
  {id:'torre',n:'La Torre',col:'#ff6a6a',vec:'Ada',has:()=>hasB('torre')},{id:'estrella',n:'La Estrella',col:'#fff3a0',vec:'Ilsa',has:()=>true}];
const ARC_I={};ARCANA.forEach((a,i)=>ARC_I[a.id]=i);
const ECOS={};
function defE(id,n,arc,lv,tier,s,p){ECOS[id]={id,n,arc,lv,tier,s,p};}
defE('chispa','Chispa Errante','loco',1,1,{vel:6,mag:2,vie:4},{k:'espx',v:15,n:'Paso Ligero'});
defE('bufon','Bufón de Niebla','loco',9,2,{vel:12,mag:8,vie:10},{k:'botin',v:15,n:'Bolsillos Hondos'});
defE('vagabundo','Vagabundo Astral','loco',20,3,{vel:22,mag:14,vie:20,sag:10},{k:'crit',v:8,n:'Golpe de Suerte'});
defE('duende','Duende de Tinta','mago',2,1,{mag:8,fue:4},{k:'absx',v:12,n:'Mente Ávida'});
defE('alquimista','Alquimista de Humo','mago',11,2,{mag:16,fue:12,atq:4},{k:'fue',v:15,n:'Aliento de Fuego'});
defE('archimago','Archimago del Engranaje','mago',24,3,{mag:30,fue:18,ray:18},{k:'absx',v:25,n:'Sabiduría Antigua'});
defE('luciernaga','Luciérnaga Lunar','sacer',1,1,{mag:4,res:4,hie:4},{k:'heal',v:10,n:'Brillo Sanador'});
defE('sirena','Sirena de Espejo','sacer',10,2,{mag:12,res:10,hie:12},{k:'hie',v:15,n:'Aliento Helado'});
defE('oraculo','Oráculo de Plata','sacer',22,3,{mag:24,res:18,hie:20,sag:16},{k:'heal',v:25,n:'Marea de Vida'});
defE('yunque','Yunque Rodante','carro',3,1,{atq:6,res:4},{k:'dmg',v:6,n:'Ímpetu'});
defE('carroza','Carroza de Bronce','carro',12,2,{atq:14,res:10,roc:10},{k:'jefe',v:15,n:'Embestida'});
defE('auriga','Auriga de Hierro','carro',23,3,{atq:28,res:20,met:18,roc:18},{k:'dmg',v:15,n:'Carga Imparable'});
defE('cachorro','Cachorro de Piedra','fuerza',2,1,{atq:4,res:8},{k:'def',v:6,n:'Piel Dura'});
defE('leona','Leona de Granito','fuerza',13,2,{atq:12,res:16,bes:10},{k:'vamp',v:2,n:'Colmillo Voraz'});
defE('titan','Titán Dormido','fuerza',25,3,{atq:24,res:30,bes:18,roc:14},{k:'def',v:15,n:'Muralla Viva'});
defE('farolito','Farolito Viejo','ermit',3,1,{mag:6,sag:6},{k:'oro',v:15,n:'Ojo para el Oro'});
defE('monje','Monje de Ceniza','ermit',14,2,{mag:14,sag:14,nmu:10},{k:'evade',v:10,n:'Paso en Sombra'});
defE('sabio','Sabio de la Cueva','ermit',26,3,{mag:26,sag:24,nmu:20},{k:'regen',v:3,n:'Calma Interior'});
defE('ladrillo','Gólem de Ladrillo','torre',5,1,{res:10,atq:4},{k:'critd',v:25,n:'Derrumbe'});
defE('campanario','Campanario Roto','torre',15,2,{atq:16,res:12,ray:12},{k:'ray',v:15,n:'Pararrayos'});
defE('torrecaida','Torre Caída','torre',27,3,{atq:30,res:24,ray:20,arc:16},{k:'critd',v:50,n:'Fin del Mundo'});
defE('polvoest','Polvo de Estrella','estrella',4,1,{mag:6,sag:4,vel:4},{k:'crit',v:4,n:'Destello'});
defE('cometa','Cometa Niño','estrella',16,2,{mag:16,vel:10,sag:12},{k:'espx',v:25,n:'Estela'});
defE('estrellapozo','Estrella del Pozo','estrella',28,3,{mag:30,sag:26,vel:16,arc:18},{k:'absx',v:20,n:'Esperanza'});
const PASS_TXT={espx:'el ★ se recarga {v}% más rápido',botin:'+{v}% de hallazgo de gemas y piezas',crit:'+{v}% de prob. de crítico',absx:'+{v}% de ABS',heal:'al bajar de piso curas {v}% de vida',dmg:'+{v}% de daño',jefe:'+{v}% de daño a jefes y élites',
  def:'recibes {v}% menos daño',vamp:'robo de vida {v}%',oro:'+{v}% de oro',evade:'{v}% de esquivar un golpe',regen:'+{v} de vida al vencer',critd:'+{v}% de daño crítico',fue:'sus golpes suman Fuego +{v}',hie:'sus golpes suman Hielo +{v}',ray:'sus golpes suman Rayo +{v}'};
const ECO_MAX=8,LAZO_PTS=[0,1,3,6,10,15];
const LAZO_LINES={loco:['«¡Juguemos a que somos exploradores!»','«Dibujé el pozo. Tú estás en el dibujo.»','«Cuando sea grande quiero ser como tú.»'],mago:['«Te muestro un invento... no, no toques eso.»','«Cada engranaje es una idea que se mueve.»','«Contigo las locuras salen bien.»'],
  sacer:['«Tus heridas sanan más rápido cuando sonríes.»','«Te preparé un té. Es amargo, pero cura.»','«Confío en ti como en mis hierbas.»'],carro:['«¡Ayúdame a martillar! Así se aprende.»','«El acero recuerda cada golpe. Como uno.»','«Eres el mejor aprendiz que he tenido.»'],
  fuerza:['«Entrenemos. Diez vueltas al pueblo.»','«La fuerza no es no caer: es levantarse.»','«Te cuidaría la espalda en cualquier piso.»'],ermit:['«Siéntate. Te cuento del Velmora de antes.»','«El pozo da y el pozo quita.»','«Ya no me siento solo. Gracias.»'],
  torre:['«Desde aquí arriba se ve todo tu camino.»','«A veces hay que caer para ver más lejos.»','«Subiré la bandera por ti.»'],estrella:['«Esta gema se parece a tus ojos cuando ganas.»','«Cada estrella fue una piedra que no se rindió.»','«Brillas más que cualquier gema.»']};
const _defExtC=defaultExt;defaultExt=function(){const d=_defExtC();Object.assign(d,{ecos:[],ecoEq:{},lazos:{},libre:0,ecoGift:false});return d;};
function mkEco(id,lv){return {uid:uid(),id,lv:Math.max(lv||0,ECOS[id].lv),xp:0,inh:null};}
function ecoOf(ch){const u=G.ext.ecoEq[ch||G.ext.cur];return G.ext.ecos.find(e=>e.uid===u)||null;}
function lazoRank(arc){const p=G.ext.lazos[arc]||0;let r=0;for(let i=1;i<LAZO_PTS.length;i++)if(p>=LAZO_PTS[i])r=i;return r;}
function ecoStats(e){const D=ECOS[e.id],m=(1+(e.lv-D.lv)*.06)*(1+.08*lazoRank(D.arc)),s={};for(const k in D.s)s[k]=Math.round(D.s[k]*m);
  for(const p of [D.p,e.inh])if(p&&STATS.includes(p.k))s[p.k]=(s[p.k]||0)+p.v;return s;}
function ecoPasses(e){const D=ECOS[e.id];return [D.p].concat(e.inh&&e.inh.k!==D.p.k?[e.inh]:[]);}
function ecoBonus(k){const e=G.ext&&G.ext.ecos?ecoOf():null;if(!e)return 0;let v=0;for(const p of ecoPasses(e))if(p.k===k)v+=p.v;return v;}
function ecoNeed(e){return 15*e.lv+20;}
function passTxt(p){return (PASS_TXT[p.k]||p.k).replace('{v}',p.v);}
function ecoIcon(id){const D=ECOS[id],A=ARCANA[ARC_I[D.arc]];return iconURL('eco'+id,(()=>{const P=new Painter(12,16);P.r(0,0,12,16,A.col).r(1,1,10,14,'#1c1230').r(2,2,8,12,shade(A.col,-.55));
  const c=A.col,g=ARC_I[D.arc];if(g===0)P.e(6,8,2,2,c);else if(g===1){P.tri(6,4,8,9,4,9,c).tri(4,7,8,7,6,11,c);}else if(g===2){P.e(6,8,3,3,c).e(7,7,2,2,shade(c,-.55));}else if(g===3){P.e(6,8,3,3,c).e(6,8,1,1,shade(c,-.55)).r(2,8,8,1,c);}
  else if(g===4){P.r(4,5,4,6,c).r(3,6,6,3,c);}else if(g===5){P.r(5,4,2,2,c).r(4,6,4,5,c).p(6,8,'#fff');}else if(g===6){P.r(5,4,3,8,c).tri(4,4,6,2,8,4,c).p(6,7,shade(c,-.55));}else{P.r(6,3,1,10,c).r(2,8,9,1,c).p(6,8,'#fff');}
  for(let t=0;t<D.tier;t++)P.p(3+t*3,14,'#ffffff');P.outline(OUT);return P.cv;})(),3);}
// ---------- en combate: el eco suma sus stats al arma equipada ----------
const _wStatsC=wStats;wStats=function(w){const s=_wStatsC(w);if(G._ecoOn&&w&&!w.fists&&w.uid===G.equip&&G.ext&&G.ext.ecos){const e=ecoOf();if(e)addStats(s,ecoStats(e));}return s;};
function withEco(f){return function(){G._ecoOn=true;try{return f.apply(this,arguments);}finally{G._ecoOn=false;}};}
calcDamage=withEco(calcDamage);damageTaken=withEco(damageTaken);specCdMax=withEco(specCdMax);
const _hurtEco=hurtPlayer;hurtPlayer=function(raw,sx,sy){const p=G.player;if(p&&p.inv<=0&&G.mode==='dungeon'&&Math.random()*100<ecoBonus('evade')){p.inv=.4;addText(p.x,p.y-16,'Esquiva','#8ad8ff');return;}return _hurtEco(raw,sx,sy);};
const _absC=addAbs;addAbs=function(v){_absC(v);const e=G.ext&&G.ext.ecos?ecoOf():null;if(!e||e.lv>=40)return;e.xp+=v;let up=false;while(e.xp>=ecoNeed(e)&&e.lv<40){e.xp-=ecoNeed(e);e.lv++;up=true;}if(up)UI.toast(ECOS[e.id].n+' subió a nivel '+e.lv);};
// ---------- la Barajada ----------
function ecoPool(maxTier){return Object.values(ECOS).filter(d=>d.tier<=maxTier&&ARCANA[ARC_I[d.arc]].has());}
function shuffleCards(kind){const f=G.floor||1,mt=f<12?1:2;const cards=[];const ne=kind==='boss'?2:1;
  for(let i=0;i<ne;i++){const d=pick(ecoPool(mt));cards.push({t:'eco',id:d.id,lv:d.lv+irand(0,2)});}
  cards.push({t:'oro',v:Math.round(60+f*25)});cards.push(Math.random()<.5?{t:'alma',v:irand(2,4)}:{t:'gema'});
  while(cards.length<4)cards.push({t:'oro',v:Math.round(40+f*15)});for(let i=cards.length-1;i>0;i--){const j=irand(0,i);[cards[i],cards[j]]=[cards[j],cards[i]];}return cards;}
function cardLabel(c){if(c.t==='eco')return {img:ecoIcon(c.id),n:ECOS[c.id].n,s:ARCANA[ARC_I[ECOS[c.id].arc]].n+' · nivel '+c.lv};if(c.t==='oro')return {img:itemIcon('oro'),n:c.v+' de oro',s:'Oro'};
  if(c.t==='alma')return {img:itemIcon('polvo'),n:c.v+' Polvo de Alma',s:'Para reforjar afijos'};return {img:gemIcon(c.id||'filo'),n:GEMS[c.id||'filo'].n,s:'Gema'};}
UI.shuffle=function(kind){const cards=shuffleCards(kind);for(const c of cards)if(c.t==='gema'){const gs=Object.keys(GEMS).filter(k=>GEMS[k].price&&GEMS[k].unlock<=Math.ceil((G.floor||1)/5));c.id=pick(gs.length?gs:['filo']);}
  const A=this.acts={pk:v=>{const c=cards[+v];let msg='';
    if(c.t==='eco'){if(G.ext.ecos.length>=ECO_MAX){const e=ecoOf();if(e){e.xp+=c.lv*30;while(e.xp>=ecoNeed(e)&&e.lv<40){e.xp-=ecoNeed(e);e.lv++;}}msg='Tu compendio está lleno (8 Ecos): la carta se volvió experiencia para tu Eco.';}
      else{const e=mkEco(c.id,c.lv);G.ext.ecos.push(e);if(!ecoOf())G.ext.ecoEq[G.ext.cur]=e.uid;msg='¡'+ECOS[c.id].n+' se unió a tus Ecos! Equípalo en la pestaña Ecos del menú.';}}
    else if(c.t==='oro'){G.gold+=c.v;msg='Ganaste '+c.v+' de oro.';}else if(c.t==='alma'){G.ext.alma=(G.ext.alma||0)+c.v;msg='Ganaste '+c.v+' Polvo de Alma.';}else{G.bag.gems[c.id]=(G.bag.gems[c.id]||0)+1;msg='Ganaste '+GEMS[c.id].n+'.';}
    Snd.sfx('evolve');saveGame();
    let h='<h2>Barajada de Ecos</h2><div class="txt">'+esc(msg)+'</div><div class="cards">'+cards.map((x,i)=>{const L=cardLabel(x);return '<div class="card up'+(i===+v?' on':'')+'"><img src="'+L.img+'"><b>'+esc(L.n)+'</b><small>'+esc(L.s)+'</small></div>';}).join('')+'</div><div class="row"><button class="b pri" data-a="ok">Seguir</button></div>';
    this.acts={ok:()=>this.close()};this.show(h,true);}};
  const h='<h2>¡Barajada de Ecos!</h2><div class="txt">'+(kind==='boss'?'El alma del guardián se partió en cartas.':'Unas cartas brillan en el suelo.')+' Elige una.</div><div class="cards">'+cards.map((c,i)=>'<button class="card" data-a="pk" data-v="'+i+'"><span>?</span></button>').join('')+'</div>';
  this.show(h,true);this.acts=A;Snd.sfx('key');};
function whenFree(fn,tries){tries=tries||0;if(tries>40)return;if(UI.isOpen()||G.mode==='title'){setTimeout(()=>whenFree(fn,tries+1),700);return;}fn();}
const _killC=killEnemy;killEnemy=function(e){_killC(e);if(e.boss&&G.mode==='dungeon')setTimeout(()=>whenFree(()=>{if(G.mode==='dungeon')UI.shuffle('boss');}),1600);};
const _floorC=enterFloor;enterFloor=function(f){const prev=G.mode==='dungeon'?G.floor:0;_floorC(f);if(!prev||f!==prev+1)return;
  const h=ecoBonus('heal');if(h>0){G.hp=Math.min(G.hpMax,G.hp+Math.round(G.hpMax*h/100));}
  if(Math.random()<.15)setTimeout(()=>whenFree(()=>{if(G.mode==='dungeon')UI.shuffle('floor');}),700);};
const _townC=enterTown;enterTown=function(msg){const from=G.mode;_townC(msg);if((from==='dungeon'||from==='dead')&&G.ext.libre<3)G.ext.libre++;};
// ---------- fusión ----------
function fuseArc(a,b){if(a===b)return a;let r=(a+b+1)%8;if(r===a||r===b)r=(a+b+3)%8;if(r===a||r===b)r=(r+1)%8;return r;}
function fuseResult(ea,eb){const A=ECOS[ea.id],Bd=ECOS[eb.id];const ai=ARC_I[A.arc],bi=ARC_I[Bd.arc],ri=fuseArc(ai,bi),arc=ARCANA[ri];const rk=lazoRank(arc.id);
  const L=Math.floor((ea.lv+eb.lv)/2)+1+Math.floor(rk/2);const maxT=rk>=3?3:2;let cand=Object.values(ECOS).filter(d=>d.arc===arc.id&&d.tier<=maxT).sort((x,y)=>x.lv-y.lv);
  let pickD=cand.filter(d=>d.lv<=L).pop()||cand[0];if(ai===bi&&(pickD.id===A.id||pickD.id===Bd.id)){const alt=cand.filter(d=>d.id!==A.id&&d.id!==Bd.id);if(alt.length)pickD=alt.filter(d=>d.lv<=L).pop()||alt[0];}
  return {id:pickD.id,lv:Math.max(L,pickD.lv),inh:A.p,arc,rk,maxT};}
// ---------- pestaña Ecos ----------
UI.ecoSel=[];
UI.tabs=function(){const T=[['armas','Armas'],['equipo','Equipo'],['ecos','Ecos'],['bolsa','Bolsa'],['arbol','Árbol'],['bestias','Bestiario'],['ajustes','Ajustes']];
  return '<div class="tabs">'+T.map(([k,n])=>'<button class="tab'+(this.menuTab===k?' on':'')+'" data-a="tab" data-v="'+k+'">'+n+'</button>').join('')+'<button class="tab x" data-a="x">✕</button></div>';};
const _setC=UI.settings.bind(UI);UI.settings=function(A){if(this.menuTab==='ecos')return this.ecoView(A);return _setC(A);};
UI.ecoView=function(A){const town=G.mode==='town';const sel=this.ecoSel.filter(u=>G.ext.ecos.some(e=>e.uid===u));this.ecoSel=sel;
  A.eq=v=>{for(const k in G.ext.ecoEq)if(G.ext.ecoEq[k]===v)delete G.ext.ecoEq[k];G.ext.ecoEq[G.ext.cur]=v;Snd.sfx('pick');saveGame();this.renderMenu();};
  A.une=()=>{delete G.ext.ecoEq[G.ext.cur];saveGame();this.renderMenu();};
  A.fs=v=>{const i=this.ecoSel.indexOf(v);if(i>=0)this.ecoSel.splice(i,1);else{this.ecoSel.push(v);if(this.ecoSel.length>2)this.ecoSel.shift();}this.renderMenu();};
  A.fuse=()=>{if(!town||this.ecoSel.length<2)return;const [a,b]=this.ecoSel.map(u=>G.ext.ecos.find(e=>e.uid===u));const r=fuseResult(a,b);
    G.ext.ecos=G.ext.ecos.filter(e=>e!==a&&e!==b);for(const k in G.ext.ecoEq)if(G.ext.ecoEq[k]===a.uid||G.ext.ecoEq[k]===b.uid)delete G.ext.ecoEq[k];
    const n=mkEco(r.id,r.lv);if(r.inh&&r.inh.k!==ECOS[r.id].p.k)n.inh=r.inh;G.ext.ecos.push(n);if(!ecoOf())G.ext.ecoEq[G.ext.cur]=n.uid;this.ecoSel=[];Snd.sfx('evolve');saveGame();
    this.alert('¡Fusión!',esc(ECOS[r.id].n)+' ('+esc(r.arc.n)+', nivel '+n.lv+') nació de la fusión.'+(n.inh?'<br>Heredó el rasgo: '+esc(n.inh.n)+' ('+esc(passTxt(n.inh))+').':''),()=>{this.openMenu('ecos');});};
  A.lz=v=>{const a=ARCANA[ARC_I[v]];if(!town||G.ext.libre<1||!a.has())return;G.ext.libre--;const before=lazoRank(v);const e=ecoOf();const pts=1+(e&&ECOS[e.id].arc===v?1:0);G.ext.lazos[v]=(G.ext.lazos[v]||0)+pts;const after=lazoRank(v);
    const L=LAZO_LINES[v];Snd.sfx(after>before?'level':'pick');saveGame();this.alert('Con '+a.vec,'<i>'+L[Math.min(L.length-1,before%L.length)]+'</i><br><br>'+(after>before?'¡Tu lazo con '+esc(a.vec)+' ('+esc(a.n)+') subió a rango '+after+'! Los Ecos de '+esc(a.n)+' son '+(8*after)+'% más fuertes'+(after===3?' y ya puedes crear su Eco mayor por fusión':'')+'.':'El lazo con '+esc(a.vec)+' creció (+'+pts+(pts>1?', tu Eco es de su arcano':'')+').'),()=>{this.openMenu('ecos');});};
  const ch=curChar(),e=ecoOf();let h='<div class="hint">Cada personaje lleva un Eco que suma sus stats y su rasgo al arma. Los Ecos suben de nivel con el ABS que juntas.</div>';
  h+='<h3>'+esc(ch.n)+'</h3>'+(e?ecoCard(e,'<button class="b sm" data-a="une">Quitar</button>'):'<div class="txt">Sin Eco. Elige uno abajo.</div>');
  const others=G.ext.party.filter(k=>k!==G.ext.cur).map(k=>{const x=ecoOf(k);return CHARS[k].n+': '+(x?ECOS[x.id].n+' (nv '+x.lv+')':'sin Eco');});if(others.length)h+='<div class="mini">'+esc(others.join(' · '))+'</div>';
  h+='<h3>Compendio ('+G.ext.ecos.length+'/'+ECO_MAX+')</h3>';if(!G.ext.ecos.length)h+='<div class="txt">Aún no tienes Ecos. Salen en la Barajada, después de cada jefe y a veces al bajar de piso.</div>';
  for(const x of G.ext.ecos){if(e&&x.uid===e.uid)continue;const who=Object.keys(G.ext.ecoEq).find(k=>G.ext.ecoEq[k]===x.uid);
    h+=ecoCard(x,(who?'<span class="mini">Lo lleva '+esc(CHARS[who].n)+'</span> ':'')+'<button class="b sm pri" data-a="eq" data-v="'+x.uid+'">Dar a '+esc(ch.n)+'</button>'+(town?' <button class="b sm'+(sel.includes(x.uid)?' on':'')+'" data-a="fs" data-v="'+x.uid+'">'+(sel.includes(x.uid)?'✓ Fusión':'Fusión')+'</button>':''));}
  if(e&&town)h+='<div class="row l"><button class="b sm'+(sel.includes(e.uid)?' on':'')+'" data-a="fs" data-v="'+e.uid+'">'+(sel.includes(e.uid)?'✓ Fusionar a '+esc(ECOS[e.id].n):'Usar '+esc(ECOS[e.id].n)+' en una fusión')+'</button></div>';
  h+='<h3>Fusión</h3>';if(!town)h+='<div class="mini">Solo en el pueblo.</div>';else if(sel.length<2)h+='<div class="mini">Marca 2 Ecos con "Fusión". Se funden en uno nuevo: el arcano sale de la mezcla, el nivel es el promedio +1 y hereda el rasgo del primero que marcaste.</div>';
  else{const [a,b]=sel.map(u=>G.ext.ecos.find(x=>x.uid===u));const r=fuseResult(a,b);h+='<div class="fuse">'+esc(ECOS[a.id].n)+' + '+esc(ECOS[b.id].n)+' → <b style="color:'+r.arc.col+'">'+esc(ECOS[r.id].n)+'</b> ('+esc(r.arc.n)+', nivel '+r.lv+')'
    +(r.inh&&r.inh.k!==ECOS[r.id].p.k?'<br><small>Hereda: '+esc(r.inh.n)+'</small>':'')+(r.maxT<3?'<br><small>Con lazo rango 3 con '+esc(r.arc.vec)+' podrías crear el Eco mayor de '+esc(r.arc.n)+'.</small>':'')+'</div><div class="row l"><button class="b pri" data-a="fuse">Fusionar</button></div>';}
  h+='<h3>Lazos</h3><div class="mini">Tiempo libre: <b>'+G.ext.libre+'</b> (ganas 1 cada vez que vuelves del pozo, hasta 3). Si tu Eco es del mismo arcano, el lazo crece el doble.</div><div class="glist">';
  for(const a of ARCANA){const r=lazoRank(a.id),p=G.ext.lazos[a.id]||0,nx=LAZO_PTS[r+1];const ok=town&&G.ext.libre>0&&a.has();
    h+='<div class="gem'+(a.has()?'':' down')+'"><span><b style="color:'+a.col+'">'+esc(a.n)+'</b> · '+esc(a.vec)+' · rango '+r+'/5<small>'+(a.has()?(nx?'Próximo rango: '+p+'/'+nx:'Lazo completo'):'Aún no está en el pueblo')+' · Ecos de su arcano +'+(8*r)+'%</small></span><button class="b sm" data-a="lz" data-v="'+a.id+'" '+(ok?'':'disabled')+'>Pasar el rato</button></div>';}
  return h+'</div>';};
function ecoCard(e,btns){const D=ECOS[e.id],A=ARCANA[ARC_I[D.arc]],s=ecoStats(e);return '<div class="gem eco"><img src="'+ecoIcon(e.id)+'"><span><b style="color:'+A.col+'">'+esc(D.n)+'</b> · '+esc(A.n)+' · nv '+e.lv
  +'<small>'+esc(statSummary(s))+'</small><small>'+ecoPasses(e).map(p=>'<b>'+esc(p.n)+':</b> '+esc(passTxt(p))).join(' · ')+'</small>'+UI.bar('abs',e.lv>=40?100:100*e.xp/ecoNeed(e),e.lv>=40?'Nivel máximo':'XP '+Math.floor(e.xp)+'/'+ecoNeed(e))+'<div class="row l">'+btns+'</div></span></div>';}
// ---------- partidas: primer Eco y aviso de novedades ----------
function ecoGift(){if(G.ext.ecoGift)return;G.ext.ecoGift=true;if(!G.ext.ecos.length){const e=mkEco('chispa',1);G.ext.ecos.push(e);G.ext.ecoEq[G.ext.cur]=e.uid;}}
const _newC=newGame;newGame=function(){_newC();ecoGift();G.ext.news3=true;saveGame();};
const _loadEco=loadGame;loadGame=function(){const r=_loadEco.apply(this,arguments);if(G.ext&&!G.ext.news3){ecoGift();G.ext.news3=true;saveGame();
  setTimeout(()=>whenFree(()=>UI.alert('Armas más profundas','<b>Botín:</b> en el pozo caen armas Mágicas, Raras, Legendarias (con un poder único) y De conjunto. Puedes reforjar sus afijos o desarmarlas por Polvo de Alma.<br><br><b>Ecos:</b> cada personaje lleva un espíritu que refuerza su arma. Consigue más en la Barajada tras cada jefe y fusiónalos en el pueblo.<br><br><b>Lazos:</b> pasa el rato con los vecinos para que sus Ecos sean más fuertes. Te regalé a Chispa Errante para empezar.')),1800);}return r;};
