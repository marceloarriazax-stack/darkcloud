// ===================== JUEGO: estado, combate, IA y dibujo =====================
const G={mode:'title',paused:false,time:0,shake:0,hitstop:0,enemies:[],projs:[],drops:[],parts:[],texts:[],tele:[],map:null,player:null,interact:null,hasKey:false,floor:0,
  gold:0,hpMax:100,hp:100,weapons:[],equip:null,bag:{gems:{},items:{},spheres:[]},maxFloor:1,bosses:[],seen:{},seenW:[],opts:{sound:true,music:true,autoRepair:true,minimap:true},stats:{kills:0},warned:0};
Object.defineProperty(G,'weapon',{get(){return G.weapons.find(w=>w.uid===G.equip)||G._fists||(G._fists=fistsWeapon());}});

// ---------- Guardado ----------
function saveGame(){try{const d={v:1,gold:G.gold,hpMax:G.hpMax,hp:G.hp,weapons:G.weapons,equip:G.equip,bag:G.bag,maxFloor:G.maxFloor,bosses:G.bosses,seen:G.seen,seenW:G.seenW,opts:G.opts,stats:G.stats,ext:G.ext};localStorage.setItem(SAVE_KEY,JSON.stringify(d));}catch(e){}}
function loadGame(){try{const s=localStorage.getItem(SAVE_KEY);if(!s)return false;const d=JSON.parse(s);if(!d||!d.weapons)return false;
  Object.assign(G,{gold:d.gold|0,hpMax:d.hpMax||100,hp:d.hp||d.hpMax||100,weapons:d.weapons.filter(w=>WEAPONS[w.id]),equip:d.equip,bag:d.bag||{gems:{},items:{},spheres:[]},maxFloor:d.maxFloor||1,bosses:d.bosses||[],seen:d.seen||{},seenW:d.seenW||[],opts:Object.assign(G.opts,d.opts||{}),stats:d.stats||{kills:0}});
  G.ext=Object.assign(defaultExt(),d.ext||{});G.bag.gems=G.bag.gems||{};G.bag.items=G.bag.items||{};G.bag.spheres=G.bag.spheres||[];
  for(const w of G.weapons){for(const k of STATS)if(w.base[k]===undefined)w.base[k]=0;const n=TIER[WEAPONS[w.id].tier].slots;while(w.gems.length<n)w.gems.push(null);}
  return true;}catch(e){return false;}}
function hasSave(){try{return !!localStorage.getItem(SAVE_KEY);}catch(e){return false;}}
function newGame(){Object.assign(G,{gold:120,hpMax:100,hp:100,weapons:[],bag:{gems:{filo:1,ascua:1},items:{pan:3,polvo:2,pluma:1},spheres:[]},maxFloor:1,bosses:[],seen:{},seenW:['e1'],stats:{kills:0},ext:defaultExt()});
  const w=newWeapon('e1');G.weapons.push(w);G.equip=w.uid;saveGame();}

// ---------- Cambio de escena ----------
function enterTown(msg){G.boss=null;UI.bossBar(false);G.mode='town';G.floor=0;G.map=genTown();G.enemies=[];G.projs=[];G.drops=[];G.parts=[];G.texts=[];G.tele=[];G.hasKey=false;
  G.player=makePlayer(G.map.start.x,G.map.start.y);G.hp=G.hpMax;Snd.playSong(0);saveGame();UI.hudArea();if(msg)UI.toast(msg);}
function enterFloor(f){G.boss=null;G.mode='dungeon';G.floor=f;if(f>G.maxFloor)G.maxFloor=f;const m=genDungeon(f);G.map=m;G.enemies=[];G.projs=[];G.drops=[];G.parts=[];G.texts=[];G.tele=[];G.hasKey=false;
  G.player=makePlayer(m.start.x,m.start.y);const b=BIOMES[m.bi];
  if(m.boss){const bk=b.boss;spawnBoss(bk,m.bossSpawn.x,m.bossSpawn.y);Snd.playSong(6);UI.bossBar(true);}
  else{const keyIdx=irand(0,m.spawns.length-1);m.spawns.forEach((s,i)=>spawnEnemy(pick(b.en),s.x,s.y,i===keyIdx));Snd.playSong(b.song);UI.bossBar(false);}
  saveGame();UI.hudArea();UI.toast(b.n+' · Piso '+f+(m.boss?' · ¡Guardián!':''));}

function makePlayer(x,y){return {x,y,hw:4,hh:4,face:Math.PI/2,dir:'d',left:false,anim:0,moving:false,atkT:0,atkDur:.2,atkCd:0,combo:0,comboT:0,hitDone:true,rollT:0,rollCd:0,rdx:0,rdy:0,inv:0,charging:false,chargeT:0,kbx:0,kby:0};}
function scaleF(f){return {hp:1+(f-1)*.24,atk:1+(f-1)*.13,abs:1+(f-1)*.14};}
function spawnEnemy(k,x,y,key){const d=ENEMIES[k],s=scaleF(Math.max(1,G.floor));const e={k,def:d,x,y,hw:d.r-2,hh:d.r-2,r:d.r,hp:Math.round(d.hp*s.hp),atk:Math.round(d.atk*s.atk),spd:d.spd,
  st:'idle',t:rand(0,1),cool:rand(.5,1.5),aggro:false,face:1,anim:rand(0,1),flash:0,stun:0,kbx:0,kby:0,wx:0,wy:0,key:!!key,abs:Math.round(d.abs*s.abs),ph:rand(0,TAU)};e.maxhp=e.hp;G.enemies.push(e);return e;}
function spawnBoss(k,x,y){const d=BOSSES[k];const e={k,def:d,boss:true,x,y,hw:9,hh:7,r:d.r,hp:d.hp,maxhp:d.hp,atk:d.atk,spd:d.spd,st:'idle',t:1.5,cool:0,aggro:true,face:-1,anim:0,flash:0,stun:0,kbx:0,kby:0,pi:0,alpha:1,abs:60+BIOMES.findIndex(b=>b.boss===k)*40};G.enemies.push(e);G.boss=e;return e;}

