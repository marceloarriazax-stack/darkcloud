// ===================== INTERFAZ: HUD, menús, tiendas y controles =====================
const $=id=>document.getElementById(id);
const Inp={mx:0,my:0,atkHeld:false,atkPressed:false,rollPressed:false,potionPressed:false,keys:{},joy:null};
function shopList(){return ['e1','d1','m1','l1'];}
function shopLine(){return '«Un arma que bebe almas no se compra hecha: se cría. Te vendo la base, tú la haces crecer.»';}
function stars(n){return '★'.repeat(n)+'☆'.repeat(Math.max(0,5-n));}
function wIcon(w){const d=wDef(w);return iconURL('w'+d.id+(weaponTopElem(w.base)||''),weaponSprite({def:d,stats:w.base}),3);}
function defIcon(d){return iconURL('w'+d.id,drawWeaponSprite(d,d.s),3);}
function gemIcon(id){return iconURL('g'+id,SPR.gem[id],4);}
function itemIcon(id){return iconURL('i'+id,SPR.item[id],3);}
function sphereIcon(col){return iconURL('s'+col,iconSphere(col),4);}

const UI={
  hudT:0,miniT:0,menuTab:'armas',detail:null,
  init(){
    // teclado
    addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(Inp.keys[k])return;Inp.keys[k]=true;Snd.init();Snd.resume();
      if(UI.isOpen()){if(k==='escape'||k==='m'||k==='i')UI.close();return;}
      if(k===' '||k==='j'||k==='z'||k==='enter'||k==='e'){Inp.atkPressed=true;Inp.atkHeld=true;}
      if(k==='k'||k==='shift'||k==='x')Inp.rollPressed=true;if(k==='h'||k==='c')Inp.potionPressed=true;if(k==='q')Inp.swapPressed=true;if(k==='l'||k==='f')Inp.specPressed=true;if(k==='escape'||k==='m'||k==='i'||k==='tab'){e.preventDefault();UI.openMenu('armas');}
      if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k))e.preventDefault();});
    addEventListener('keyup',e=>{const k=e.key.toLowerCase();Inp.keys[k]=false;if(k===' '||k==='j'||k==='z'||k==='enter'||k==='e')Inp.atkHeld=false;});
    addEventListener('blur',()=>{Inp.keys={};Inp.atkHeld=false;});
    // táctil
    const jz=$('joyZone'),jb=$('joyBase'),jk=$('joyKnob');
    jz.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();Snd.resume();jz.setPointerCapture(e.pointerId);Inp.joy={id:e.pointerId,x:e.clientX,y:e.clientY};jb.style.left=(e.clientX-60)+'px';jb.style.top=(e.clientY-60)+'px';jb.classList.add('on');jk.style.transform='translate(0,0)';});
    jz.addEventListener('pointermove',e=>{if(!Inp.joy||Inp.joy.id!==e.pointerId)return;let dx=e.clientX-Inp.joy.x,dy=e.clientY-Inp.joy.y;const d=Math.hypot(dx,dy),mx=42;
      if(d>mx){Inp.joy.x+=dx*(1-mx/d);Inp.joy.y+=dy*(1-mx/d);dx*=mx/d;dy*=mx/d;jb.style.left=(Inp.joy.x-60)+'px';jb.style.top=(Inp.joy.y-60)+'px';}
      jk.style.transform='translate('+dx+'px,'+dy+'px)';const dd=Math.min(d,mx),n=Math.max(0,(dd-4)/(mx-4));Inp.mx=dd>4?dx/Math.max(dd,1)*Math.min(1,n*1.25):0;Inp.my=dd>4?dy/Math.max(dd,1)*Math.min(1,n*1.25):0;});
    const jend=e=>{if(Inp.joy&&Inp.joy.id===e.pointerId){Inp.joy=null;Inp.mx=0;Inp.my=0;jb.classList.remove('on');}};
    jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
    const btn=(id,down,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();Snd.resume();b.setPointerCapture(e.pointerId);b.classList.add('press');down();});
      const u=e=>{b.classList.remove('press');if(up)up();};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('contextmenu',e=>e.preventDefault());};
    btn('bAtk',()=>{Inp.atkPressed=true;Inp.atkHeld=true;},()=>{Inp.atkHeld=false;});
    btn('bRoll',()=>{Inp.rollPressed=true;});btn('bSwap',()=>{Inp.swapPressed=true;});btn('bSpec',()=>{Inp.specPressed=true;});btn('bPot',()=>{Inp.potionPressed=true;});
    $('bMenu').addEventListener('click',()=>{Snd.init();UI.openMenu('armas');});
    $('overlay').addEventListener('click',e=>{if(e.target.id==='overlay'&&!UI.modal)UI.close();});
    if(matchMedia('(pointer:coarse)').matches||('ontouchstart' in window))document.body.classList.add('touch');
    addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch');});
  },
  readKeys(){if(Inp.joy)return;const k=Inp.keys;let x=0,y=0;if(k.arrowleft||k.a)x--;if(k.arrowright||k.d)x++;if(k.arrowup||k.w)y--;if(k.arrowdown||k.s)y++;Inp.mx=x;Inp.my=y;},
  tick(dt){this.readKeys();this.hudT-=dt;if(this.hudT<=0){this.hudT=.1;this.hud();}this.miniT-=dt;if(this.miniT<=0){this.miniT=.3;this.minimap();}},
  hud(){if(!G.player||G.mode==='title')return;const w=G.weapon;
    $('hpFill').style.width=(100*G.hp/G.hpMax)+'%';$('hpTxt').textContent='Vida '+Math.ceil(G.hp)+'/'+G.hpMax;
    $('wName').textContent=wName(w);
    if(w.fists){$('whpFill').style.width='0%';$('whpTxt').textContent='Sin arma';$('absFill').style.width='0%';$('absTxt').textContent='';}
    else{const mx=maxWhp(w);$('whpFill').style.width=(100*Math.max(0,w.whp)/mx)+'%';$('whpTxt').textContent='WHP '+Math.max(0,w.whp)+'/'+mx;$('whpBar').classList.toggle('low',w.whp<=mx*.25);
      const need=absNeed(w),max=w.lv>=wMaxLv(w);$('absFill').style.width=(max?100:100*w.abs/need)+'%';$('absTxt').textContent=max?'ABS nivel máximo':absFull(w)?'¡ABS lleno! Sube de nivel':'ABS '+Math.floor(w.abs)+'/'+need;$('absBar').classList.toggle('full',absFull(w));}
    $('goldTxt').textContent=G.gold+' oro';$('keyIco').classList.toggle('hide',!(G.mode==='dungeon'&&G.hasKey&&!G.map.boss));
    $('potCount').textContent=(G.bag.items.pan||0)+(G.bag.items.tonico||0);
    const it=G.interact;const lbl=it?(it.label||{chest:'Abrir',stairs:'Bajar',spring:'Beber',npc:'Hablar',well:'Pozo'}[it.type]||'⚔'):'⚔';const ba=$('bAtk');if(ba.textContent!==lbl){ba.textContent=lbl;ba.classList.toggle('word',!!it);}
    if(G.boss){$('bossFill').style.width=(100*Math.max(0,G.boss.hp)/G.boss.maxhp)+'%';}
    $('bMenu').classList.toggle('ping',!w.fists&&absFull(w));},
  hudArea(){$('area').textContent=G.mode==='town'?'Pueblo de Calden':(BIOMES[G.map.bi].n+' · Piso '+G.floor);$('mini').classList.toggle('hide',G.mode!=='dungeon'||!G.opts.minimap);},
  bossBar(on){$('bossBar').classList.toggle('hide',!on);if(on&&G.boss)$('bossName').textContent=G.boss.def.n;},
  minimap(){if(G.mode!=='dungeon'||!G.opts.minimap)return;const m=G.map,cv=$('mini'),c=cv.getContext('2d');const s=Math.max(1,Math.floor(96/Math.max(m.w,m.h)));c.clearRect(0,0,96,96);
    const ox=(96-m.w*s)/2|0,oy=(96-m.h*s)/2|0;c.fillStyle='rgba(200,190,220,.55)';for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const i=y*m.w+x;if(m.seen[i]&&m.t[i]===1)c.fillRect(ox+x*s,oy+y*s,s,s);}
    for(const o of m.props){const tx=o.x/TS|0,ty=o.y/TS|0;if((!m.seen[ty*m.w+tx]&&!(m.reveal&&(o.type==='stairs'||o.type==='chest')))||o.hidden)continue;if(o.type==='stairs'){c.fillStyle=o.open?'#ffe14a':'#e07aff';c.fillRect(ox+tx*s-1,oy+ty*s-1,s+2,s+2);}else if(o.type==='chest'&&!o.open){c.fillStyle='#d08a3a';c.fillRect(ox+tx*s,oy+ty*s,s,s);}else if(o.type==='spring'&&!o.used){c.fillStyle='#4ac0ff';c.fillRect(ox+tx*s,oy+ty*s,s,s);}}
    if(G.ext.cur==='kaela'){for(const o of m.props)if(o.type==='chest'&&!o.open){c.fillStyle='#d08a3a';c.fillRect(ox+(o.x/TS|0)*s,oy+(o.y/TS|0)*s,s,s);}for(const e of G.enemies)if(e.key){c.fillStyle=((G.time*4)|0)%2?'#ffe14a':'#fff';c.fillRect(ox+(e.x/TS|0)*s-1,oy+(e.y/TS|0)*s-1,s+2,s+2);}}
    const p=G.player;c.fillStyle='#fff';c.fillRect(ox+(p.x/TS|0)*s-1,oy+(p.y/TS|0)*s-1,s+2,s+2);},
  toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;const box=$('toasts');box.appendChild(t);while(box.children.length>3)box.removeChild(box.firstChild);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),400);},2600);},
  isOpen(){return !$('overlay').classList.contains('hide');},
  show(html,modal){$('panel').innerHTML=html;$('overlay').classList.remove('hide');G.paused=true;this.modal=!!modal;Inp.atkHeld=false;Inp.mx=Inp.my=0;
    $('panel').querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();Snd.sfx('menu');const f=UI.acts[b.dataset.a];if(f)f(b.dataset.v,b);}));},
  close(){$('overlay').classList.add('hide');$('panel').innerHTML='';G.paused=false;this.modal=false;this.acts={};this.detail=null;saveGame();},
  acts:{},
  alert(title,html,cb){this.acts={ok:()=>{this.close();if(cb)cb();}};this.show('<h2>'+esc(title)+'</h2><div class="txt">'+html+'</div><div class="row"><button class="b pri" data-a="ok">Seguir</button></div>',true);},
  confirm(title,html,yes,no,yesLbl){this.acts={y:()=>{this.close();yes();},n:()=>{this.close();if(no)no();}};this.show('<h2>'+esc(title)+'</h2><div class="txt">'+html+'</div><div class="row"><button class="b pri" data-a="y">'+(yesLbl||'Sí')+'</button><button class="b" data-a="n">No</button></div>',true);},
  // ---------- Menú principal ----------
  openMenu(tab){if(G.mode!=='town'&&G.mode!=='dungeon')return;this.menuTab=tab||this.menuTab;this.detail=null;this.renderMenu();},
  tabs(){const T=[['armas','Armas'],['equipo','Equipo'],['bolsa','Bolsa'],['arbol','Árbol'],['bestias','Bestiario'],['ajustes','Ajustes']];
    return '<div class="tabs">'+T.map(([k,n])=>'<button class="tab'+(this.menuTab===k?' on':'')+'" data-a="tab" data-v="'+k+'">'+n+'</button>').join('')+'<button class="tab x" data-a="x">✕</button></div>';},
  renderMenu(){const A=this.acts={tab:v=>{this.menuTab=v;this.detail=null;this.renderMenu();},x:()=>this.close()};let h=this.tabs();
    if(this.detail){h+=this.weaponDetail(this.detail,A);}
    else if(this.menuTab==='armas')h+=this.weaponList(A);else if(this.menuTab==='bolsa')h+=this.bagView(A);else if(this.menuTab==='arbol')h+=this.treeView(A);else if(this.menuTab==='bestias')h+=this.bestiary();else if(this.menuTab==='equipo')h+=this.partyView(A);else h+=this.settings(A);
    const sc=$('panel').scrollTop;this.acts=A;this.show(h);$('panel').scrollTop=sc;},
  bar(cls,pct,txt){return '<div class="mbar '+cls+'"><i style="width:'+clamp(pct,0,100)+'%"></i><span>'+txt+'</span></div>';},
  weaponList(A){A.open=v=>{this.detail=v;this.renderMenu();};
    let h='<div class="hint">Toca un arma para ver sus ranuras, subirla de nivel o evolucionarla. Llevas '+G.weapons.length+'/'+MAX_WEAPONS+'.</div><div class="wlist">';
    if(!G.weapons.length)h+='<div class="txt">No tienes armas. Brom, el herrero, vende armas en el pueblo.</div>';
    for(const w of G.weapons){const d=wDef(w),mx=maxWhp(w),need=absNeed(w);
      h+='<button class="wcard'+(w.uid===G.equip?' eq':'')+(absFull(w)?' full':'')+'" data-a="open" data-v="'+w.uid+'"><img src="'+wIcon(w)+'"><div class="wc"><b style="color:'+d.col+'">'+esc(d.n)+' +'+w.lv+'</b><small>'+WTYPE[d.t].n+' · '+stars(d.tier)+(equippedBy(w)?' · <em>la usa '+CHARS[equippedBy(w)].n+'</em>':'')+'</small><small>'+cardLine(w)+'</small>'
        +this.bar('abs',w.lv>=wMaxLv(w)?100:100*w.abs/need,w.lv>=wMaxLv(w)?'Nivel máximo':absFull(w)?'¡Lista para subir!':'ABS '+Math.floor(w.abs)+'/'+need)+this.bar('whp'+(w.whp<=mx*.25?' low':''),100*w.whp/mx,'WHP '+w.whp+'/'+mx)+'</div></button>';}
    return h+'</div>';},
  weaponDetail(id,A){const w=G.weapons.find(x=>x.uid===id);if(!w){this.detail=null;return this.weaponList(A);}const d=wDef(w),s=wStats(w),mx=maxWhp(w),need=absNeed(w),maxed=w.lv>=wMaxLv(w);
    A.back=()=>{this.detail=null;this.renderMenu();};
    A.equip=()=>{if(!canEquip(G.ext.cur,w)){this.toast(curChar().n+' solo usa '+WTYPE[curChar().t].n.toLowerCase()+'s');return;}equipWeapon(w);Snd.sfx('pick');this.renderMenu();};
    A.lvl=()=>{const r=levelUp(w);if(!r)return;Snd.sfx('level');burst(G.player.x,G.player.y-8,'#ffe14a',20,70);const g=Object.keys(r.gained).map(k=>'<span class="chip ok">'+STAT_SHORT[k]+' +'+r.gained[k]+'</span>').join(' ');
      const evo=evoOptions(w).filter(o=>o.ok);this.alert('¡'+wName(w)+'!',(r.absorbed.length?'Absorbió para siempre: <b>'+r.absorbed.map(esc).join(', ')+'</b>.<br>Las ranuras quedaron libres.<br>':'No tenía gemas puestas, así que solo creció por nivel.<br>')+'<div class="chips">'+g+'</div>WHP restaurado.'+(evo.length?'<br><br><b class="gold">¡Ya puede evolucionar a '+evo.map(o=>esc(o.def.n)).join(' o ')+'!</b>':''),()=>{this.menuTab='armas';this.detail=w.uid;this.renderMenu();});saveGame();};
    A.rep=()=>{if(w.uid!==G.equip){if((G.bag.items.polvo||0)<1||w.whp>=mx)return;G.bag.items.polvo--;w.whp=mx;Snd.sfx('heal');}else repairEquipped();this.renderMenu();};
    A.slot=v=>{const i=+v;if(w.gems[i]){const g=w.gems[i];w.gems[i]=null;G.bag.gems[g]=(G.bag.gems[g]||0)+1;if(w.whp>maxWhp(w))w.whp=maxWhp(w);this.renderMenu();}else this.gemPicker(w,i);};
    A.sph=()=>{if(w.sphere){G.bag.spheres.push(w.sphere);w.sphere=null;if(w.whp>maxWhp(w))w.whp=maxWhp(w);this.renderMenu();}else this.spherePicker(w);};
    A.evo=v=>{const nd=WEAPONS[v];this.confirm('¿Evolucionar?','<b>'+esc(d.n)+' +'+w.lv+'</b> se convertirá en <b style="color:'+nd.col+'">'+esc(nd.n)+'</b> ('+stars(nd.tier)+').<br>Conserva todo lo absorbido (si la nueva arma tiene más en algo, toma lo más alto). Vuelve a +0, con más ranuras y nivel máximo '+TIER[nd.tier].max+'. Las gemas sin absorber vuelven a tu bolsa.',()=>{evolve(w,v,G.bag);Snd.sfx('evolve');G.shake=.3;burst(G.player.x,G.player.y-8,'#ffffff',30,90);saveGame();
      this.alert('¡Evolución!','Tu arma ahora es <b style="color:'+nd.col+'">'+esc(nd.n)+'</b>.<br><i>'+esc(nd.desc)+'</i>',()=>{this.menuTab='armas';this.detail=w.uid;this.renderMenu();});},()=>{this.detail=w.uid;this.renderMenu();},'Evolucionar');};
    A.brk=()=>{if(!canBreak(w))return;if(G.weapons.length<2){this.alert('No se puede','Es tu única arma. Consigue otra antes de convertirla en esfera.',()=>{this.detail=w.uid;this.renderMenu();});return;}
      this.confirm('¿Convertir en esfera?','<b>'+esc(wName(w))+'</b> dejará de existir como arma y se volverá una <b>Esfera de Alma</b> con el 60% de sus estadísticas absorbidas. Podrás ponerla en la ranura de esfera ◆ de otra arma, y se absorbe al subir de nivel.<br><br>Esto no se puede deshacer.',()=>{const sp=breakToSphere(w,G.bag);G.weapons=G.weapons.filter(x=>x!==w);if(G.equip===w.uid){G.equip=bestFor(G.ext.cur);G.ext.equips[G.ext.cur]=G.equip;}for(const k in G.ext.equips)if(G.ext.equips[k]===w.uid)G.ext.equips[k]=null;Snd.sfx('evolve');saveGame();
        this.alert('Esfera creada','Obtuviste <b>'+esc(sp.n)+'</b>: '+esc(statSummary(sp.s))+'.',()=>{this.menuTab='armas';this.detail=null;this.renderMenu();});},()=>{this.detail=w.uid;this.renderMenu();},'Convertir');};
    let h='<div class="row l"><button class="b sm" data-a="back">← Armas</button>'+(w.uid!==G.equip?(canEquip(G.ext.cur,w)?'<button class="b sm pri" data-a="equip">Equipar a '+curChar().n+'</button>':'<span class="mini">Es un arma de '+CHARS[ownerOfType(d.t)].n+(G.ext.party.includes(ownerOfType(d.t))?': cambia a ese personaje para equiparla.':', que aún no se une al grupo.')+'</span>')+(equippedBy(w)?'<span class="mini">La usa '+CHARS[equippedBy(w)].n+'</span>':''):'<span class="badge">Equipada</span>')+'</div>';
    h+='<div class="whead"><img class="big" src="'+wIcon(w)+'"><div><h2 style="color:'+d.col+'">'+esc(d.n)+' <span class="lv">+'+w.lv+'/'+wMaxLv(w)+'</span></h2><small>'+WTYPE[d.t].n+' · '+stars(d.tier)+'</small><div class="desc">'+esc(d.desc)+'</div><div class="mini">★ '+esc(specInfo(w))+'</div></div></div>';
    h+=this.bar('abs big'+(absFull(w)?' fullb':''),maxed?100:100*w.abs/need,maxed?'Nivel máximo':'ABS '+Math.floor(w.abs)+'/'+need+' (alma de monstruos)');
    h+='<div class="row l"><button class="b'+(absFull(w)?' pri glow':'')+'" data-a="lvl" '+(absFull(w)?'':'disabled')+'>Subir de nivel</button><span class="mini">'+(maxed?'Llegó a su nivel máximo: evoluciónala.':absFull(w)?'Absorberá las gemas puestas.':'Derrota monstruos con esta arma equipada.')+'</span></div>';
    h+=this.bar('whp big'+(w.whp<=mx*.25?' low':''),100*w.whp/mx,'WHP '+w.whp+'/'+mx+' (durabilidad)');
    h+='<div class="row l"><button class="b" data-a="rep" '+((G.bag.items.polvo||0)&&w.whp<mx?'':'disabled')+'>Reparar (Polvo x'+(G.bag.items.polvo||0)+')</button><span class="mini">Si llega a 0, el arma se rompe y se pierde.</span></div>';
    h+='<h3>Ranuras</h3><div class="slots">';
    w.gems.forEach((g,i)=>{h+=g?'<button class="slot f" data-a="slot" data-v="'+i+'"><img src="'+gemIcon(g)+'"><span>'+esc(GEMS[g].n)+'<small>'+esc(statSummary(GEMS[g].s))+'</small></span></button>':'<button class="slot" data-a="slot" data-v="'+i+'"><span class="plus">+</span><span>Vacía</span></button>';});
    h+=w.sphere?'<button class="slot f sph" data-a="sph"><img src="'+sphereIcon(w.sphere.col)+'"><span>'+esc(w.sphere.n)+'<small>'+esc(statSummary(w.sphere.s))+'</small></span></button>':'<button class="slot sph" data-a="sph"><span class="plus">◆</span><span>Ranura de esfera</span></button>';
    h+='</div><div class="mini">Las gemas cuentan desde ya. Al subir de nivel se absorben para siempre y la ranura se libera. Toca una gema puesta para quitarla.</div>';
    h+='<h3>Estadísticas</h3>'+this.statTable(w.base,s);
    if(w.uid!==G.equip&&!G.weapon.fists)h+='<h3>Comparada con '+esc(wName(G.weapon))+'</h3><div class="chips">'+cmpChips(w,G.weapon)+'</div>';
    const ev=evoOptions(w);h+='<h3>Evolución</h3>'+evoAdvice(w);
    if(!ev.length)h+='<div class="txt">'+(d.tier>=5?'Esta es un arma definitiva.':'Esta arma ya no evoluciona. Puedes convertirla en esfera para heredar su poder.')+'</div>';
    else{h+='<div class="mini">Los requisitos cuentan solo lo ya absorbido (sube de nivel con gemas puestas).</div>';
      for(const o of ev){h+='<div class="evo'+(o.ok?' ok':'')+'"><img src="'+defIcon(o.def)+'"><div><b style="color:'+o.def.col+'">'+esc(o.def.n)+'</b> <small>'+stars(o.def.tier)+'</small><div class="chips">'+Object.keys(o.req).map(k=>{const have=w.base[k]||0,ok=have>=o.req[k];return '<span class="chip '+(ok?'ok':'no')+'">'+STAT_SHORT[k]+' '+have+'/'+o.req[k]+'</span>';}).join('')+'</div></div><button class="b sm'+(o.ok?' pri':'')+'" data-a="evo" data-v="'+o.to+'" '+(o.ok?'':'disabled')+'>Evolucionar</button></div>';}}
    h+='<h3>Esfera de Alma</h3><div class="row l"><button class="b danger" data-a="brk" '+(canBreak(w)?'':'disabled')+'>Convertir en esfera</button><span class="mini">'+(canBreak(w)?'Guarda el 60% de lo absorbido para pasarlo a otra arma.':'Necesita llegar a +5.')+'</span></div>';
    return h;},
  statTable(base,tot){const grp=[['Básicas',['atq','res','vel','mag']],['Elementos',ELEMS],['Contra familias',FAMS]];let h='<div class="stats">';
    for(const [n,ks] of grp){h+='<div class="sg"><div class="sgn">'+n+'</div>';for(const k of ks){const b=base[k]||0,t=tot[k]||0,add=t-b,cap=k==='atq'||k==='res'||k==='mag'?150:99;
      h+='<div class="st"><span class="sk">'+STAT_NAME[k]+'</span><div class="sb"><i style="width:'+Math.min(100,100*b/cap)+'%;background:'+STAT_COL[k]+'"></i><i class="add" style="left:'+Math.min(100,100*b/cap)+'%;width:'+Math.min(100-Math.min(100,100*b/cap),100*add/cap)+'%"></i></div><span class="sv">'+b+(add?' <em>+'+add+'</em>':'')+'</span></div>';}
      h+='</div>';}return h+'</div>';},
  gemPicker(w,i){const A=this.acts={back:()=>{this.renderMenu();},pick:v=>{if(!(G.bag.gems[v]>0))return;G.bag.gems[v]--;w.gems[i]=v;Snd.sfx('pick');this.detail=w.uid;this.renderMenu();}};
    const ids=Object.keys(G.bag.gems).filter(k=>G.bag.gems[k]>0&&GEMS[k]);let h='<div class="row l"><button class="b sm" data-a="back">← Volver</button></div><h2>Elige una gema</h2>';
    if(!ids.length)h+='<div class="txt">No tienes gemas. Búscalas en cofres y monstruos, o cómpralas a Ilsa en el pueblo.</div>';
    h+='<div class="glist">'+ids.map(k=>'<button class="gem" data-a="pick" data-v="'+k+'"><img src="'+gemIcon(k)+'"><span><b>'+esc(GEMS[k].n)+'</b> x'+G.bag.gems[k]+'<small>'+esc(statSummary(GEMS[k].s))+'</small></span></button>').join('')+'</div>';this.show(h);this.acts=A;},
  spherePicker(w){const A=this.acts={back:()=>{this.renderMenu();},pick:v=>{const i=G.bag.spheres.findIndex(s=>s.uid===v);if(i<0)return;w.sphere=G.bag.spheres.splice(i,1)[0];Snd.sfx('pick');this.detail=w.uid;this.renderMenu();}};
    let h='<div class="row l"><button class="b sm" data-a="back">← Volver</button></div><h2>Elige una Esfera de Alma</h2>';
    if(!G.bag.spheres.length)h+='<div class="txt">No tienes esferas. Lleva un arma a +5 y conviértela en esfera desde su ficha.</div>';
    h+='<div class="glist">'+G.bag.spheres.map(s=>'<button class="gem" data-a="pick" data-v="'+s.uid+'"><img src="'+sphereIcon(s.col)+'"><span><b>'+esc(s.n)+'</b><small>'+esc(statSummary(s.s))+'</small></span></button>').join('')+'</div>';this.show(h);this.acts=A;},
  bagView(A){A.use=v=>{if(v==='pan'||v==='tonico'){usePotion();}else if(v==='polvo'){if(!repairEquipped())this.toast(G.weapon.fists?'No llevas arma':'El arma equipada ya está reparada');}
      else if(v==='pluma'){if(G.mode!=='dungeon'){this.toast('Solo sirve dentro del pozo');return;}G.bag.items.pluma--;this.close();enterTown('La pluma te llevó de vuelta al pueblo');return;}
      else if(v==='fruto'){G.bag.items.fruto--;G.hpMax+=20;G.hp=G.hpMax;Snd.sfx('level');this.toast('Vida máxima: '+G.hpMax);}this.renderMenu();};
    let h='<h3>Objetos</h3><div class="glist">';let any=false;
    for(const k in ITEMS){const n=G.bag.items[k]||0;if(!n)continue;any=true;h+='<div class="gem"><img src="'+itemIcon(k)+'"><span><b>'+ITEMS[k].n+'</b> x'+n+'<small>'+ITEMS[k].desc+'</small></span><button class="b sm" data-a="use" data-v="'+k+'">Usar</button></div>';}
    if(!any)h+='<div class="txt">Sin objetos.</div>';h+='</div><h3>Gemas</h3><div class="glist">';const ids=Object.keys(G.bag.gems).filter(k=>G.bag.gems[k]>0);
    if(!ids.length)h+='<div class="txt">Sin gemas.</div>';for(const k of ids)h+='<div class="gem"><img src="'+gemIcon(k)+'"><span><b>'+esc(GEMS[k].n)+'</b> x'+G.bag.gems[k]+'<small>'+esc(statSummary(GEMS[k].s))+'</small></span></div>';
    h+='</div><h3>Piezas para el pueblo</h3><div class="glist">';const mk=Object.keys(MATS).filter(k=>G.ext.mats[k]>0);if(!mk.length)h+='<div class="txt">Búscalas en cofres, vasijas y jefes.</div>';for(const k of mk)h+='<div class="gem"><img src="'+matIconURL(k)+'"><span><b>'+MATS[k].n+'</b> x'+G.ext.mats[k]+'</span></div>';
    h+='</div><h3>Esferas de Alma</h3><div class="glist">';if(!G.bag.spheres.length)h+='<div class="txt">Ninguna todavía.</div>';for(const s of G.bag.spheres)h+='<div class="gem"><img src="'+sphereIcon(s.col)+'"><span><b>'+esc(s.n)+'</b><small>'+esc(statSummary(s.s))+'</small></span></div>';
    return h+'</div><div class="mini">Oro: '+G.gold+' · Monstruos derrotados: '+G.stats.kills+'</div>';},
  treeType:'esp',
  treeView(A){A.tt=v=>{this.treeType=v;this.renderMenu();};const t=this.treeType;let h='<div class="row">'+['esp','dag','maz','lan'].map(k=>'<button class="b sm'+(t===k?' pri':'')+'" data-a="tt" data-v="'+k+'">'+WTYPE[k].n+'s</button>').join('')+'</div>';
    h+='<div class="mini">Cada arma evoluciona cuando lo absorbido cumple los requisitos. ★ = rango. Las brillantes son las que ya tuviste.</div><div class="tree">';
    const shown={};const owned=new Set(G.weapons.map(w=>w.id));
    const node=(id,req,depth)=>{const d=WEAPONS[id];const seen=G.seenW.includes(id);let s='<div class="tn'+(seen?' seen':'')+(owned.has(id)?' own':'')+'" style="margin-left:'+depth*14+'px"><img src="'+defIcon(d)+'"><div><b style="color:'+(seen?d.col:'#8a8496')+'">'+esc(d.n)+'</b> <small>'+stars(d.tier)+(owned.has(id)?' · en tu inventario':'')+'</small>'
      +(req?'<div class="chips">'+Object.keys(req).map(k=>'<span class="chip">'+STAT_SHORT[k]+' '+req[k]+'</span>').join('')+'</div>':'')+'</div></div>';
      if(shown[id]){return s.replace('</div></div>',' <small>(sigue arriba)</small></div></div>');}shown[id]=1;for(const e of d.ev)s+=node(e.to,e.req,depth+1);return s;};
    h+=node(TREE_ORDER[t][0],null,0)+'</div>';const rr=(typeof RARE!=='undefined'?RARE:[]).filter(id=>WEAPONS[id].t===t);if(rr.length){h+='<h3>Armas raras</h3><div class="mini">Salen de cofres en los pisos hondos, sobre todo en salas secretas.</div><div class="tree">';for(const id of rr)h+=node(id,null,0);h+='</div>';}return h;},
  bestiary(){let h='<div class="mini">Conoce sus debilidades para elegir gemas de elemento y de familia.</div><div class="glist">';const all=Object.assign({},ENEMIES,BOSSES);let n=0;
    for(const k in all){if(!G.seen[k])continue;n++;const e=all[k];h+='<div class="gem"><span><b>'+esc(e.n)+'</b><small>Familia: '+FAM_NAME[e.fam]+' · Débil a: <span style="color:'+ELEM_COL[e.weak]+'">'+ELEM_NAME[e.weak]+'</span>'+(e.resist?' · Resiste: '+ELEM_NAME[e.resist]:'')+'</small></span></div>';}
    if(!n)h+='<div class="txt">Golpea monstruos para registrarlos aquí.</div>';return h+'</div>';},
  settings(A){const o=G.opts;A.op=v=>{o[v]=!o[v];if(v==='sound')Snd.on=o.sound;if(v==='music')Snd.setMusic(o.music);if(v==='minimap')UI.hudArea();saveGame();this.renderMenu();};
    A.save=()=>{saveGame();this.toast('Partida guardada');};A.del=()=>{this.confirm('¿Borrar partida?','Perderás todas tus armas y avances. No se puede deshacer.',()=>{try{localStorage.removeItem(SAVE_KEY);}catch(e){}location.reload();},()=>this.openMenu('ajustes'),'Borrar');};
    A.home=()=>{this.close();showTitle();};
    const tg=(k,n)=>'<button class="b tg'+(o[k]?' pri':'')+'" data-a="op" data-v="'+k+'">'+n+': '+(o[k]?'Sí':'No')+'</button>';
    return '<div class="col">'+tg('sound','Sonido')+tg('music','Música')+tg('autoRepair','Usar Polvo de Reparación automático al llegar a 0')+tg('minimap','Minimapa')+'<button class="b" data-a="save">Guardar ahora</button><button class="b" data-a="home">Ir a la pantalla de inicio</button><button class="b danger" data-a="del">Borrar partida</button></div>'
      +'<h3>Controles</h3><div class="txt"><b>Celular:</b> mueve con el lado izquierdo de la pantalla. ⚔ ataca (mantén apretado para cargar una onda mágica), ★ golpe especial del arma, ↻ rueda esquivando, 🍯 come pan, 👥 cambia de personaje.<br><b>Teclado:</b> WASD o flechas, J/Espacio ataca (mantén para cargar), L/F golpe especial, K/Shift rueda, H come, Q cambia de personaje, Esc o M abre el menú.</div>';},
  // ---------- Pueblo ----------
  npc(o){const r=o.role;const A=this.acts={x:()=>this.close()};let h='<h2>'+esc(o.name)+'</h2>';
    if(r==='herrero'){A.buyw=v=>{const d=WEAPONS[v];if(G.weapons.length>=MAX_WEAPONS){this.toast('Llevas el máximo de armas ('+MAX_WEAPONS+')');return;}if(G.gold<d.price){this.toast('No te alcanza el oro');return;}G.gold-=d.price;const w=newWeapon(v);G.weapons.push(w);if(!G.seenW.includes(v))G.seenW.push(v);if((!G.equip||G.weapon.fists)&&canEquip(G.ext.cur,w))equipWeapon(w);Snd.sfx('coin');this.toast('Compraste '+d.n);saveGame();this.npc(o);};
      A.buyp=()=>{if(G.gold<ITEMS.polvo.price){this.toast('No te alcanza el oro');return;}G.gold-=ITEMS.polvo.price;G.bag.items.polvo=(G.bag.items.polvo||0)+1;Snd.sfx('coin');saveGame();this.npc(o);};
      const missing=G.weapons.reduce((a,w)=>a+Math.max(0,maxWhp(w)-w.whp),0),cost=Math.ceil(missing/3);
      A.fix=()=>{if(!missing||G.gold<cost){this.toast(missing?'No te alcanza el oro':'Todo está reparado');return;}G.gold-=cost;G.weapons.forEach(w=>w.whp=maxWhp(w));G.warned=0;Snd.sfx('heal');saveGame();this.npc(o);};
      h+='<div class="txt">'+shopLine()+'</div><div class="mini">Tu oro: '+G.gold+'</div><div class="glist">';
      for(const id of shopList()){const d=WEAPONS[id];const eqA=G.weapon.fists?0:wStats(G.weapon).atq,dA=d.s.atq-eqA,own=ownerOfType(d.t),mine=own===G.ext.cur;h+='<div class="gem"><img src="'+defIcon(d)+'"><span><b>'+esc(d.n)+'</b> · '+WTYPE[d.t].n+' de '+CHARS[own].n+(G.ext.party.includes(own)?'':' (aún no llega)')+'<small>'+(d.era&&typeof ERAS!=='undefined'?'<em>'+esc(ERAS[d.era].n)+'</em> · ':'')+esc(statSummary(d.s))+(typeof POWERS!=='undefined'&&POWERS[id]?' · <b style="color:'+MECH[POWERS[id].m].col+'">✦ '+esc(POWERS[id].n)+'</b>':'')+(mine&&!G.weapon.fists?' · <b class="'+(dA>=0?'up':'down')+'">'+(dA>=0?'▲':'▼')+Math.abs(dA)+' ATQ vs la tuya</b>':'')+'</small></span><button class="b sm" data-a="buyw" data-v="'+id+'">'+d.price+' oro</button></div>';}
      h+='<div class="gem"><img src="'+itemIcon('polvo')+'"><span><b>Polvo de Reparación</b> (tienes '+(G.bag.items.polvo||0)+')<small>Repara toda la WHP del arma equipada.</small></span><button class="b sm" data-a="buyp">40 oro</button></div>';
      h+='<div class="gem"><span><b>Reparar todas mis armas</b><small>'+(missing?'Faltan '+missing+' de WHP en total.':'Todas están enteras.')+'</small></span><button class="b sm" data-a="fix" '+(missing?'':'disabled')+'>'+cost+' oro</button></div></div>';}
    else if(r==='gemas'){A.buy=v=>{const g=GEMS[v];if(G.gold<g.price){this.toast('No te alcanza el oro');return;}G.gold-=g.price;G.bag.gems[v]=(G.bag.gems[v]||0)+1;Snd.sfx('coin');saveGame();this.npc(o);};
      A.sell=v=>{if(!(G.bag.gems[v]>0))return;G.bag.gems[v]--;G.gold+=Math.max(10,Math.floor((GEMS[v].price||200)/2));Snd.sfx('coin');saveGame();this.npc(o);};
      const lvl=G.bosses.length;h+='<div class="txt">«Cada piedra guarda un poco de algo: filo, fuego, viento... Ponlas en tu arma y deja que las beba al crecer. Traigo piedras nuevas cada vez que vences a un guardián.»</div><div class="mini">Tu oro: '+G.gold+'</div><h3>Comprar</h3><div class="glist">';
      for(const k in GEMS){const g=GEMS[k];if(g.unlock>lvl||!g.price)continue;h+='<div class="gem"><img src="'+gemIcon(k)+'"><span><b>'+esc(g.n)+'</b>'+(G.bag.gems[k]?' (tienes '+G.bag.gems[k]+')':'')+'<small>'+esc(statSummary(g.s))+'</small></span><button class="b sm" data-a="buy" data-v="'+k+'">'+g.price+'</button></div>';}
      h+='</div><h3>Vender</h3><div class="glist">';const ids=Object.keys(G.bag.gems).filter(k=>G.bag.gems[k]>0);if(!ids.length)h+='<div class="txt">No tienes gemas para vender.</div>';
      for(const k of ids)h+='<div class="gem"><img src="'+gemIcon(k)+'"><span><b>'+esc(GEMS[k].n)+'</b> x'+G.bag.gems[k]+'</span><button class="b sm" data-a="sell" data-v="'+k+'">+'+Math.max(10,Math.floor((GEMS[k].price||200)/2))+'</button></div>';h+='</div>';}
    else if(r==='curandera'){A.buy=v=>{const it=ITEMS[v];if(G.gold<it.price){this.toast('No te alcanza el oro');return;}G.gold-=it.price;G.bag.items[v]=(G.bag.items[v]||0)+1;Snd.sfx('coin');saveGame();this.npc(o);};
      h+='<div class="txt">«En el pueblo te curo gratis, tesoro. Allá abajo, lleva pan y una pluma por si acaso.»</div><div class="mini">Tu oro: '+G.gold+'</div><div class="glist">';
      for(const k of ['pan','tonico','pluma']){const it=ITEMS[k];h+='<div class="gem"><img src="'+itemIcon(k)+'"><span><b>'+it.n+'</b> (tienes '+(G.bag.items[k]||0)+')<small>'+it.desc+'</small></span><button class="b sm" data-a="buy" data-v="'+k+'">'+it.price+' oro</button></div>';}h+='</div>';}
    else if(r==='b_taller'){A.fuse=v=>{if((G.bag.gems[v]||0)<3)return;G.bag.gems[v]-=3;const to=FUSE[v];G.bag.gems[to]=(G.bag.gems[to]||0)+1;Snd.sfx('evolve');this.toast('Fusionaste '+GEMS[to].n);saveGame();this.npc(o);};
      h+='<div class="txt">'+o.lines[0]+'</div><h3>Fusionar 3 gemas iguales</h3><div class="glist">';let any=false;
      for(const k in FUSE){const n=G.bag.gems[k]||0;if(n<1)continue;any=true;const to=FUSE[k];h+='<div class="gem"><img src="'+gemIcon(k)+'"><span><b>3 '+esc(GEMS[k].n)+' → '+esc(GEMS[to].n)+'</b> (tienes '+n+')<small>'+esc(statSummary(GEMS[to].s))+'</small></span><button class="b sm" data-a="fuse" data-v="'+k+'" '+(n>=3?'':'disabled')+'>Fusionar</button></div>';}
      if(!any)h+='<div class="txt">No tienes gemas básicas para fusionar.</div>';h+='</div>';}
    else if(o.lines){o.li=((o.li===undefined?-1:o.li)+1)%o.lines.length;h+='<div class="txt">'+o.lines[o.li]+'</div>';}
    else{const L={anciano:['«El Pozo de Velmora se tragó la luz de Calden. Allá abajo despertó La Sombra Coronada.»','«Tu arma bebe el alma de cada monstruo. Cuando su barra ABS se llena, súbela de nivel en el menú de Armas.»','«Pon gemas en las ranuras antes de subir de nivel: el arma se las queda para siempre.»','«Mira el Árbol: cada arma puede volverse otra si juntas lo que pide. Fuego para la Hoja de Ascuas, hielo para el Filo de Escarcha...»','«Cuida la WHP. Un arma que llega a cero se rompe y no vuelve.»','«Un arma a +5 puede volverse Esfera de Alma y regalarle su fuerza a otra. Nada se pierde del todo.»','«Mira el Bestiario: un lobo teme al fuego, un esqueleto a lo sagrado. Y una gema de familia, como el Colmillo Cazador, hiere más a las bestias.»'],
        guardia:['«Cada piso tiene una escalera sellada. Uno de los monstruos lleva la llave: brilla dorado.»','«Cada cinco pisos hay un guardián. Prepárate bien.»','«Puedes volver al pueblo en cada escalera, y luego bajar al piso más hondo que alcanzaste.»'],
        nina:['«¡Mi perro le ladra al pozo todas las noches!»','«Dicen que hay una espada que brilla como el amanecer... ¡yo la quiero ver!»','«Si mantienes apretado el ataque, tu arma lanza una onda mágica. ¡Me lo contó Brom!»']}[r]||['«...»'];
      o.li=((o.li===undefined?-1:o.li)+1)%L.length;h+='<div class="txt">'+L[o.li]+'</div>';}
    h+='<div class="row"><button class="b" data-a="x">Adiós</button></div>';this.show(h);this.acts=A;},
  wellMenu(){const A=this.acts={x:()=>this.close(),go:v=>{this.close();enterFloor(+v);}};let h='<h2>Pozo de Velmora</h2><div class="txt">¿A qué piso quieres bajar? Puedes empezar en cualquier piso que ya alcanzaste.</div>';
    for(const b of BIOMES){if(b.from>G.maxFloor)break;h+='<h3>'+b.n+'</h3><div class="floors">';for(let f=b.from;f<=Math.min(b.to,G.maxFloor);f++)h+='<button class="b fl'+(f===b.to?' boss':'')+'" data-a="go" data-v="'+f+'">'+f+(f===b.to?' ⚔':'')+'</button>';h+='</div>';}
    if(G.weapon.fists)h+='<div class="mini warn">No llevas arma. Compra una en la herrería antes de bajar.</div>';
    h+='<div class="row"><button class="b" data-a="x">Volver</button></div>';this.show(h);this.acts=A;},
  stairsMenu(){const f=G.floor;const A=this.acts={x:()=>this.close(),down:()=>{this.close();enterFloor(f+1);},town:()=>{this.close();enterTown('Volviste al pueblo. El pozo recuerda el piso '+Math.min(LAST_FLOOR,f+1)+'.');}};
    if(f<LAST_FLOOR&&f+1>G.maxFloor)G.maxFloor=f+1;saveGame();
    let h='<h2>Escalera</h2><div class="txt">'+(f<LAST_FLOOR?'Bajar te lleva al piso '+(f+1)+(BIOMES.some(b=>b.to===f+1)?', donde espera un guardián':'')+'.':'Este es el fondo del pozo.')+'</div><div class="col">';
    if(f<LAST_FLOOR)h+='<button class="b pri" data-a="down">Bajar al piso '+(f+1)+'</button>';
    h+='<button class="b" data-a="town">Volver al pueblo</button><button class="b" data-a="x">Quedarme aquí</button></div>';this.show(h);this.acts=A;},
  deathScreen(f,lost){setTimeout(()=>{this.alert('Caíste',(f?'Caíste en el piso '+f+'. ':'')+'Tama te encontró y te llevó al pueblo.'+(lost?' Perdiste '+lost+' de oro.':'')+'<br>Tus armas siguen contigo.',()=>enterTown());},700);}
};
function showTitle(){G.mode='title';G.paused=false;Snd.playSong(0);const t=$('title');t.classList.remove('hide');const has=hasSave();
  t.innerHTML='<div class="tbox"><div class="logo">ALMA DE ACERO</div><div class="sub">Las armas que crecen contigo</div><canvas id="tcv" width="64" height="40"></canvas>'
    +(has?'<button class="b pri big" id="tCont">Continuar</button>':'')+'<button class="b big'+(has?'':' pri')+'" id="tNew">Nueva partida</button><div class="foot">Juego original · Se guarda solo en este navegador</div></div>';
  const tc=$('tcv').getContext('2d');tc.imageSmoothingEnabled=false;tc.drawImage(SPR.hero.d[0],24,12);tc.drawImage(drawWeaponSprite(WEAPONS.e4a,WEAPONS.e4a.s),2,24);tc.drawImage(SPR.en.lobo.l[0],44,22);
  const start=()=>{Snd.init();Snd.resume();t.classList.add('hide');};
  if(has)$('tCont').onclick=()=>{start();loadGame();Snd.on=G.opts.sound;Snd.setMusic(G.opts.music);enterTown('¡Bienvenido de vuelta!');};
  $('tNew').onclick=()=>{const go=()=>{start();newGame();enterTown();UI.alert('El Pozo de Velmora','El pozo del pueblo de Calden se tragó la luz, y de él suben monstruos cada noche.<br><br>Tu <b>Espada de Aprendiz</b> es especial: <b>bebe el alma (ABS)</b> de cada monstruo que vences. Cuando la barra se llena, súbela de nivel en el menú ☰ → Armas.<br><br>Pon <b>gemas</b> en sus ranuras antes de subir: el arma las absorbe para siempre y puede <b>evolucionar</b> en otras armas. Cuida su <b>WHP</b>: si llega a cero, se rompe.<br><br>Habla con los vecinos y baja al pozo (arriba en la plaza).');};
    if(has){t.classList.add('hide');UI.confirm('¿Nueva partida?','Esto borra tu partida guardada.',go,()=>showTitle(),'Empezar de nuevo');}else go();};}
