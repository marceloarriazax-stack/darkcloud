// ===================== MEJORA 1: RECONSTRUIR EL PUEBLO =====================
function defaultExt(){return {built:[],mats:{},revUsed:false,party:['rian'],cur:'rian',equips:{},tut:{},tutOff:false,medals:0,deep:0};}
const MATS={
  madera:{n:'Tablón de Madera',col:'#b07a3a'},piedra:{n:'Bloque de Piedra',col:'#9a96a6'},hierro:{n:'Lingote de Hierro',col:'#c0c8d8'},
  vidrio:{n:'Vidrio Soplado',col:'#8ad8e8'},tela:{n:'Rollo de Tela',col:'#d86a7a'},luz:{n:'Cristal de Luz',col:'#fff3a0'}};
const BIOME_MATS=[['madera','madera','tela','piedra'],['piedra','piedra','tela','madera'],['vidrio','piedra','vidrio','tela'],['hierro','hierro','vidrio','piedra'],['hierro','vidrio','piedra','luz'],['luz','hierro','vidrio','piedra']];
const BUILDINGS=[
  {id:'posada',n:'Posada del Pozo',tx:6,ty:17,w:4,h:2,cost:{madera:4,piedra:2,tela:2},oro:150,desc:'Camas para todos: tu vida máxima sube 30.',
    npc:{k:'posadero',name:'Doña Brisa, la posadera',lines:['«¡Una cama caliente y sopa! Así cualquiera aguanta más golpes.»','«Desde que volvió la posada, el pueblo canta de noche.»']}},
  {id:'huerto',n:'Huerto de Miel',tx:20,ty:17,w:5,h:2,cost:{madera:3,tela:1},oro:80,solid:false,desc:'Cada vez que vuelves del pozo te esperan 2 Panes de Miel (hasta 9).',
    npc:{k:'hortelano',name:'Tobías, el hortelano',lines:['«Las abejas volvieron. ¡Llévate pan, que está tibio!»','«Tierra buena, manos buenas.»']}},
  {id:'molino',n:'Molino de Viento',tx:6,ty:8,w:3,h:2,cost:{madera:6,piedra:3,tela:3},oro:250,desc:'Da renta: al volver del pozo recibes 10 de oro por cada piso que alcanzaste.',
    npc:{k:'molinera',name:'Rosa, la molinera',lines:['«El viento trabaja por ti. Yo solo cuento las monedas.»','«Mientras más hondo bajes, más gente viene a moler aquí.»']}},
  {id:'taller',n:'Taller de Gemas',tx:21,ty:1,w:3,h:2,cost:{piedra:4,vidrio:4},oro:300,desc:'Fusiona 3 gemas iguales en su versión mayor.',
    npc:{k:'joyero',name:'Lino, el tallador',lines:['«Tres piedras chicas hacen una grande. Así es la vida.»']}},
  {id:'torre',n:'Torre del Vigía',tx:8,ty:1,w:2,h:2,cost:{piedra:6,hierro:3,vidrio:2},oro:400,desc:'Desde arriba se ve todo: la escalera y los cofres aparecen en el minimapa al entrar.',
    npc:{k:'vigia',name:'Ada, la vigía',lines:['«Desde la torre veo hasta el fondo del pozo... casi.»']}},
  {id:'capilla',n:'Capilla de la Luz',tx:22,ty:8,w:3,h:2,cost:{piedra:5,vidrio:3,luz:1},oro:600,desc:'Una vez por bajada, si caes, la luz te levanta con media vida.',
    npc:{k:'sacerdotisa',name:'Hermana Liora',lines:['«La luz no deja caer dos veces a quien la busca.»']}}
];
NPC_LOOK.posadero={skin:'#e8b890',hair:'#a03a2a',coat:'#d8a040',coat2:'#b88830',pants:'#6a4a3a',boots:'#3a2a1a',belt:'#ffffff',apron:'#f0f0e0'};
NPC_LOOK.hortelano={skin:'#c88a62',hair:'#e8c060',coat:'#5a8a3a',coat2:'#4a7230',pants:'#6a5a3a',boots:'#3a2a1a',belt:'#8a6a3a'};
NPC_LOOK.molinera={skin:'#f0c8a0',hair:'#3a2a20',coat:'#e0e0d0',coat2:'#c8c8b8',pants:'#6a6aa0',boots:'#3a2a1a',belt:'#a05a3a',hood:'#c04a4a'};
NPC_LOOK.joyero={skin:'#d8a880',hair:'#6a6a7a',beard:'#7a7a8a',coat:'#3a5a8a',coat2:'#2e4a72',pants:'#2a2a3a',boots:'#1a1a2a',belt:'#e07aff'};
NPC_LOOK.vigia={skin:'#e0b090',hair:'#c05a2a',coat:'#5a6a3a',coat2:'#4a5830',pants:'#4a3a2a',boots:'#2a1a10',belt:'#8a6a3a',scarf:'#3a8ad0'};
NPC_LOOK.sacerdotisa={skin:'#f2d0b0',hair:'#f0e0a0',hood:'#f0f0f8',coat:'#e8e8f0',coat2:'#c8c8d8',pants:'#e8e8f0',boots:'#a08a5a',belt:'#f0c040'};
function hasB(id){return G.ext&&G.ext.built.includes(id);}
function matIcon(id){const P=new Painter(12,12);const c=MATS[id].col;
  if(id==='madera'){P.r(1,4,10,4,c).r(1,4,10,1,shade(c,.3)).p(3,6,shade(c,-.3)).p(8,5,shade(c,-.3));}
  else if(id==='piedra'){P.r(2,3,8,7,c).r(2,3,8,1,shade(c,.3)).p(4,6,shade(c,-.3)).p(7,7,shade(c,-.3));}
  else if(id==='hierro'){P.tri(1,9,3,4,11,9,c).r(3,4,7,2,shade(c,.3));}
  else if(id==='vidrio'){P.r(4,2,4,2,c).e(6,7,3,3,c).p(5,6,'#fff');}
  else if(id==='tela'){P.e(6,6,4,4,c).e(6,6,2,2,shade(c,-.3)).p(6,6,shade(c,.3));}
  else{P.tri(6,0,10,5,2,5,shade(c,.3)).tri(2,5,10,5,6,11,c).p(5,3,'#fff');}
  P.outline(OUT);return P.cv;}