// ---------- Utilidades de combate ----------
function addText(x,y,str,col,big){G.texts.push({x,y,str:String(str),col,t:0,big});}
function burst(x,y,col,n,sp){for(let i=0;i<(n||8);i++){const a=rand(0,TAU),v=rand(20,sp||70);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:rand(.25,.6),col,s:rand(1,2.5)|0});}}
function hurtPlayer(raw,sx,sy){const p=G.player;if(p.inv>0||G.mode==='dead')return;const d=damageTaken(raw);G.hp-=d;p.inv=.8;G.shake=.25;Snd.sfx('hurt');addText(p.x,p.y-16,d,'#ff5a5a');
  const a=Math.atan2(p.y-sy,p.x-sx);p.kbx=Math.cos(a)*120;p.kby=Math.sin(a)*120;if(G.hp<=0){G.hp=0;playerDie();}}
function playerDie(){G.mode='dead';const lost=Math.floor(G.gold*.3);G.gold-=lost;Snd.sfx('break');UI.deathScreen(G.floor,lost);}
function addAbs(v){const w=G.weapon;if(w.fists||w.lv>=wMaxLv(w))return;const need=absNeed(w);const was=w.abs>=need;w.abs=Math.min(need,w.abs+v);
  if(!was&&w.abs>=need){Snd.sfx('level');UI.toast('¡'+wName(w)+' puede subir de nivel! Abre Armas ⚔');}}
function useWhp(n){const w=G.weapon;if(w.fists)return;w.whp-=n;const mx=maxWhp(w);
  if(w.whp<=0){if(G.opts.autoRepair&&(G.bag.items.polvo||0)>0){G.bag.items.polvo--;w.whp=mx;Snd.sfx('heal');UI.toast('Usaste Polvo de Reparación automáticamente');}else breakWeapon(w);}
  else if(w.whp<=mx*.1&&G.warned!==2){G.warned=2;Snd.sfx('warn');UI.toast('¡'+wDef(w).n+' está a punto de romperse!');}
  else if(w.whp<=mx*.25&&!G.warned){G.warned=1;Snd.sfx('warn');UI.toast(wDef(w).n+' está gastada: repárala pronto');}
  if(w.whp>mx*.25)G.warned=0;}
function breakWeapon(w){Snd.sfx('break');G.shake=.4;burst(G.player.x,G.player.y-8,'#c0c0d0',20,90);returnAttachments(w,G.bag);
  G.weapons=G.weapons.filter(x=>x!==w);G.equip=bestFor(G.ext.cur);G.ext.equips[G.ext.cur]=G.equip;
  UI.alert('¡Tu arma se rompió!',esc(wDef(w).n+' +'+w.lv)+' llegó a 0 de WHP y se rompió. Las gemas que no había absorbido volvieron a tu bolsa.'+(G.equip?'<br>Ahora llevas '+esc(wName(G.weapon))+'.':'<br>Peleas con los puños: compra un arma en la herrería.'));saveGame();}
function repairEquipped(){const w=G.weapon;if(w.fists)return false;if((G.bag.items.polvo||0)<1)return false;if(w.whp>=maxWhp(w))return false;G.bag.items.polvo--;w.whp=maxWhp(w);G.warned=0;Snd.sfx('heal');return true;}
function usePotion(){const p=G.bag.items;if(G.hp>=G.hpMax){UI.toast('Tu vida está llena');return;}
  if(p.pan>0){p.pan--;G.hp=Math.min(G.hpMax,G.hp+40);}else if(p.tonico>0){p.tonico--;G.hp=G.hpMax;}else{UI.toast('No tienes Pan de Miel ni Tónico');return;}
  Snd.sfx('heal');addText(G.player.x,G.player.y-18,'+','#6aff7a');burst(G.player.x,G.player.y-6,'#6aff7a',10,40);}

function damageEnemy(e,res,kbAng,kb){e.hp-=res.dmg;e.flash=.12;e.aggro=true;if(!e.boss){e.stun=.18;e.kbx=Math.cos(kbAng)*kb;e.kby=Math.sin(kbAng)*kb;}else{e.kbx=Math.cos(kbAng)*kb*.1;e.kby=Math.sin(kbAng)*kb*.1;}
  const col=res.weak?'#ffe14a':res.resist?'#9a9ab0':res.crit?'#ff8a3a':'#ffffff';addText(e.x,e.y-e.r-8,res.dmg+(res.crit?'!':''),col,res.weak||res.crit);
  Snd.sfx(res.crit?'crit':res.resist?'weak':'hit');burst(e.x,e.y-4,res.el?ELEM_COL[res.el]:'#ffffff',res.weak?10:5,60);G.hitstop=Math.max(G.hitstop,res.crit?.06:.03);
  if(!G.seen[e.k]){G.seen[e.k]=1;}
  if(e.hp<=0)killEnemy(e);}
function killEnemy(e){e.dead=true;G.stats.kills++;Snd.sfx('kill');burst(e.x,e.y-4,'#ffffff',14,80);burst(e.x,e.y-4,e.boss?'#ffd84a':'#c8a0ff',e.boss?40:8,e.boss?140:60);
  const n=Math.min(e.boss?16:6,Math.max(2,Math.ceil(e.abs/2)));for(let i=0;i<n;i++)G.drops.push({type:'abs',x:e.x,y:e.y-4,vx:rand(-50,50),vy:rand(-50,50),t:0,val:e.abs/n});
  const s=scaleF(Math.max(1,G.floor));const gold=e.boss?Math.round(300+G.floor*40):Math.round(rand(3,8)*s.abs);const nc=e.boss?8:irand(1,2);for(let i=0;i<nc;i++)dropAt('coin',e.x,e.y,{val:Math.ceil(gold/nc)});
  if(e.key)dropAt('key',e.x,e.y);
  if(!e.boss&&Math.random()<.11)dropAt('gem',e.x,e.y,{id:pick(BIOMES[G.map.bi].gems)});
  if(!e.boss&&Math.random()<.04)dropAt('item',e.x,e.y,{id:Math.random()<.5?'polvo':'pan'});
  if(e.boss)bossDefeated(e);}
