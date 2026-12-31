// ===================== MEJORA 3: PISOS MÁS VARIADOS =====================
ENEMIES.mimico={n:'Cofre Mordedor',fam:'met',weak:'fue',resist:'hie',hp:60,atk:12,spd:56,ai:'charge',abs:14,r:7};
EDRAW.mimico=function(P,f){const o=f?2:0;P.r(1,7,14,8,'#8a5a2a').r(1,7,14,1,'#a87a3a').r(6,9,4,3,'#f0c040');P.r(1,2-o,14,4,'#9a6a32').r(1,2-o,14,1,'#b88a4a');
  P.r(2,6-o,12,1,'#2a0a10');for(let x=2;x<14;x+=2){P.p(x,6-o+1,'#fff').p(x+1,7,'#fff');}P.r(5,7,6,1+o,'#c03a4a').p(4,3-o,'#ff2a2a').p(11,3-o,'#ff2a2a');P.r(2,15,2,1,'#5a3a1a').r(12,15,2,1,'#5a3a1a');};
function spikeSprite(up){const P=new Painter(16,16);P.r(2,2,12,12,'#3a3440').r(2,2,12,1,'#504858');for(let y=0;y<3;y++)for(let x=0;x<3;x++){const cx=4+x*4,cy=4+y*4;if(up){P.tri(cx,cy+2,cx+1,cy-3,cx+2,cy+2,'#d8d8e8');P.p(cx+1,cy-2,'#ffffff');}else P.r(cx,cy+1,2,1,'#1a1420');}return P.cv;}
function ventSprite(){const P=new Painter(16,16);P.r(2,3,12,10,'#2a2024').r(2,3,12,1,'#4a3a3a');for(let x=4;x<13;x+=3)P.r(x,5,1,7,'#5a3a2a');P.p(8,8,'#ff6a1a');return P.cv;}
function crackSprite(){const P=new Painter(16,16);P.l(3,1,7,6,'#0a0610').l(7,6,5,10,'#0a0610').l(7,6,12,9,'#0a0610').l(12,9,11,14,'#0a0610').l(5,10,8,15,'#0a0610');P.p(8,6,'#8a8494').p(6,9,'#8a8494');return P.cv;}
const _bsPisos=buildSprites;buildSprites=function(){_bsPisos();SPR.spike=[spikeSprite(false),spikeSprite(true)];SPR.vent=ventSprite();SPR.crack=crackSprite();
  const a=[0,1].map(f=>{const P=new Painter(16,16);EDRAW.mimico(P,f);P.outline(OUT);return P.cv;});SPR.en.mimico={r:a,l:a.map(flipCanvas)};};
// ---------- generación ----------
function patchTiles(m,cx,cy){const c=m.canvas.getContext('2d');const T=SPR.biome[m.bi],pal=BIOMES[m.bi].pal;
  for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){if(x<0||y<0||x>=m.w||y>=m.h)continue;const v=m.t[y*m.w+x];
    if(v===1){c.drawImage(T.floor[0],x*TS,y*TS);if(mapAt(m,x,y-1)===0){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x*TS,y*TS,TS,4);}}
    else if(mapAt(m,x,y+1)===1)c.drawImage(T.face[0],x*TS,y*TS);else c.drawImage(T.top,x*TS,y*TS);}}