function ruinSprite(){const P=new Painter(48,34);P.r(4,14,6,18,'#8a8494').r(4,14,6,2,'#a8a2b2').r(30,8,6,24,'#8a8494').r(30,8,6,2,'#a8a2b2').r(10,22,20,10,'#6e6878');
  for(let i=0;i<9;i++)P.r(6+i*4,26+(i%3),5,3,i%2?'#7a7484':'#5e5868');P.r(14,18,18,2,'#8a5a2a').r(12,20,2,6,'#8a5a2a').r(38,24,8,8,'#6e6878');P.p(20,24,'#5a8a3a').p(21,23,'#5a8a3a').p(36,20,'#5a8a3a');
  P.outline(OUT);return P.cv;}
function bSprite(id,f){let P;
  if(id==='posada'){P=new Painter(64,46);P.r(4,18,56,26,'#d8c0a0');for(let y=22;y<44;y+=5)P.r(4,y,56,1,'#c0a888');P.tri(0,20,32,0,64,20,'#b04a3a').r(0,18,64,3,'#8a3a2a');
    P.r(28,28,9,16,'#5a3a22').r(8,26,9,7,'#3a5a7a').r(46,26,9,7,'#3a5a7a').p(9,27,'#ffe8a0').p(47,27,'#ffe8a0');P.r(40,14,10,8,'#7a5a2a').r(42,16,4,4,'#f0c040').r(46,17,2,2,'#f0c040');}
  else if(id==='huerto'){P=new Painter(80,30);P.r(0,6,80,22,'#6a4a2a');for(let r=0;r<3;r++)for(let x=4;x<78;x+=6){P.r(x,9+r*7,3,3,r===1?'#e8c040':'#4aa83a').p(x+1,8+r*7,'#6ad25a');}
    P.r(0,4,80,2,'#a07a42').r(0,27,80,2,'#a07a42');for(let x=0;x<80;x+=10)P.r(x,2,2,27,'#8a6a3a');P.r(70,0,7,8,'#d8b040').r(70,0,7,1,'#a07a20').p(73,3,'#3a2a10');}
  else if(id==='molino'){P=new Painter(48,64);P.tri(10,62,16,22,32,22,'#d8d0c0').r(16,22,16,40,'#d8d0c0').tri(32,22,38,62,32,62,'#c0b8a8').r(10,58,28,4,'#c0b8a8');P.r(20,46,8,16,'#5a3a22').r(21,34,6,6,'#3a5a7a');
    P.tri(14,24,24,10,34,24,'#8a3a2a');const a=f?Math.PI/4:0;for(let i=0;i<4;i++){const an=a+i*Math.PI/2;const x1=24+Math.cos(an)*22,y1=16+Math.sin(an)*22;P.l(24,16,x1,y1,'#6a4a2a');P.l(24+Math.cos(an+.15)*8,16+Math.sin(an+.15)*8,24+Math.cos(an+.08)*21,16+Math.sin(an+.08)*21,'#f0e8d8');}P.e(24,16,2,2,'#4a3a2a');}
  else if(id==='taller'){P=new Painter(48,46);P.r(4,18,40,26,'#8a8aa0');for(let y=22;y<44;y+=5)P.r(4,y,40,1,'#76768a');P.tri(0,20,24,4,48,20,'#3a5a8a').r(0,18,48,3,'#2e4a72');P.r(19,30,10,14,'#4a3a2a').r(8,26,8,7,'#6ad0ff').r(32,26,8,7,'#6ad0ff');
    P.tri(24,0,28,6,20,6,'#e07aff').tri(20,6,28,6,24,12,'#a050d0').p(23,4,'#fff');}
  else if(id==='torre'){P=new Painter(34,76);P.r(6,14,22,60,'#8a8494');for(let y=18;y<74;y+=6){P.r(6,y,22,1,'#706a7a');P.r(y%12?12:20,y,1,6,'#706a7a');}P.r(3,8,28,8,'#9a94a4');for(let x=3;x<31;x+=6)P.r(x,4,4,4,'#9a94a4');
    P.r(13,58,8,16,'#5a3a22').r(14,30,6,8,'#2a2a3a').p(16,32,'#ffe060').r(15,0,1,6,'#5a3a22').r(16,0,6,3,f?'#3a8ad0':'#d8432f');}
  else if(id==='capilla'){P=new Painter(52,60);P.r(6,30,40,28,'#e8e8f0');for(let y=34;y<58;y+=5)P.r(6,y,40,1,'#d0d0dc');P.tri(2,32,26,16,50,32,'#7a8ab0').r(2,30,48,3,'#5a6a90');
    P.r(19,4,14,26,'#e8e8f0').tri(17,6,26,0,35,6,'#7a8ab0').r(22,8,8,8,'#3a3a5a').e(26,12,2,2,'#f0c040');P.r(22,42,8,16,'#8a6a3a').e(26,42,4,3,'#8a6a3a');P.e(12,40,3,3,'#ffe060').e(40,40,3,3,'#ffe060').p(12,40,'#fff').p(40,40,'#fff');}
  P.outline(OUT);return P.cv;}