function dropAt(type,x,y,o){G.drops.push(Object.assign({type,x,y,vx:rand(-40,40),vy:rand(-40,40),z:0,vz:60,t:0},o||{}));}
function bossDefeated(e){const k=e.k,d=BOSSES[k];G.shake=.8;Snd.sfx('boom');const first=!G.bosses.includes(k);if(first)G.bosses.push(k);
  dropAt('gem',e.x,e.y,{id:d.gem});dropAt('item',e.x-10,e.y,{id:'fruto'});const b=BIOMES[G.map.bi];dropAt('gem',e.x+10,e.y,{id:pick(b.gems)});dropAt('item',e.x,e.y+10,{id:'polvo'});
  const st=G.map.props.find(p=>p.type==='stairs');if(st){st.hidden=false;st.open=true;}G.hasKey=true;UI.bossBar(false);G.boss=null;
  setTimeout(()=>{if(G.floor===STORY_END&&first)UI.alert('¡La Sombra Coronada cayó!','La luz vuelve al Pozo de Velmora. El pueblo de Calden está a salvo gracias a ti y a tu arma.<br><br>Pero la escalera sigue bajando... Más abajo está el Abismo del Origen, con monstruos élite, dos guardianes más y armas raras en los cofres.');
    else if(G.floor===LAST_FLOOR&&first)UI.alert('¡El Corazón del Pozo se apagó!','Llegaste al fondo de todo. Ya no queda nada que temer en Velmora.<br><br>Sigue criando armas: todavía hay armas definitivas y raras por completar.');
    else UI.toast(d.n+' derrotado. Recoge el botín y usa la escalera');},900);saveGame();}

// ---------- Jugador ----------
function nearestInteract(){const p=G.player;let best=null,bd=22*22;for(const o of G.map.props){if(o.hidden&&o.type!=='stairs')continue;
  let ok=false;if(o.use){if(o.use&&(!o.can||o.can(o)))ok=true;}else if(o.type==='chest'&&!o.open)ok=true;else if(o.type==='stairs'&&!o.hidden)ok=true;else if(o.type==='spring'&&!o.used)ok=true;else if(o.type==='npc')ok=true;else if(o.type==='well')ok=true;
  if(!ok)continue;const r=o.ir||(o.type==='well'?34:20);const d=dist2(p.x,p.y,o.x,o.y-(o.type==='well'?6:0));if(d<r*r&&d<bd+(r*r-484)){bd=d;best=o;}}return best;}
function startSwing(){const p=G.player,w=G.weapon,ty=WTYPE[wDef(w).t];if(p.atkCd>0||p.rollT>0)return;
  // apuntado suave al enemigo más cercano en el frente
  let best=null,bd=1e9;for(const e of G.enemies){if(e.dead)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<ty.range+e.r+22){const a=Math.atan2(e.y-p.y,e.x-p.x);if(Math.abs(angDiff(p.face,a))<1.3&&d<bd){bd=d;best=a;}}}
  if(best!==null)p.face=best;setDirFromAngle(p);
  if(p.comboT>0)p.combo=(p.combo+1)%ty.combo;else p.combo=0;
  const cd=attackCd(w);p.atkDur=ty.swing*(p.combo===ty.combo-1?1.25:1)*Math.max(.6,cd/ty.cd);p.atkT=p.atkDur;p.atkCd=cd+(p.combo===ty.combo-1?.12:0);p.hitDone=false;p.comboT=0;Snd.sfx('swing');}
function doHit(){const p=G.player,w=G.weapon,ty=WTYPE[wDef(w).t];const fin=p.combo===ty.combo-1&&ty.combo>1;const range=ty.range*(fin?1.15:1),arc=ty.arc*(fin?1.25:1)*Math.PI/180;let hits=0;
  for(const e of G.enemies){if(e.dead||e.alpha<.5)continue;const d=Math.hypot(e.x-p.x,(e.y-e.r*.5)-(p.y-6));const a=Math.atan2((e.y-e.r*.5)-(p.y-6),e.x-p.x);
    if(d<=range+e.r&&(Math.abs(angDiff(p.face,a))<=arc/2||d<e.r+7)&&lineFree(G.map,p.x,p.y-6,e.x,e.y-e.r*.5)){damageEnemy(e,calcDamage(w,e.def,fin?'combo':'hit'),a,ty.kb*(fin?1.5:1));hits++;}}
  for(const o of G.map.props){if(o.type!=='pot'||o.broken||o.hidden)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);const a=Math.atan2(o.y-p.y,o.x-p.x);if(d<=range+6&&Math.abs(angDiff(p.face,a))<=arc/2+.3)breakPot(o);}
  if(hits)useWhp(hits);}
function breakPot(o){o.broken=true;Snd.sfx('hit');burst(o.x,o.y-4,'#a0603a',10,60);const r=Math.random();if(r<.5)dropAt('coin',o.x,o.y,{val:irand(2,6)+G.floor});else if(r<.6)dropAt('item',o.x,o.y,{id:'pan'});else if(r<.66)dropAt('item',o.x,o.y,{id:'polvo'});}
function fireWave(){const p=G.player,w=G.weapon;if(w.fists){p.charging=false;return;}const s=wStats(w);const el=weaponTopElem(s);
  G.projs.push({x:p.x+Math.cos(p.face)*10,y:p.y-6+Math.sin(p.face)*10,vx:Math.cos(p.face)*190,vy:Math.sin(p.face)*190,r:6+Math.min(6,s.mag/20),from:'p',life:.85,col:el?ELEM_COL[el]:'#d8d8ff',hit:[],wave:true});
  Snd.sfx('wave');useWhp(2);p.atkCd=.7;}
function setDirFromAngle(p){const a=p.face;const c=Math.cos(a),s=Math.sin(a);if(Math.abs(c)>Math.abs(s)*1.05){p.dir='s';p.left=c<0;}else p.dir=s>0?'d':'u';}

