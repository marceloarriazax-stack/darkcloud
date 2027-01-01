// ===================== VIDA PROPIA PARA CADA PERSONAJE =====================
// G.hp es la vida del personaje activo. La de los demás se guarda en G.ext.hps. Todos comparten la vida máxima (frutos y posada suben la de todos).
function HPS(){return G.ext.hps||(G.ext.hps={});}
function hpOf(cid){if(cid===G.ext.cur)return G.hp;const v=HPS()[cid];return v===undefined?G.hpMax:Math.max(0,Math.min(G.hpMax,v));}
function setHp(cid,v){v=Math.max(0,Math.min(G.hpMax,Math.round(v)));if(cid===G.ext.cur)G.hp=v;else HPS()[cid]=v;}
function isDown(cid){return hpOf(cid)<=0;}
function healAll(){for(const k of G.ext.party)setHp(k,G.hpMax);}
function aliveOthers(){return G.ext.party.filter(k=>k!==G.ext.cur&&hpOf(k)>0);}
// cambiar de personaje: guardar la vida del que sale y cargar la del que entra
const _switchV=switchChar;switchChar=function(to){if(!G.ext.party.includes(to)||to===G.ext.cur)return;
  if(isDown(to)){UI.toast(CHARS[to].n+' está sin fuerzas. Reanímalo con un Tónico (menú → Equipo) o vuelve al pueblo');return;}
  const from=G.ext.cur;HPS()[from]=G.hp;const nv=hpOf(to);_switchV(to);G.hp=nv;delete HPS()[to];};
cycleChar=function(){const p=G.ext.party;if(p.length<2)return;const i=p.indexOf(G.ext.cur);for(let s=1;s<p.length;s++){const k=p[(i+s)%p.length];if(!isDown(k)){switchChar(k);return;}}UI.toast('Los demás están sin fuerzas');};
// si cae el activo y queda alguien en pie, entra el siguiente; si caen todos, vale la capilla o se vuelve al pueblo
const _dieV=playerDie;playerDie=function(){if(G.mode==='dungeon'){const next=aliveOthers()[0];if(next){const fallen=G.ext.cur;G.hp=0;HPS()[fallen]=0;
    const nv=hpOf(next);_switchV(next);G.hp=nv;delete HPS()[next];G.player.inv=1.6;G.shake=.4;burst(G.player.x,G.player.y-8,'#ff8a8a',20,70);
    UI.toast(CHARS[fallen].n+' cayó. ¡Ahora sigue '+CHARS[next].n+'!');return;}}_dieV();};
// el pueblo y el manantial curan a todo el grupo
const _townV=enterTown;enterTown=function(msg){_townV(msg);healAll();};
const _interactV=interact;interact=function(o){const spring=o.type==='spring'&&!o.used;_interactV(o);if(spring&&o.used){healAll();UI.toast('El manantial cura a todo el grupo');}};
// un compañero nuevo llega con la vida llena
const _unlockV=unlockChar;unlockChar=function(cid,silent){const r=_unlockV(cid,silent);if(r)HPS()[cid]=G.hpMax;return r;};
// al cargar: completar vidas que falten
const _loadV=loadGame;loadGame=function(){const ok=_loadV();if(ok){G.ext.hps=G.ext.hps||{};for(const k of G.ext.party)if(k!==G.ext.cur&&HPS()[k]===undefined)HPS()[k]=G.hpMax;delete HPS()[G.ext.cur];}return ok;};
const _defExtV=defaultExt;defaultExt=function(){const e=_defExtV();e.hps={};return e;};
// menú Equipo: vida de cada uno, dar pan y reanimar
UI.partyView=function(A){A.sw=v=>{switchChar(v);this.renderMenu();};
  A.feed=v=>{const it=G.bag.items;if(!(it.pan>0))return;it.pan--;setHp(v,hpOf(v)+40);Snd.sfx('heal');this.renderMenu();};
  A.rev=v=>{const it=G.bag.items;if(!(it.tonico>0))return;it.tonico--;setHp(v,Math.round(G.hpMax*.6));Snd.sfx('evolve');this.toast(CHARS[v].n+' vuelve a estar en pie');this.renderMenu();};
  let h='<div class="hint">Cada uno lleva su propia arma y su propia vida. Si cae el que juegas, entra el siguiente. En el pueblo y en los manantiales se curan todos.</div><div class="glist">';
  for(const k of CH_ORDER){const c=CHARS[k];const on=G.ext.party.includes(k);const img=iconURL('ch'+k,SPR.chars[k].d[0],4);
    if(!on){h+='<div class="gem" style="opacity:.55"><img src="'+img+'" style="filter:brightness(0)"><span><b>???</b><small>Se une al vencer a '+esc(BOSSES[c.from].n)+'.</small></span></div>';continue;}
    const eu=k===G.ext.cur?G.equip:G.ext.equips[k];const w=G.weapons.find(x=>x.uid===eu);const hp=hpOf(k),down=hp<=0;
    let btns='';if(k===G.ext.cur)btns='<span class="badge">En juego</span>';else{btns='<button class="b sm pri" data-a="sw" data-v="'+k+'" '+(down?'disabled':'')+'>Jugar</button>';}
    if(down)btns+='<button class="b sm" data-a="rev" data-v="'+k+'" '+((G.bag.items.tonico||0)>0?'':'disabled')+'>Reanimar (Tónico x'+(G.bag.items.tonico||0)+')</button>';
    else if(hp<G.hpMax&&k!==G.ext.cur)btns+='<button class="b sm" data-a="feed" data-v="'+k+'" '+((G.bag.items.pan||0)>0?'':'disabled')+'>Dar pan (x'+(G.bag.items.pan||0)+')</button>';
    h+='<div class="gem'+(k===G.ext.cur?' cur':'')+(down?' down':'')+'"><img src="'+img+'"><span><b>'+c.n+'</b>'+(' · '+WTYPE[c.t].n+'s')+this.bar('hpm'+(down?' low':''),100*hp/G.hpMax,down?'Sin fuerzas':'Vida '+Math.ceil(hp)+'/'+G.hpMax)
      +'<small><b>'+esc(c.hab)+':</b> '+esc(c.desc)+'</small><small>Arma: '+(w?esc(wName(w)):'ninguna')+'</small></span><span class="pbtn">'+btns+'</span></div>';}
  return h+'</div>';};
// barras de los compañeros en la pantalla de juego
let _partyHTML='';
const _hudV=UI.hud;UI.hud=function(){_hudV.call(UI);const el=$('party');if(!G.player||G.mode==='title'||G.ext.party.length<2){if(_partyHTML){el.innerHTML='';_partyHTML='';}return;}
  let h='';for(const k of G.ext.party){const hp=hpOf(k),pc=Math.round(100*hp/G.hpMax);h+='<div class="pm'+(k===G.ext.cur?' on':'')+(hp<=0?' down':'')+'"><b>'+CHARS[k].n+'</b><div class="pb"><i style="width:'+pc+'%"></i></div></div>';}
  if(h!==_partyHTML){el.innerHTML=h;_partyHTML=h;}};