function addSecretRoom(m){const W=m.w,H=m.h;for(let tries=0;tries<60;tries++){const r=pick(m.rooms.slice(1));const side=irand(0,3);let wx,wy,rx,ry,rw=irand(4,6),rh=irand(3,5);
    if(side===0){wy=r.y-1;wx=irand(r.x+1,r.x+r.w-2);ry=wy-rh;rx=wx-(rw>>1);}else if(side===1){wy=r.y+r.h;wx=irand(r.x+1,r.x+r.w-2);ry=wy+1;rx=wx-(rw>>1);}
    else if(side===2){wx=r.x-1;wy=irand(r.y+1,r.y+r.h-2);rx=wx-rw;ry=wy-(rh>>1);}else{wx=r.x+r.w;wy=irand(r.y+1,r.y+r.h-2);rx=wx+1;ry=wy-(rh>>1);}
    if(rx<2||ry<2||rx+rw>W-2||ry+rh>H-2)continue;let ok=true;for(let y=ry-1;y<=ry+rh;y++)for(let x=rx-1;x<=rx+rw;x++)if(m.t[y*W+x]!==0)ok=false;
    if(!ok||m.t[wy*W+wx]!==0)continue;
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)m.t[y*W+x]=1;
    m.props.push({type:'crack',tx:wx,ty:wy,x:wx*TS+8,y:wy*TS+15,ir:24,mh:14,label:'Muro',draw:(c,o)=>{if(!o.done)c.drawImage(SPR.crack,o.tx*TS,o.ty*TS);},can:o=>!o.done,
      use:o=>{if(G.ext.cur!=='tor'){UI.toast(G.ext.party.includes('tor')?'El muro suena hueco. Cambia a Tor para romperlo':'El muro suena hueco. Alguien muy fuerte podría romperlo');return;}
        o.done=true;m.t[o.ty*W+o.tx]=1;patchTiles(m,o.tx,o.ty);for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)patchTiles(m,x,y);for(const q of o.hid)q.hidden=false;G.shake=.4;Snd.sfx('boom');burst(o.x,o.y-6,'#8a8494',24,90);UI.toast('¡Tor rompió el muro! Hay una sala secreta');}});
    const hid=[{type:'chest',x:(rx+(rw>>1))*TS+8,y:(ry+(rh>>1))*TS+8,open:false,secret:true,hidden:true}];if(Math.random()<.5)hid.push({type:'pot',x:rx*TS+8,y:ry*TS+8,c:2,hp:1,hidden:true});
    m.props[m.props.length-1].hid=hid;m.props.push(...hid);
    return true;}return false;}
function addTraps(m){const n=Math.min(9,2+Math.floor(m.floor/3));const fire=m.floor>=6;const st=m.rooms[0];m.traps=[];
  for(let k=0;k<n;k++){for(let t=0;t<20;t++){const r=pick(m.rooms);if(r===st)continue;const x=irand(r.x,r.x+r.w-1),y=irand(r.y,r.y+r.h-1);const px=x*TS+8,py=y*TS+8;
      if(m.props.some(p=>Math.abs(p.x-px)<20&&Math.abs(p.y-py)<20))continue;const kind=fire&&Math.random()<.45?'vent':'spike';
      const tr={type:'trap',kind,x:px,y:py-8,cx:px,cy:py,ph:rand(0,3),solid:false,draw:(c,o)=>{if(o.kind==='spike'){c.drawImage(SPR.spike[o.on?1:0],o.cx-8,o.cy-8);if(o.warn&&((G.time*16)|0)%2){c.fillStyle='rgba(255,80,60,.35)';c.fillRect(o.cx-6,o.cy-6,12,12);}}
        else{c.drawImage(SPR.vent,o.cx-8,o.cy-8);if(o.on){for(let i=0;i<6;i++){c.fillStyle=i%2?'#ffd83a':'#ff6a1a';c.fillRect(o.cx-3+irand(-1,1),o.cy-4-i*4,6-i%2*2,5);}}else if(o.warn){c.fillStyle='#ff6a1a';c.fillRect(o.cx-1,o.cy-3,2,2);}}}};
      m.props.push(tr);m.traps.push(tr);break;}}}
const _genDungeonP=genDungeon;
genDungeon=function(f){const m=_genDungeonP(f);if(m.boss)return m;
  if(f>=2&&Math.random()<.65)addSecretRoom(m);addTraps(m);
  if(f>=3)for(const p of m.props)if(p.type==='chest'&&!p.secret&&Math.random()<.22)p.mimic=true;
  return m;};
function updateTraps(dt){const m=G.map;if(!m.traps)return;const p=G.player;for(const o of m.traps){const per=o.kind==='spike'?2.4:3.2,up=o.kind==='spike'?.8:1.1;const t=(G.time+o.ph)%per;
  const was=o.on;o.on=t<up;o.warn=!o.on&&t>per-.5;if(o.on&&!was&&o.kind==='vent'&&Math.hypot(p.x-o.cx,p.y-o.cy)<120)Snd.sfx('shoot');
  if(o.on&&Math.abs(p.x-o.cx)<8&&Math.abs(p.y-o.cy)<9){if(o.kind==='vent'&&G.ext.cur==='nerea')continue;hurtPlayer(6+G.floor*1.4,o.cx,o.cy-20);}}}