function updatePlayer(dt){const p=G.player;const I=Inp;
  p.inv=Math.max(0,p.inv-dt);p.atkCd=Math.max(0,p.atkCd-dt);p.rollCd=Math.max(0,p.rollCd-dt);p.comboT=Math.max(0,p.comboT-dt);
  let mx=I.mx,my=I.my;const mag=Math.hypot(mx,my);if(mag>1){mx/=mag;my/=mag;}
  // interacción
  G.interact=nearestInteract();
  const foeNear=G.enemies.some(e=>!e.dead&&e.aggro&&dist2(e.x,e.y,p.x,p.y)<38*38);
  if(I.atkPressed){Snd.resume();if(G.interact&&p.atkT<=0&&(G.interact.type==='npc'||!foeNear)){interact(G.interact);I.atkPressed=false;I.atkHeld=false;p.charging=false;}
    else{if(p.afterRoll>0)p.lungeArm=true;const b=p.atkT;startSwing();if(p.atkT===b)p.atkBuf=.2;else if(p.lungeArm){p.lungeT=.2;p.kbx+=Math.cos(p.face)*150;p.kby+=Math.sin(p.face)*150;}p.lungeArm=false;p.charging=true;p.chargeT=0;}}
  if(p.atkBuf>0){p.atkBuf-=dt;if(p.atkCd<=0&&p.rollT<=0&&p.atkT<=0){p.atkBuf=0;startSwing();}}
  p.afterRoll=Math.max(0,(p.afterRoll||0)-dt);p.lungeT=Math.max(0,(p.lungeT||0)-dt);p.rollBuf=Math.max(0,(p.rollBuf||0)-dt);
  if(p.charging){if(I.atkHeld){if(p.atkT<=0)p.chargeT+=dt;if(p.chargeT>.55&&!p.chargeSnd){p.chargeSnd=true;Snd.sfx('charge');}}else{if(p.chargeT>=.55)fireWave();p.charging=false;p.chargeT=0;p.chargeSnd=false;}}
  if(I.rollPressed&&!(p.rollCd<=0&&p.rollT<=0))p.rollBuf=.18;
  if((I.rollPressed||p.rollBuf>0)&&p.rollCd<=0&&p.rollT<=0){p.rollBuf=0;p.pdUsed=false;p.rollT=.3;p.inv=Math.max(p.inv,.34);p.rollCd=.45;const a=mag>.2?Math.atan2(my,mx):p.face;p.rdx=Math.cos(a);p.rdy=Math.sin(a);p.atkT=0;p.charging=false;Snd.sfx('roll');}
  if(I.potionPressed)usePotion();
  I.atkPressed=false;I.rollPressed=false;I.potionPressed=false;
  // ataque en curso
  if(p.atkT>0){p.atkT-=dt;if(!p.hitDone&&p.atkT<=p.atkDur*.55){p.hitDone=true;doHit();}if(p.atkT<=0){p.atkT=0;p.comboT=.38;}}
  let vx=0,vy=0;
  if(p.rollT>0){p.rollT-=dt;const rs=p.rollT>.1?195:130;vx=p.rdx*rs;vy=p.rdy*rs;p.vx=vx*.5;p.vy=vy*.5;if(Math.random()<.5)G.parts.push({x:p.x,y:p.y,vx:0,vy:0,t:0,life:.25,col:'#c8c0b0',s:2});if(p.rollT<=0)p.afterRoll=.25;}
  else{// correr: con el joystick a fondo (o Shift) acelera hasta +25%
    const full=(mag>.92||I.keys.shift)&&p.atkT<=0;p.runT=full?Math.min(1,(p.runT||0)+dt*1.6):Math.max(0,(p.runT||0)-dt*3);
    const sp=78*(1+.25*p.runT)*(p.atkT>0?.55:1)*(p.charging&&p.chargeT>.2?.65:1);
    const acc=(mag>.05?1100:1400)*dt;p.vx=approachV(p.vx||0,mx*sp,acc);p.vy=approachV(p.vy||0,my*sp,acc);vx=p.vx;vy=p.vy;
    if(mag>.2&&p.atkT<=0){p.face=Math.atan2(my,mx);setDirFromAngle(p);}
    if(p.runT>.6&&mag>.5&&Math.random()<.25)G.parts.push({x:p.x-mx*4,y:p.y+1,vx:-mx*20,vy:-8,t:0,life:.3,col:'#b8b0a0',s:2});}
  vx+=p.kbx;vy+=p.kby;p.kbx*=Math.pow(.001,dt);p.kby*=Math.pow(.001,dt);
  moveSlide(G.map,p,vx*dt,vy*dt);
  p.moving=mag>.2&&p.rollT<=0;if(p.moving)p.anim+=dt*(8+4*(p.runT||0));
  // niebla del minimapa
  if(G.mode==='dungeon'){const m=G.map,tx=p.x/TS|0,ty=p.y/TS|0;for(let y=ty-6;y<=ty+6;y++)for(let x=tx-7;x<=tx+7;x++)if(x>=0&&y>=0&&x<m.w&&y<m.h)m.seen[y*m.w+x]=1;}
}
function interact(o){const p=G.player;Snd.sfx('menu');if(o.use){o.use(o);return;}
  if(o.type==='chest'){o.open=true;Snd.sfx('pick');const b=BIOMES[G.map.bi];const loot=[];const r=Math.random();
    const g1=pick(b.gems);G.bag.gems[g1]=(G.bag.gems[g1]||0)+1;loot.push(GEMS[g1].n);
    if(r<.45){const g2=pick(b.gems);G.bag.gems[g2]=(G.bag.gems[g2]||0)+1;loot.push(GEMS[g2].n);}
    else if(r<.75){const it=pick(['polvo','polvo','pan','pluma','tonico']);G.bag.items[it]=(G.bag.items[it]||0)+1;loot.push(ITEMS[it].n);}
    const gd=irand(10,25)+G.floor*6;G.gold+=gd;loot.push(gd+' de oro');UI.toast('Cofre: '+loot.join(', '));burst(o.x,o.y-6,'#ffe060',14,60);}
  else if(o.type==='stairs'){if(!o.open){UI.toast('La escalera está sellada. Un enemigo con brillo dorado lleva la llave');return;}UI.stairsMenu();}
  else if(o.type==='spring'){o.used=true;G.hp=G.hpMax;Snd.sfx('heal');UI.toast('El manantial te devuelve toda la vida');burst(o.x,o.y-4,'#7ad8ff',16,50);}
  else if(o.type==='npc')UI.npc(o);
  else if(o.type==='well')UI.wellMenu();}

