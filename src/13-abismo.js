// ===================== MEJORA 5: PISOS DESPUÉS DEL FINAL =====================
BIOMES.push(
  {n:'Abismo del Origen',from:26,to:30,en:['caballero','guiverno','golem','hechicero','gargola','anguila'],boss:'eco',song:2,
    gems:['filo2','arena2','arcano2','lucero2','ascua2','escarcha2','runa','acido'],
    pal:{f1:'#1e2a2e',f2:'#243236',f3:'#1a2427',top:'#070c0e',face:'#2a3e44',face2:'#345058',deco:'torre'},light:.8},
  {n:'Corazón del Pozo',from:31,to:35,en:['caballero','brasa','automata','espectro','libelula','arana','jabali','hechicero'],boss:'corazon',song:4,
    gems:['filo2','roble2','chispa2','brisa2','lucero2','ascua2','escarcha2','arcano2'],
    pal:{f1:'#3a1a22',f2:'#44202a',f3:'#33161d',top:'#100406',face:'#5a2232',face2:'#6a2a3c',deco:'forja'},light:.82});
BIOME_MATS.push(['luz','hierro','vidrio','piedra'],['luz','hierro','tela','madera']);
BOSSES.eco={n:'El Eco Hambriento',fam:'nmu',weak:'fue',resist:'sag',hp:16000,atk:28,spd:56,r:14,pat:['teleport','spread','ring','summon','charge','ring'],summon:'caballero',gem:'eco'};
BOSSES.corazon={n:'El Corazón del Pozo',fam:'arc',weak:'vie',resist:'fue',hp:24000,atk:32,spd:30,r:16,pat:['ring','slam','spread','summon','charge','ring','slam','teleport'],summon:'hechicero',gem:'corazon'};
defG('eco','Diente del Eco',{nmu:10,fue:8,atq:6,vel:4},0,'#c8b0ff',99);
defG('corazon','Latido del Pozo',{arc:12,vie:10,sag:8,mag:8,atq:6},0,'#ff5a7a',99);
BDRAW.eco=function(P,f){const s=f?1:0;const c='#5a5a7a',d='#3a3a56';P.e(16,18,12,10,d).e(16,14,10,9,c);for(let i=0;i<7;i++)P.tri(8+i*2.6,17+s,9.3+i*2.6,22+s,10.6+i*2.6,17+s,'#f0f0ff');
  P.r(8,16+s,16,1,'#2a0a1a');P.e(11,10,2,2,'#ff3a6a').e(21,10,2,2,'#ff3a6a').p(11,10,'#fff').p(21,10,'#fff');P.tri(6,8,2,0,10,6,d).tri(26,8,30,0,22,6,d);P.e(5,24-s,3,4,c).e(27,24+s,3,4,c);};
BDRAW.corazon=function(P,f){const s=f?2:0;P.e(16,17,12+s/2,12+s/2,'#8a1a2e').e(16,15,9,9,'#c8304a').e(13,12,3,3,'#ff8aa0');for(let i=0;i<8;i++){const a=i/8*TAU;P.l(16+Math.cos(a)*12,17+Math.sin(a)*12,16+Math.cos(a)*16,17+Math.sin(a)*15,'#5a0a1a');}
  P.r(12,15,8,2,'#2a0010').e(16,16,2,1,'#ffe060');P.r(10,2,12,3,'#ffd84a').p(10,1,'#ffd84a').p(16,0,'#ffd84a').p(21,1,'#ffd84a');};
// élites en el abismo
const _spawnA=spawnEnemy;spawnEnemy=function(k,x,y,key){const e=_spawnA(k,x,y,key);if(G.floor>STORY_END&&k!=='mimico'){e.elite=true;e.hp=e.maxhp=Math.round(e.hp*1.6);e.atk=Math.round(e.atk*1.3);e.abs=Math.round(e.abs*1.5);e.spd*=1.1;}return e;};
const _drawEA=drawEnemy;drawEnemy=function(c,e){if(e.elite){c.fillStyle='rgba(224,122,255,'+(.25+Math.sin(G.time*6)*.1)+')';c.beginPath();c.ellipse(e.x,e.y-e.r,e.r+4,e.r+3,0,0,TAU);c.fill();}_drawEA(c,e);};
// armas raras
defW('r1','Hoja Errante','esp',3,{atq:34,res:26,vel:22,mag:18,fue:14,hie:14,ray:14,vie:14,sag:14},[['e5',{atq:62,sag:48,fue:45,hie:45}]],'#e8d8ff','Nadie sabe quién la forjó. Tiene un poco de cada elemento.');
defW('r2','Colmillo de Medianoche','dag',4,{atq:40,res:28,vel:50,mag:30,nmu:30,arc:36},[['d5',{vel:62,arc:40,mag:36,atq:48}]],'#7a5aff','Solo brilla cuando no hay luna.');
defW('r3','Martillo Estelar','maz',4,{atq:60,res:54,vel:10,mag:24,ray:30,sag:30,roc:30},[['m5',{atq:78,res:70,met:36,roc:40}]],'#fff0a0','Cayó del cielo dentro del pozo.');
defW('r4','Lanza de Cristal','lan',4,{atq:50,res:36,vel:22,mag:30,hie:40,vie:30,vol:30},[['l5',{atq:62,vie:42,ray:42,sag:28}]],'#c0f8ff','Transparente y más dura que el acero.');
defW('r5','Espada del Abismo','esp',4,{atq:56,res:40,vel:24,mag:30,nmu:40,met:30,arc:40},[['e5',{atq:62,sag:48,fue:45,hie:45}]],'#6a4aa0','Bebe la oscuridad del fondo.');
const RARE=['r1','r2','r3','r4','r5'];
function giveRare(){const id=pick(RARE);if(!G.seenW.includes(id))G.seenW.push(id);if(G.weapons.length>=MAX_WEAPONS){const g=400+G.floor*20;G.gold+=g;UI.toast('Encontraste '+WEAPONS[id].n+', pero no puedes cargar más armas: la cambiaste por '+g+' de oro');return;}
  G.weapons.push(newWeapon(id));Snd.sfx('evolve');setTimeout(()=>UI.toast('¡Arma rara: '+WEAPONS[id].n+'! Mírala en el menú de Armas'),700);}
const _interactA=interact;interact=function(o){const fresh=o.type==='chest'&&!o.open&&!o.mimic;_interactA(o);
  if(fresh&&o.open&&G.floor>=16){const ch=G.floor>STORY_END?(o.secret?.45:.15):G.floor>=21?(o.secret?.3:.05):(o.secret?.15:0);if(Math.random()<ch)giveRare();}};