// ---------- mímicos ----------
const _interactP=interact;interact=function(o){if(o.type==='chest'&&!o.open&&o.mimic){
    if(G.ext.cur==='kaela'){o.mimic=false;_interactP(o);const g=pick(BIOMES[G.map.bi].gems);G.bag.gems[g]=(G.bag.gems[g]||0)+1;setTimeout(()=>UI.toast('Kaela calmó al cofre mordedor: botín doble'),500);return;}
    o.open=true;o.hidden=true;const e=spawnEnemy('mimico',o.x,o.y,false);e.aggro=true;e.cool=.6;e.mimicLoot=true;G.shake=.3;Snd.sfx('hurt');UI.toast('¡El cofre muerde!');return;}
  if(o.type==='stairs'&&o.open)checkChallenge();_interactP(o);};
const _killP=killEnemy;killEnemy=function(e){_killP(e);if(e.mimicLoot){for(let i=0;i<2;i++)dropAt('gem',e.x,e.y,{id:pick(BIOMES[G.map.bi].gems)});dropAt('coin',e.x,e.y,{val:20+G.floor*8});}};
// ---------- desafíos ----------
const CHALS={
  rapido:{n:'Llega a la escalera en menos de 2 minutos'},
  intacto:{n:'Termina el piso recibiendo 3 golpes o menos'},
  cazador:{n:'Derrota a todos los monstruos antes de bajar'},
  sinpan:{n:'No comas pan ni tónico en este piso'}};
const _enterFloorP=enterFloor;enterFloor=function(f){_enterFloorP(f);G.chal=null;G.floorHits=0;G.floorT=0;G.usedPot=false;
  if(!G.map.boss&&Math.random()<.55){const k=pick(Object.keys(CHALS));G.chal={k,state:'on'};setTimeout(()=>UI.toast('Desafío: '+CHALS[k].n),900);}UI.chalHud();};
const _hurtP=hurtPlayer;hurtPlayer=function(raw,sx,sy){const b=G.hp;_hurtP(raw,sx,sy);if(G.hp<b){G.floorHits=(G.floorHits||0)+1;if(G.chal&&G.chal.k==='intacto'&&G.floorHits>3&&G.chal.state==='on'){G.chal.state='fail';UI.chalHud();}}};
const _potP=usePotion;usePotion=function(){const b=(G.bag.items.pan||0)+(G.bag.items.tonico||0);_potP();if(((G.bag.items.pan||0)+(G.bag.items.tonico||0))<b&&G.chal&&G.chal.k==='sinpan'&&G.chal.state==='on'){G.chal.state='fail';UI.chalHud();}};
const _updP=update;update=function(dt){_updP(dt);if(G.mode==='dungeon'&&!G.paused){updateTraps(dt);G.floorT=(G.floorT||0)+dt;if(G.chal&&G.chal.k==='rapido'&&G.chal.state==='on'&&G.floorT>120){G.chal.state='fail';UI.chalHud();}}};
function checkChallenge(){const c=G.chal;if(!c||c.state!=='on')return;if(c.k==='cazador'&&G.enemies.some(e=>!e.dead)){UI.toast('Desafío: aún quedan '+G.enemies.filter(e=>!e.dead).length+' monstruos');return;}
  c.state='done';G.ext.medals=(G.ext.medals||0)+1;const gold=60+G.floor*12;G.gold+=gold;const g=pick(BIOMES[G.map.bi].gems);G.bag.gems[g]=(G.bag.gems[g]||0)+1;const mt=rollMat();addMat(mt);
  Snd.sfx('evolve');UI.toast('¡Desafío cumplido! +'+gold+' oro, '+GEMS[g].n+' y '+MATS[mt].n);UI.chalHud();}
UI.chalHud=function(){const el=$('chal');const c=G.chal;if(!c||G.mode!=='dungeon'){el.textContent='';return;}el.textContent=(c.state==='done'?'✓ ':c.state==='fail'?'✗ ':'★ ')+CHALS[c.k].n;el.className=c.state;};
const _hudP=UI.hud;UI.hud=function(){_hudP.call(UI);const c=G.chal;if(c&&c.k==='rapido'&&c.state==='on'&&G.mode==='dungeon'){const left=Math.max(0,120-(G.floorT|0));$('chal').textContent='★ Llega a la escalera: '+Math.floor(left/60)+':'+('0'+left%60).slice(-2);}};
const _enterTownP=enterTown;enterTown=function(msg){G.chal=null;_enterTownP(msg);UI.chalHud();};