// ---------- Enemigos ----------
function enemyShoot(e,a,sp,col,dmgMul,r){G.projs.push({x:e.x,y:e.y-e.r*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:r||3,from:'e',life:3,col:col||'#e07aff',dmg:e.atk*(dmgMul||1)});}
function updateEnemy(e,dt){const p=G.player;if(e.dead)return;
  e.flash=Math.max(0,e.flash-dt);e.anim+=dt*(e.st==='dash'?14:6);e.cool-=dt;e.t-=dt;
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  if(e.boss){updateBoss(e,dt,d,a);return;}
  if(e.stun>0){e.stun-=dt;moveEnt(G.map,e,e.kbx*dt,e.kby*dt);e.kbx*=.85;e.kby*=.85;return;}
  if(!e.aggro){if(d<115&&(Math.random()<.1&&lineFree(G.map,e.x,e.y-4,p.x,p.y-4)))e.aggro=true;}else if(d>240)e.aggro=false;
  const ai=e.def.ai;let vx=0,vy=0;const sp=e.spd;
  if(!e.aggro){if(e.t<=0){e.t=rand(1,2.5);const wa=rand(0,TAU);const go=Math.random()<.6;e.wx=go?Math.cos(wa):0;e.wy=go?Math.sin(wa):0;}vx=e.wx*sp*.35;vy=e.wy*sp*.35;}
  else if(e.st==='wind'){if(e.t<=0){
      if(ai==='charge'){e.st='dash';e.t=.45;e.dax=Math.cos(e.da);e.day=Math.sin(e.da);}
      else if(ai==='shoot'){enemyShoot(e,a,90,e.def.weak==='sag'?'#a070ff':'#ff8a3a');if(G.floor>12)enemyShoot(e,a+.3,90);if(G.floor>18)enemyShoot(e,a-.3,90);Snd.sfx('shoot');e.st='idle';e.cool=rand(1.6,2.4);}
      else{if(d<e.r+18)hurtPlayer(e.atk*(ai==='tank'?1.4:1),e.x,e.y);e.st='idle';e.cool=ai==='tank'?1.5:1.1;e.lunge=.12;}}
    else if(ai==='chase'||ai==='tank'){vx=Math.cos(a)*20;vy=Math.sin(a)*20;}}
  else if(e.st==='dash'){vx=e.dax*sp*4;vy=e.day*sp*4;if(d<e.r+6)hurtPlayer(e.atk*1.2,e.x,e.y);if(e.t<=0){e.st='idle';e.cool=1.4;}}
  else{ // persecución
    if(ai==='chase'||ai==='tank'){vx=Math.cos(a)*sp;vy=Math.sin(a)*sp;if(d<e.r+16&&e.cool<=0){e.st='wind';e.t=ai==='tank'?.6:.38;}}
    else if(ai==='charge'){if(d>70){vx=Math.cos(a)*sp;vy=Math.sin(a)*sp;}else{vx=-Math.sin(a)*sp*.5;vy=Math.cos(a)*sp*.5;}if(d<110&&e.cool<=0){e.st='wind';e.t=.5;e.da=a;}}
    else if(ai==='shoot'){const want=d<55?-1:d>105?1:0;vx=Math.cos(a)*sp*want+(-Math.sin(a))*sp*.4*Math.sin(G.time+e.ph);vy=Math.sin(a)*sp*want+Math.cos(a)*sp*.4*Math.sin(G.time+e.ph);if(e.cool<=0&&d<170){e.st='wind';e.t=.35;}}
    else if(ai==='fly'){const w=Math.sin(G.time*3+e.ph);vx=Math.cos(a)*sp+(-Math.sin(a))*sp*.9*w;vy=Math.sin(a)*sp+Math.cos(a)*sp*.9*w;if(d<e.r+6&&e.cool<=0){hurtPlayer(e.atk,e.x,e.y);e.cool=.9;}}
  }
  if(e.lunge>0){e.lunge-=dt;vx+=Math.cos(a)*60;vy+=Math.sin(a)*60;}
  if(Math.abs(vx)>2)e.face=vx>0?1:-1;
  const hit=moveEnt(G.map,e,vx*dt,vy*dt);if(hit&&e.st==='dash'){e.st='idle';e.cool=1.2;e.stun=.4;G.shake=.1;}
}
function separate(){const E=G.enemies;for(let i=0;i<E.length;i++){const a=E[i];if(a.dead)continue;for(let j=i+1;j<E.length;j++){const b=E[j];if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r-2;const d2=dx*dx+dy*dy;
  if(d2<rr*rr&&d2>.01){const d=Math.sqrt(d2),push=(rr-d)/2,nx=dx/d,ny=dy/d;if(!a.boss)moveEnt(G.map,a,-nx*push,-ny*push);if(!b.boss)moveEnt(G.map,b,nx*push,ny*push);}}}}
function updateBoss(e,dt,d,a){const ph2=e.hp<e.maxhp*.5;const spdm=ph2?1.35:1;const def=e.def;
  if(e.kbx){moveEnt(G.map,e,e.kbx*dt,e.kby*dt);e.kbx*=.8;e.kby*=.8;}
  if(d<e.r+6&&e.st!=='tele')hurtPlayer(e.atk,e.x,e.y);
  if(e.st==='idle'){if(def.spd>0){moveEnt(G.map,e,Math.cos(a)*def.spd*.6*dt,Math.sin(a)*def.spd*.6*dt);e.face=Math.cos(a)>0?1:-1;}
    if(e.t<=0){e.pat=def.pat[e.pi++%def.pat.length];e.st=e.pat;e.t=e.pat==='spread'?1.1:.8;e.n=0;e.aim=a;if(e.pat==='slam'){e.sx=G.player.x;e.sy=G.player.y;G.tele.push({x:e.sx,y:e.sy,r:30,t:0,life:.85/spdm});}}
    return;}
  const done=()=>{e.st='idle';e.t=rand(.9,1.5)/spdm;};
  switch(e.st){
    case 'ring': if(e.t<=0){const n=ph2?18:12;for(let i=0;i<n;i++)enemyShoot(e,i/n*TAU+(e.n*.15),75*spdm,'#ff7ad0',.8,4);Snd.sfx('shoot');e.n++;if(e.n>=(ph2?3:2))done();else e.t=.5/spdm;}break;
    case 'spread': if(e.t<=0||(e.t<.8&&e.n===0)){const n=ph2?7:5;for(let i=0;i<n;i++)enemyShoot(e,a+(i-(n-1)/2)*.18,110*spdm,'#ffb03a',.8,3);Snd.sfx('shoot');e.n++;if(e.n>=3)done();else e.t=.35/spdm;if(e.t<=0)e.t=.35;}break;
    case 'summon': if(e.t<=0){const alive=G.enemies.filter(x=>!x.dead&&!x.boss).length;if(alive<5){for(let i=0;i<(ph2?3:2);i++){const sx=e.x+rand(-40,40),sy=e.y+rand(10,40);if(boxFree(G.map,sx,sy,5,5)){const m=spawnEnemy(def.summon,sx,sy,false);m.aggro=true;burst(sx,sy,'#e07aff',10,40);}}}done();}break;
    case 'teleport': e.alpha=Math.max(0,e.t/.8);if(e.t<=0){for(let k=0;k<20;k++){const nx=rand(8*TS,26*TS),ny=rand(6*TS,19*TS);if(Math.hypot(nx-G.player.x,ny-G.player.y)>70&&boxFree(G.map,nx,ny,9,7)){e.x=nx;e.y=ny;break;}}e.alpha=1;burst(e.x,e.y-10,'#e07aff',20,70);done();e.t=.4;}break;
    case 'charge': if(e.n===0){if(e.t<=0){e.n=1;e.t=.65;e.aim=Math.atan2(G.player.y-e.y,G.player.x-e.x);}}else{const hit=moveEnt(G.map,e,Math.cos(e.aim)*230*spdm*dt,Math.sin(e.aim)*230*spdm*dt);e.face=Math.cos(e.aim)>0?1:-1;if(hit||e.t<=0){if(hit){G.shake=.3;Snd.sfx('boom');}done();}}break;
    case 'slam': if(e.t<=0){G.shake=.4;Snd.sfx('boom');if(Math.hypot(G.player.x-e.sx,G.player.y-e.sy)<30)hurtPlayer(e.atk*1.5,e.sx,e.sy);burst(e.sx,e.sy,'#ffb03a',24,100);
        for(let i=0;i<8;i++)G.projs.push({x:e.sx,y:e.sy,vx:Math.cos(i/8*TAU)*90,vy:Math.sin(i/8*TAU)*90,r:3,from:'e',life:1.2,col:'#ffb03a',dmg:e.atk*.7});done();}break;
    default: done();
  }}