const _bsBase=buildSprites;
buildSprites=function(){_bsBase();SPR.ruin=ruinSprite();SPR.build={};for(const b of BUILDINGS)SPR.build[b.id]=[bSprite(b.id,0),bSprite(b.id,1)];SPR.mat={};for(const k in MATS)SPR.mat[k]=matIcon(k);
  for(const k of ['posadero','hortelano','molinera','joyero','vigia','sacerdotisa'])SPR.npc[k]=[drawHuman(NPC_LOOK[k],'d',0),drawHuman(NPC_LOOK[k],'d',1)];};
function matIconURL(id){return iconURL('m'+id,SPR.mat[id],3);}
function costHTML(b){return Object.keys(b.cost).map(k=>{const have=G.ext.mats[k]||0,ok=have>=b.cost[k];return '<span class="chip '+(ok?'ok':'no')+'"><img class="ci" src="'+matIconURL(k)+'">'+MATS[k].n+' '+have+'/'+b.cost[k]+'</span>';}).join('')+'<span class="chip '+(G.gold>=b.oro?'ok':'no')+'">Oro '+G.gold+'/'+b.oro+'</span>';}
function canBuild(b){return G.gold>=b.oro&&Object.keys(b.cost).every(k=>(G.ext.mats[k]||0)>=b.cost[k]);}
function addMat(id,n){G.ext.mats[id]=(G.ext.mats[id]||0)+(n||1);}
function rollMat(){const bi=G.map&&G.map.bi!==undefined?G.map.bi:0;const t=BIOME_MATS[Math.min(bi,BIOME_MATS.length-1)];let m=pick(t);if(m==='luz'&&Math.random()<.6)m=t[1];return m;}
// ---------- Pueblo: solares, edificios y vecinos ----------
function lotProps(m,b){const px=(b.tx+b.w/2)*TS,py=(b.ty+b.h+1)*TS;const built=hasB(b.id);
  if(built&&b.solid!==false)for(let j=b.ty+1;j<=b.ty+b.h;j++)for(let i=b.tx;i<b.tx+b.w;i++)m.t[j*m.w+i]=0;
  if(!built){for(let j=b.ty+1;j<=b.ty+b.h;j++)for(let i=b.tx;i<b.tx+b.w;i++)m.t[j*m.w+i]=0;
    m.props.push({type:'lot',x:px,y:py,mh:30,ir:30,label:'Construir',draw:(c,o)=>{c.drawImage(SPR.ruin,Math.round(o.x-24),Math.round(o.y-34));},use:()=>UI.buildMenu(b)});}
  else{m.props.push({type:'bld',x:px,y:py,mh:50,draw:(c,o)=>{const im=SPR.build[b.id][((G.time*2)|0)%2];c.drawImage(im,Math.round(o.x-im.width/2),Math.round(o.y-im.height));}});
    const n=b.npc;m.props.push({type:'npc',k:n.k,x:px+(b.id==='huerto'?28:22),y:py+14,name:n.name,role:'b_'+b.id,lines:n.lines,home:{x:px+22,y:py+14}});}}