// ---------- Proyectiles, botín y partículas ----------
function updateProjs(dt){const p=G.player;for(const b of G.projs){b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(solidPx(G.map,b.x,b.y)){b.life=0;burst(b.x,b.y,b.col,4,30);continue;}
  if(b.from==='e'){if(Math.hypot(b.x-p.x,b.y-(p.y-6))<b.r+4&&p.inv<=0){hurtPlayer(b.dmg,b.x,b.y);b.life=0;}}
  else for(const e of G.enemies){if(e.dead||b.hit.includes(e))continue;if(Math.hypot(b.x-e.x,b.y-(e.y-e.r*.5))<b.r+e.r){b.hit.push(e);damageEnemy(e,calcDamage(G.weapon,e.def,'wave'),Math.atan2(b.vy,b.vx),60);}}
  if(b.wave&&Math.random()<.6)G.parts.push({x:b.x,y:b.y,vx:0,vy:0,t:0,life:.25,col:b.col,s:2});}
  G.projs=G.projs.filter(b=>b.life>0);}
function updateDrops(dt){const p=G.player;for(const o of G.drops){o.t+=dt;
  if(o.type==='abs'){if(o.t<.35){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.9;o.vy*=.9;}else{const a=Math.atan2(p.y-6-o.y,p.x-o.x),sp=120+o.t*200;o.x+=Math.cos(a)*sp*dt;o.y+=Math.sin(a)*sp*dt;if(Math.hypot(p.x-o.x,p.y-6-o.y)<6){o.gone=true;addAbs(o.val);Snd.sfx('abs');}}continue;}
  if(o.vz!==undefined){o.z+=o.vz*dt;o.vz-=300*dt;if(o.z<=0){o.z=0;o.vz=o.vz<-40?-o.vz*.35:0;}o.vx*=.92;o.vy*=.92;const nx=o.x+o.vx*dt,ny=o.y+o.vy*dt;if(!solidPx(G.map,nx,ny)){o.x=nx;o.y=ny;}}
  const d=Math.hypot(p.x-o.x,p.y-o.y);if(o.t>.4&&o.type==='coin'&&d<40){const a=Math.atan2(p.y-o.y,p.x-o.x);o.x+=Math.cos(a)*150*dt;o.y+=Math.sin(a)*150*dt;}
  if(o.t>.4&&d<10){o.gone=true;
    if(o.type==='coin'){G.gold+=Math.round(o.val*(G.ext.cur==='kaela'?1.1:1));Snd.sfx('coin');}
    else if(o.type==='gem'){G.bag.gems[o.id]=(G.bag.gems[o.id]||0)+1;Snd.sfx('pick');UI.toast('Obtuviste '+GEMS[o.id].n+' ('+statSummary(GEMS[o.id].s)+')');}
    else if(o.type==='item'){G.bag.items[o.id]=(G.bag.items[o.id]||0)+1;Snd.sfx('pick');UI.toast('Obtuviste '+ITEMS[o.id].n);}
    else if(o.type==='mat'){addMat(o.id);Snd.sfx('pick');UI.toast('Pieza: '+MATS[o.id].n);}
    else if(o.type==='key'){G.hasKey=true;Snd.sfx('key');const st=G.map.props.find(x=>x.type==='stairs');if(st)st.open=true;UI.toast('¡Llave del piso! La escalera está abierta');}}}
  G.drops=G.drops.filter(o=>!o.gone);}
function updateParts(dt){for(const q of G.parts){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy*=.9;}G.parts=G.parts.filter(q=>q.t<q.life);
  for(const t of G.texts)t.t+=dt;G.texts=G.texts.filter(t=>t.t<.8);for(const t of G.tele)t.t+=dt;G.tele=G.tele.filter(t=>t.t<t.life);}
function updateNPCs(dt){for(const o of G.map.props){if(o.type!=='npc')continue;o.anim=(o.anim||0)+dt;if(o.wander){o.wt=(o.wt||0)-dt;if(o.wt<=0){o.wt=rand(1.5,3);const a=rand(0,TAU);o.wx=Math.random()<.6?Math.cos(a)*14:0;o.wy=Math.random()<.6?Math.sin(a)*14:0;}
  const nx=o.x+o.wx*dt,ny=o.y+o.wy*dt;if(Math.hypot(nx-o.home.x,ny-o.home.y)<40&&boxFree(G.map,nx,ny,4,4)){o.x=nx;o.y=ny;}}}}

function update(dt){G.time+=dt;if(G.hitstop>0){G.hitstop-=dt;return;}G.shake=Math.max(0,G.shake-dt);
  if(G.mode!=='town'&&G.mode!=='dungeon')return;
  updatePlayer(dt);if(G.mode==='dead')return;
  for(const e of G.enemies)updateEnemy(e,dt);separate();G.enemies=G.enemies.filter(e=>!e.dead);
  updateProjs(dt);updateDrops(dt);updateParts(dt);if(G.mode==='town')updateNPCs(dt);}

// ---------- Dibujo ----------
let CV,CX,VW=320,VH=200,SCALE=3,DARK,DX;
function resize(){const w=innerWidth,h=innerHeight;SCALE=Math.max(2,Math.round(Math.min(w,h)/(Math.min(w,h)<500?190:210)));VW=Math.ceil(w/SCALE);VH=Math.ceil(h/SCALE);
  CV.width=VW;CV.height=VH;CV.style.width=VW*SCALE+'px';CV.style.height=VH*SCALE+'px';CX.imageSmoothingEnabled=false;DARK.width=VW;DARK.height=VH;}
function render(){const c=CX;c.fillStyle='#0a0710';c.fillRect(0,0,VW,VH);if(!G.map||!G.player)return;const m=G.map,p=G.player;
  let camx=Math.round(clamp(p.x-VW/2,0,Math.max(0,m.w*TS-VW))),camy=Math.round(clamp(p.y-8-VH/2,0,Math.max(0,m.h*TS-VH)));
  if(m.w*TS<VW)camx=Math.round((m.w*TS-VW)/2);if(m.h*TS<VH)camy=Math.round((m.h*TS-VH)/2);
  if(G.shake>0){camx+=irand(-2,2);camy+=irand(-2,2);}G.cam={x:camx,y:camy};
  c.save();c.translate(-camx,-camy);
  {const sx=Math.max(0,camx),sy=Math.max(0,camy),sw=Math.min(VW,m.w*TS-sx),sh=Math.min(VH,m.h*TS-sy);if(sw>0&&sh>0)c.drawImage(m.canvas,sx,sy,sw,sh,sx,sy,sw,sh);}
  // telegrafías
  for(const t of G.tele){const k=t.t/t.life;c.fillStyle='rgba(255,80,60,'+(.15+k*.3)+')';c.beginPath();c.ellipse(t.x,t.y,t.r,t.r*.7,0,0,TAU);c.fill();c.strokeStyle='rgba(255,200,120,.8)';c.beginPath();c.ellipse(t.x,t.y,t.r*k,t.r*.7*k,0,0,TAU);c.stroke();}
  // lista ordenada por y
  const L=[];const inView=(x,y,pad)=>x>camx-pad&&x<camx+VW+pad&&y>camy-pad&&y<camy+VH+pad+30;
  for(const o of m.props)if(inView(o.x,o.y,60)&&!o.broken&&!o.hidden)L.push({y:o.y,f:()=>drawProp(c,o)});
  for(const e of G.enemies)if(inView(e.x,e.y,40))L.push({y:e.y,f:()=>drawEnemy(c,e)});
  for(const o of G.drops)if(inView(o.x,o.y,20))L.push({y:o.y,f:()=>drawDrop(c,o)});
  L.push({y:p.y,f:()=>drawPlayer(c,p)});
  L.sort((a,b)=>a.y-b.y);for(const it of L)it.f();
  for(const b of G.projs){c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,2,2);}
  for(const q of G.parts){c.globalAlpha=1-q.t/q.life;c.fillStyle=q.col;c.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);}c.globalAlpha=1;
  // oscuridad
  if(m.kind==='dungeon'){const dk=DX;dk.globalCompositeOperation='source-over';dk.clearRect(0,0,VW,VH);dk.fillStyle='rgba(4,2,10,'+BIOMES[m.bi].light+')';dk.fillRect(0,0,VW,VH);dk.globalCompositeOperation='destination-out';
    const lt=(x,y,r)=>{dk.drawImage(SPR.light,Math.round(x-camx-r),Math.round(y-camy-r),r*2,r*2);};
    lt(p.x,p.y-6,m.boss?170:100);for(const l of m.lights)if(inView(l.x,l.y,80))lt(l.x,l.y,l.r+Math.sin(G.time*9+l.x)*3);for(const b of G.projs)lt(b.x,b.y,24);for(const e of G.enemies)if(e.key||e.boss)lt(e.x,e.y-6,e.boss?60:26);
    for(const o of G.drops)if(o.type!=='coin')lt(o.x,o.y,16);const st=m.props.find(x=>x.type==='stairs');if(st&&st.open)lt(st.x,st.y,40);
    c.restore();c.drawImage(DARK,0,0);c.save();c.translate(-camx,-camy);}
  for(const t of G.texts){const k=t.t/.8;drawNum(c,t.str,t.x,Math.round(t.y-k*12),k>.7&&((G.time*20)|0)%2?'#ffffff':t.col);}
  c.restore();
}
function shadow(c,x,y,w){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(Math.round(x-w/2),Math.round(y-1),w,2);c.fillRect(Math.round(x-w/2+1),Math.round(y-2),w-2,4);}
function drawPlayer(c,p){const w=G.weapon;shadow(c,p.x,p.y,10);if(p.inv>0&&p.rollT<=0&&((G.time*20)|0)%2)return;
  const fr=p.moving?(((p.anim|0)%2)):0;const CS=charSpr();let img=p.dir==='s'?(p.left?CS.L[fr]:CS.s[fr]):CS[p.dir][fr];
  if(CS.atk&&(p.atkT>0||(p.charging&&p.chargeT>.2)))img=p.dir==='s'?(p.left?CS.atkL:CS.atk.s):CS.atk[p.dir];
  const sx=Math.round(p.x-img.width/2),sy=Math.round(p.y-img.height+1);
  const drawW=()=>{if(w.fists||(p.atkT<=0&&!p.charging))return;const ws=weaponSprite(w),ty=WTYPE[wDef(w).t];let ang;
    if(p.atkT>0){const k=1-p.atkT/p.atkDur;if(ty===WTYPE.lan){ang=p.face;}else{const arc=ty.arc*Math.PI/180;const dirS=p.combo%2?-1:1;ang=p.face-dirS*arc/2+dirS*arc*Math.min(1,k*1.3);}}
    else ang=p.face+(p.chargeT>.55?Math.sin(G.time*30)*.1:0);
    const thrust=ty===WTYPE.lan&&p.atkT>0?Math.sin((1-p.atkT/p.atkDur)*Math.PI)*12:0;
    c.save();c.translate(Math.round(p.x),Math.round(p.y-7));c.rotate(ang);c.drawImage(ws,2+thrust,-ws.height/2);c.restore();
    if(p.atkT>0&&ty!==WTYPE.lan){const arc=ty.arc*Math.PI/180,el=weaponTopElem(wStats(w));c.strokeStyle=el?ELEM_COL[el]:'rgba(255,255,255,.7)';c.globalAlpha=.55;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y-7,ty.range*.85,p.face-arc/2,p.face+arc/2);c.stroke();c.globalAlpha=1;c.lineWidth=1;}};
  const behind=p.dir==='u';if(behind)drawW();
  if(p.rollT>0){c.save();c.translate(Math.round(p.x),Math.round(p.y-8));c.rotate((1-p.rollT/.3)*TAU*(p.rdx<0?-1:1));c.drawImage(img,-img.width/2,-img.height/2);c.restore();}else c.drawImage(img,sx,sy-(p.moving&&fr&&!CS.atk?1:0));
  if(!behind)drawW();
  if(p.charging&&p.chargeT>.2){const k=Math.min(1,p.chargeT/.55);const el=weaponTopElem(wStats(w));c.strokeStyle=k>=1?(el?ELEM_COL[el]:'#fff'):'rgba(255,255,255,.5)';c.beginPath();c.arc(p.x,p.y-7,6+k*6+(k>=1?Math.sin(G.time*20):0),0,TAU);c.stroke();}}