const _genTownBase=genTown;
genTown=function(){const m=_genTownBase();for(const b of BUILDINGS)lotProps(m,b);return m;};
const _enterTownBase=enterTown;
enterTown=function(msg){const from=G.mode;_enterTownBase(msg);if(from==='dungeon'||from==='dead'){G.ext.revUsed=false;const got=[];
  if(hasB('molino')){const r=10*G.maxFloor;G.gold+=r;got.push('el molino dio '+r+' de oro');}
  if(hasB('huerto')){const before=G.bag.items.pan||0;G.bag.items.pan=Math.min(9,before+2);if(G.bag.items.pan>before)got.push('el huerto dio '+(G.bag.items.pan-before)+' pan');}
  if(got.length)setTimeout(()=>UI.toast('En el pueblo: '+got.join(' y ')),600);saveGame();}};
const _playerDieBase=playerDie;
playerDie=function(){if(hasB('capilla')&&!G.ext.revUsed&&G.mode==='dungeon'){G.ext.revUsed=true;G.hp=Math.round(G.hpMax*.5);G.player.inv=2;Snd.sfx('evolve');burst(G.player.x,G.player.y-8,'#fff3a0',30,80);UI.toast('La Capilla de la Luz te levantó (una vez por bajada)');return;}_playerDieBase();};
const _enterFloorBase=enterFloor;
enterFloor=function(f){_enterFloorBase(f);if(hasB('torre'))G.map.reveal=true;};
// botín de piezas
const _interactBase=interact;
interact=function(o){const wasChest=o.type==='chest'&&!o.open;_interactBase(o);if(wasChest&&o.open&&Math.random()<.75){const n=Math.random()<.35?2:1;const got=[];for(let i=0;i<n;i++){const k=rollMat();addMat(k);got.push(MATS[k].n);}setTimeout(()=>UI.toast('Piezas: '+got.join(', ')),350);}};
const _breakPotBase=breakPot;
breakPot=function(o){_breakPotBase(o);if(Math.random()<.18)dropAt('mat',o.x,o.y,{id:rollMat()});};
const _killBase=killEnemy;
killEnemy=function(e){_killBase(e);if(e.boss){for(let i=0;i<4;i++)dropAt('mat',e.x+rand(-12,12),e.y+rand(-8,8),{id:rollMat()});dropAt('mat',e.x,e.y-6,{id:'luz'});}else if(Math.random()<.07)dropAt('mat',e.x,e.y,{id:rollMat()});};
const FUSE={filo:'filo2',roble:'roble2',arena:'arena2',arcano:'arcano2',ascua:'ascua2',escarcha:'escarcha2',chispa:'chispa2',brisa:'brisa2',lucero:'lucero2'};
UI.buildMenu=function(b){const A=this.acts={x:()=>this.close(),go:()=>{if(!canBuild(b))return;G.gold-=b.oro;for(const k in b.cost)G.ext.mats[k]-=b.cost[k];G.ext.built.push(b.id);
    if(b.id==='posada'){G.hpMax+=30;G.hp=G.hpMax;}Snd.sfx('evolve');G.shake=.3;const p={x:G.player.x,y:G.player.y};G.map=genTown();G.player.x=p.x;G.player.y=p.y;saveGame();
    this.alert('¡'+b.n+' reconstruida!',esc(b.desc)+'<br><br>'+esc(b.npc.name)+' volvió al pueblo. Pueblo reconstruido: '+G.ext.built.length+'/'+BUILDINGS.length+'.');}};
  const ok=canBuild(b);const h='<h2>Ruinas: '+esc(b.n)+'</h2><div class="txt">'+esc(b.desc)+'</div><h3>Necesitas</h3><div class="chips">'+costHTML(b)+'</div><div class="mini">Las piezas salen de cofres, vasijas, monstruos y jefes del pozo. Pueblo reconstruido: '+G.ext.built.length+'/'+BUILDINGS.length+'.</div>'
    +'<div class="row"><button class="b'+(ok?' pri':'')+'" data-a="go" '+(ok?'':'disabled')+'>Reconstruir</button><button class="b" data-a="x">Volver</button></div>';this.show(h);this.acts=A;};