function drawEnemy(c,e){const S=e.boss?SPR.boss[e.k]:SPR.en[e.k];const fr=((e.anim|0)%2);const img=(e.face<0?S.l:S.r)[fr];const sz=img.width;
  shadow(c,e.x,e.y,e.boss?26:Math.max(8,e.r*2));if(e.alpha!==undefined)c.globalAlpha=e.alpha;
  const fly=e.def.ai==='fly'?Math.round(Math.sin(G.time*6+e.ph)*2)-3:0;let x=Math.round(e.x-sz/2),y=Math.round(e.y-sz+2+fly);
  if(e.st==='wind'&&!e.boss)x+=((G.time*40)|0)%2?1:-1;
  c.drawImage(img,x,y);
  if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=.8;c.drawImage(img,x,y);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  c.globalAlpha=1;
  if(e.key){c.drawImage(SPR.key,Math.round(e.x-5),y-9+Math.round(Math.sin(G.time*4)*1.5));}
  if(e.st==='wind'&&!e.boss){c.fillStyle='#ffe14a';c.fillRect(Math.round(e.x)-1,y-5,2,3);c.fillRect(Math.round(e.x)-1,y-1,2,1);}
  if(!e.boss&&e.hp<e.maxhp){c.fillStyle='#1a1020';c.fillRect(Math.round(e.x-7),y-3,14,2);c.fillStyle='#ff5a5a';c.fillRect(Math.round(e.x-7),y-3,Math.round(14*e.hp/e.maxhp),2);}}
function drawDrop(c,o){const z=Math.round(o.z||0);if(o.type==='abs'){c.fillStyle=((G.time*20+o.t*50)|0)%2?'#e0b0ff':'#8a5aff';c.fillRect(Math.round(o.x)-1,Math.round(o.y)-1,3,3);return;}
  shadow(c,o.x,o.y,6);let img=o.type==='coin'?SPR.coin:o.type==='mat'?SPR.mat[o.id]:o.type==='key'?SPR.key:o.type==='gem'?SPR.gem[o.id]:SPR.item[o.id];const bob=o.type==='coin'?0:Math.round(Math.sin(G.time*4+o.x)*1.5);
  c.drawImage(img,Math.round(o.x-img.width/2),Math.round(o.y-img.height-z+bob));}
function drawProp(c,o){let img,x,y;
  switch(o.type){
    case 'chest':img=SPR.chest[o.open?1:0];break;case 'pot':img=SPR.pots[o.c];break;case 'spring':img=SPR.spring;break;
    case 'stairs':img=SPR.stairs[o.open?1:0];c.drawImage(img,Math.round(o.x-9),Math.round(o.y-12));if(o.open&&((G.time*3)|0)%2){c.fillStyle='rgba(255,240,160,.25)';c.fillRect(o.x-7,o.y-10,14,14);}return;
    case 'torch':img=SPR.torch[((G.time*6+o.x)|0)%2];break;case 'tree':img=SPR.tree;break;case 'fence':img=SPR.fence;break;
    case 'house':img=SPR.houses[o.k];break;case 'well':img=SPR.well[((G.time*3)|0)%2];break;
    case 'npc':{const f=((o.anim||0)*2|0)%2;img=SPR.npc[o.k][o.wander&&(o.wx||o.wy)?f:0];shadow(c,o.x,o.y,10);c.drawImage(img,Math.round(o.x-8),Math.round(o.y-17));
      if(G.interact===o){c.fillStyle='#ffe14a';c.fillRect(Math.round(o.x)-1,Math.round(o.y)-26+Math.round(Math.sin(G.time*6)),2,4);c.fillRect(Math.round(o.x)-1,Math.round(o.y)-21,2,1);}return;}
    default:if(o.draw){o.draw(c,o);if(G.interact===o){c.fillStyle='#ffe14a';const yy=Math.round(o.y-(o.mh||20)-8+Math.sin(G.time*6));c.fillRect(Math.round(o.x)-1,yy,2,4);c.fillRect(Math.round(o.x)-1,yy+5,2,1);}}return;}
  if(o.type==='chest'||o.type==='pot')shadow(c,o.x,o.y,10);
  x=Math.round(o.x-img.width/2);y=Math.round(o.y-img.height+(o.type==='spring'?6:1));c.drawImage(img,x,y);
  if(o.type==='chest'&&o.mimic&&!o.open&&G.ext.cur==='kaela'){c.fillStyle='#ff2a2a';c.fillRect(x+3,y+3,2,1);c.fillRect(x+9,y+3,2,1);}
  if(G.interact===o&&o.type!=='well'){c.fillStyle='#ffe14a';c.fillRect(Math.round(o.x)-1,y-8+Math.round(Math.sin(G.time*6)),2,4);c.fillRect(Math.round(o.x)-1,y-3,2,1);}}

// ---------- Bucle ----------
let lastT=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;if(!G.paused)update(dt);render();UI.tick(dt);}
