'use strict';
// ===================== DATOS DEL JUEGO: Alma de Acero =====================
const SAVE_KEY = 'almaAcero_v1';
const STATS = ['atq','res','vel','mag','fue','hie','ray','vie','sag','bes','nmu','acu','roc','pla','vol','met','arc'];
const ELEMS = ['fue','hie','ray','vie','sag'];
const FAMS = ['bes','nmu','acu','roc','pla','vol','met','arc'];
const STAT_NAME = {atq:'Ataque',res:'Resistencia',vel:'Velocidad',mag:'Magia',fue:'Fuego',hie:'Hielo',ray:'Rayo',vie:'Viento',sag:'Sagrado',
  bes:'Bestias',nmu:'No muertos',acu:'Acuáticos',roc:'Rocas',pla:'Plantas',vol:'Voladores',met:'Metal',arc:'Arcanos'};
const STAT_SHORT = {atq:'ATQ',res:'RES',vel:'VEL',mag:'MAG',fue:'FUE',hie:'HIE',ray:'RAY',vie:'VIE',sag:'SAG',
  bes:'BES',nmu:'NMU',acu:'ACU',roc:'ROC',pla:'PLA',vol:'VOL',met:'MET',arc:'ARC'};
const STAT_CAP = {atq:320,res:250,vel:99,mag:250};
const capOf = k => STAT_CAP[k] || 99;
const STAT_COL = {atq:'#ff8a6a',res:'#c99a5b',vel:'#f3dc7a',mag:'#b48cff',fue:'#ff6a2a',hie:'#7fd8ff',ray:'#ffe14a',vie:'#8dff9a',sag:'#fff3b0',
  bes:'#d9a066',nmu:'#c9c9e0',acu:'#4aa8ff',roc:'#a89a88',pla:'#6ad25a',vol:'#bfe6ff',met:'#b0b8c8',arc:'#e07aff'};
const FAM_NAME = {bes:'Bestia',nmu:'No muerto',acu:'Acuático',roc:'Roca',pla:'Planta',vol:'Volador',met:'Metal',arc:'Arcano'};
const ELEM_NAME = {fue:'Fuego',hie:'Hielo',ray:'Rayo',vie:'Viento',sag:'Sagrado'};

// Tipos de arma: alcance, arco del golpe, tiempos, combo, crecimiento por nivel
const WTYPE = {
  esp:{n:'Espada', range:22, arc:115, swing:.2,  cd:.36, combo:3, kb:70,  grow:{atq:2,res:2,vel:1,mag:1}},
  dag:{n:'Daga',   range:17, arc:90,  swing:.11, cd:.2,  combo:4, kb:40,  grow:{atq:1,res:1,vel:2,mag:1}},
  maz:{n:'Maza',   range:25, arc:170, swing:.3,  cd:.62, combo:2, kb:140, grow:{atq:3,res:3,vel:0,mag:1}},
  lan:{n:'Lanza',  range:34, arc:44,  swing:.18, cd:.42, combo:3, kb:80,  grow:{atq:2,res:1,vel:1,mag:2}},
  pun:{n:'Puños',  range:13, arc:90,  swing:.12, cd:.3,  combo:3, kb:30,  grow:{}}
};
const TIER = {1:{slots:2,max:6},2:{slots:3,max:8},3:{slots:4,max:10},4:{slots:5,max:12},5:{slots:6,max:15}};

// ---------- Armas y su árbol de evolución ----------
const WEAPONS = {};
function defW(id,n,t,tier,s,ev,col,desc,price){ WEAPONS[id]={id,n,t,tier,s,ev:(ev||[]).map(e=>({to:e[0],req:e[1]})),col,desc,price:price||0}; }
// ESPADAS
defW('e1','Espada de Aprendiz','esp',1,{atq:8,res:14,vel:10,mag:3},[['e2a',{atq:14,fue:10}],['e2b',{atq:14,hie:10}],['e2c',{vel:16,vie:10}]],'#c9d1d9','Una hoja sencilla que aprende contigo.',60);
defW('e2a','Hoja de Ascuas','esp',2,{atq:15,res:18,vel:12,mag:6,fue:12},[['e3a',{atq:26,fue:28}],['e3b',{atq:22,fue:16,nmu:15,mag:12}]],'#ff8a4a','El metal nunca se enfría del todo.');
defW('e2b','Filo de Escarcha','esp',2,{atq:15,res:20,vel:11,mag:7,hie:12},[['e3c',{atq:26,hie:28}],['e3d',{atq:22,hie:16,acu:15}]],'#9fe4ff','Deja escarcha en el aire al cortar.');
defW('e2c','Sable Céfiro','esp',2,{atq:13,res:16,vel:18,mag:6,vie:12},[['e3e',{vel:28,vie:24,ray:14}]],'#b4ffb4','Liviano como una ráfaga.');
defW('e3a','Espada Volcánica','esp',3,{atq:28,res:26,vel:14,mag:10,fue:30},[['e4a',{atq:42,fue:40,hie:18,sag:20}]],'#ff5a1a','Forjada dentro de un cráter.');
defW('e3b','Hoja Crepuscular','esp',3,{atq:24,res:24,vel:16,mag:16,fue:18,nmu:18,sag:8},[['e4b',{atq:38,sag:32,nmu:32}]],'#ffb07a','Brilla más cuando cae la tarde.');
defW('e3c','Colmillo Glacial','esp',3,{atq:28,res:28,vel:13,mag:12,hie:30},[['e4a',{atq:42,hie:40,fue:18,sag:20}]],'#bff0ff','Muerde con frío de montaña.');
defW('e3d','Espada Marea','esp',3,{atq:24,res:26,vel:15,mag:14,hie:18,acu:18},[['e4c',{atq:38,acu:35,hie:30,ray:14}]],'#5ac8ff','Suena como olas al moverla.');
defW('e3e','Sable Tempestad','esp',3,{atq:24,res:22,vel:30,mag:12,vie:26,ray:14},[['e4d',{vel:44,ray:32,vie:34}]],'#e8ff7a','Lleva una tormenta dentro.');
defW('e4a','Aurora Eterna','esp',4,{atq:44,res:36,vel:18,mag:20,fue:40,hie:40,sag:22},[['e5',{atq:62,sag:48,fue:45,hie:45}]],'#ffd0f0','Fuego y hielo en paz.');
defW('e4b','Juramento Solar','esp',4,{atq:40,res:34,vel:20,mag:26,fue:22,sag:34,nmu:34},[['e5',{atq:62,sag:48,fue:45,hie:45}]],'#fff07a','Ningún muerto lo resiste.');
defW('e4c','Hoja Abisal','esp',4,{atq:40,res:38,vel:18,mag:22,hie:32,ray:16,acu:36},[],'#3a7aff','Traída del fondo del lago.');
defW('e4d','Filo del Trueno Errante','esp',4,{atq:38,res:30,vel:46,mag:18,ray:34,vie:36},[],'#fff35a','Corta antes de que suene.');
defW('e5','Alma de Acero','esp',5,{atq:64,res:50,vel:26,mag:34,fue:46,hie:46,sag:50},[],'#ffffff','La espada que da nombre a la leyenda.');
// DAGAS
defW('d1','Daga de Viajero','dag',1,{atq:6,res:10,vel:18,mag:4},[['d2a',{vel:24,bes:12}],['d2b',{vel:22,ray:10}],['d2c',{mag:12,sag:10}]],'#d8d0c0','Corta rápido y vuelve a cortar.',120);
defW('d2a','Colmillo de Lobo','dag',2,{atq:11,res:14,vel:26,mag:5,bes:15},[['d3a',{atq:22,bes:30,vel:34}]],'#f0e0c0','Huele a cacería.');
defW('d2b','Aguijón Eléctrico','dag',2,{atq:10,res:12,vel:26,mag:8,ray:12,pla:8},[['d3b',{ray:30,vel:34,vol:15}]],'#ffe85a','Pica y da calambre.');
defW('d2c','Daga Lunar','dag',2,{atq:9,res:12,vel:24,mag:14,sag:12},[['d3c',{mag:28,sag:28,hie:12}]],'#e0e8ff','Brilla con luz de luna.');
defW('d3a','Garra Salvaje','dag',3,{atq:24,res:20,vel:36,mag:8,bes:32},[['d4a',{atq:38,bes:48,vel:45}]],'#ffcf8a','Tres cortes por respiro.');
defW('d3b','Picadura de Tormenta','dag',3,{atq:20,res:18,vel:36,mag:14,ray:32,vol:16},[['d4b',{ray:48,vel:48,vie:20}]],'#fff05a','Los voladores la temen.');
defW('d3c','Lágrima de Luna','dag',3,{atq:18,res:18,vel:32,mag:30,hie:14,sag:30},[['d4c',{mag:44,sag:44,arc:28}]],'#c8d8ff','Fría como la noche clara.');
defW('d4a','Colmillo del Rey Bestia','dag',4,{atq:40,res:28,vel:48,mag:10,bes:50},[['d5',{vel:62,arc:40,mag:36,atq:48}]],'#ffb04a','Arrancado a una fiera legendaria.');
defW('d4b','Relámpago Fugaz','dag',4,{atq:34,res:26,vel:52,mag:20,ray:50,vie:22},[['d5',{vel:62,arc:40,mag:36,atq:48}]],'#ffff8a','Apenas se ve en la mano.');
defW('d4c','Daga Estelar','dag',4,{atq:32,res:26,vel:44,mag:46,sag:46,arc:30},[['d5',{vel:62,arc:40,mag:36,atq:48}]],'#d8c8ff','Un pedazo de estrella afilado.');
defW('d5','Susurro del Vacío','dag',5,{atq:50,res:34,vel:64,mag:40,ray:30,sag:30,arc:44},[],'#a070ff','Corta hasta el silencio.');
// MAZAS
defW('m1','Maza de Roble','maz',1,{atq:12,res:22,vel:4,mag:2},[['m2a',{atq:20,roc:12}],['m2b',{atq:18,fue:12}],['m2c',{atq:16,sag:12}]],'#a0703a','Pesada, firme y honesta.',150);
defW('m2a','Martillo de Cantera','maz',2,{atq:22,res:30,vel:5,mag:3,roc:15},[['m3a',{atq:34,roc:30,res:36}]],'#b0a090','Parte piedras de un golpe.');
defW('m2b','Maza Candente','maz',2,{atq:20,res:28,vel:6,mag:5,fue:14,met:8},[['m3b',{atq:32,fue:30,met:24}]],'#ff7a3a','Siempre está tibia.');
defW('m2c','Mazo Sagrado','maz',2,{atq:18,res:28,vel:6,mag:8,sag:14,nmu:10},[['m3c',{atq:30,sag:30,nmu:30}]],'#ffe8a0','Bendecido por la capilla del pueblo.');
defW('m3a','Rompemontañas','maz',3,{atq:36,res:40,vel:6,mag:4,roc:32},[['m4a',{atq:54,roc:48,ray:24}]],'#d0c0a0','Las cuevas tiemblan al verlo.');
defW('m3b','Yunque Rugiente','maz',3,{atq:34,res:38,vel:7,mag:8,fue:32,met:26},[['m4b',{atq:54,met:48,fue:44}]],'#ff9a5a','Ruge al chocar con el metal.');
defW('m3c','Campana Bendita','maz',3,{atq:32,res:36,vel:8,mag:14,sag:32,nmu:32},[['m4c',{atq:50,sag:48,nmu:44,mag:24}]],'#fff4c0','Su tañido espanta a los muertos.');
defW('m4a','Martillo del Titán','maz',4,{atq:56,res:56,vel:8,mag:8,ray:26,roc:50},[['m5',{atq:78,res:70,met:36,roc:40}]],'#e0d8c0','Hecho para manos gigantes.');
defW('m4b','Corazón de la Forja','maz',4,{atq:56,res:52,vel:9,mag:12,fue:46,met:50},[['m5',{atq:78,res:70,met:36,roc:40}]],'#ff6a2a','Late como un horno vivo.');
defW('m4c','Martillo del Juicio','maz',4,{atq:52,res:50,vel:10,mag:26,sag:50,nmu:46},[['m5',{atq:78,res:70,met:36,roc:40}]],'#fffad0','Sentencia de una sola palabra.');
defW('m5','Martillo Primigenio','maz',5,{atq:82,res:74,vel:12,mag:20,fue:30,ray:30,roc:44,met:40},[],'#f8f0e0','Del primer metal del mundo.');
// LANZAS
defW('l1','Lanza de Pescador','lan',1,{atq:9,res:14,vel:8,mag:5,acu:4},[['l2a',{atq:14,acu:12,hie:8}],['l2b',{atq:14,vol:12,vie:8}],['l2c',{atq:14,fue:10,bes:8}]],'#c0b090','Larga y confiable.',140);
defW('l2a','Arpón Coral','lan',2,{atq:15,res:18,vel:10,mag:8,hie:10,acu:16},[['l3a',{atq:28,acu:32,hie:24}]],'#ff9ab0','Cuidado con las púas.');
defW('l2b','Pica Halconera','lan',2,{atq:15,res:16,vel:13,mag:8,vie:12,vol:16},[['l3b',{vel:20,vol:30,vie:28}]],'#d0f0ff','Alcanza lo que vuela.');
defW('l2c','Lanza Brasa','lan',2,{atq:17,res:18,vel:10,mag:8,fue:12,bes:10},[['l3c',{atq:30,fue:30,bes:24}]],'#ff8a5a','La punta arde.');
defW('l3a','Tridente Profundo','lan',3,{atq:30,res:28,vel:12,mag:14,hie:26,acu:34},[['l4a',{acu:48,hie:44,ray:24}]],'#5ab0ff','Tres puntas, tres mareas.');
defW('l3b','Lanza Celeste','lan',3,{atq:28,res:24,vel:22,mag:14,vie:30,vol:32},[['l4b',{vol:48,vie:48,sag:20}]],'#bfe6ff','Ligera como una nube.');
defW('l3c','Lanza de Dragón','lan',3,{atq:32,res:28,vel:12,mag:12,fue:32,bes:26},[['l4c',{atq:52,fue:48,bes:44}]],'#ff6a3a','Escama de dragón en el asta.');
defW('l4a','Lanza del Leviatán','lan',4,{atq:46,res:40,vel:14,mag:22,hie:46,ray:26,acu:50},[['l5',{atq:62,vie:42,ray:42,sag:28}]],'#3a90ff','Cantan las ballenas al verla.');
defW('l4b','Ala del Cielo Roto','lan',4,{atq:44,res:34,vel:26,mag:24,vie:50,sag:22,vol:50},[['l5',{atq:62,vie:42,ray:42,sag:28}]],'#e8f8ff','Pluma de un cielo antiguo.');
defW('l4c','Colmillo Draconiano','lan',4,{atq:54,res:40,vel:14,mag:18,fue:50,bes:46},[['l5',{atq:62,vie:42,ray:42,sag:28}]],'#ff4a2a','Arde por los dos extremos.');
defW('l5','Lanza del Firmamento','lan',5,{atq:66,res:48,vel:24,mag:36,vie:46,ray:46,sag:32},[],'#c8f0ff','Toca el cielo y lo parte.');
const FISTS = {id:'pun',n:'Puños',t:'pun',tier:0,s:{atq:3,res:0,vel:10,mag:0},ev:[],col:'#f2c29a',desc:'Sin arma. Ve a la herrería.'};
const TREE_ORDER = {esp:['e1','e2a','e2b','e2c','e3a','e3b','e3c','e3d','e3e','e4a','e4b','e4c','e4d','e5'],
  dag:['d1','d2a','d2b','d2c','d3a','d3b','d3c','d4a','d4b','d4c','d5'],
  maz:['m1','m2a','m2b','m2c','m3a','m3b','m3c','m4a','m4b','m4c','m5'],
  lan:['l1','l2a','l2b','l2c','l3a','l3b','l3c','l4a','l4b','l4c','l5']};

// ---------- Gemas (accesorios para las ranuras) ----------
const GEMS = {};
function defG(id,n,s,price,col,unlock){ GEMS[id]={id,n,s,price,col,unlock:unlock||0}; }
defG('filo','Piedra de Filo',{atq:2},60,'#e0e0e8',0);
defG('roble','Corteza de Roble',{res:3},50,'#b07a3a',0);
defG('arena','Arena Veloz',{vel:2},70,'#f0d890',0);
defG('arcano','Cristal Arcano',{mag:3},70,'#b48cff',0);
defG('ascua','Ascua',{fue:3},80,'#ff6a2a',0);
defG('escarcha','Escarcha',{hie:3},80,'#7fd8ff',0);
defG('chispa','Chispa',{ray:3},80,'#ffe14a',1);
defG('brisa','Brisa',{vie:3},80,'#8dff9a',0);
defG('lucero','Lucero',{sag:3},90,'#fff3b0',1);
defG('colmillo','Colmillo Cazador',{bes:4},70,'#e8c090',0);
defG('hueso','Hueso Bendito',{nmu:4},80,'#e8e8f8',1);
defG('escama','Escama Fluvial',{acu:4},80,'#4aa8ff',2);
defG('cincel','Cincel Pétreo',{roc:4},80,'#a89a88',1);
defG('hoz','Hoz Verde',{pla:4},70,'#6ad25a',0);
defG('pluma_c','Pluma Cazadora',{vol:4},70,'#bfe6ff',0);
defG('acido','Ácido de Herrumbre',{met:4},90,'#9adf3a',3);
defG('runa','Sello Rúnico',{arc:4},90,'#e07aff',3);
defG('filo2','Gran Piedra de Filo',{atq:4},220,'#ffffff',2);
defG('roble2','Corteza Antigua',{res:6},170,'#d09a5a',2);
defG('arena2','Arena del Halcón',{vel:4},230,'#fff0b0',2);
defG('arcano2','Gran Cristal Arcano',{mag:6},230,'#d8c0ff',2);
defG('ascua2','Corazón de Ascua',{fue:6},240,'#ff3a0a',3);
defG('escarcha2','Corazón de Escarcha',{hie:6},240,'#c0f0ff',3);
defG('chispa2','Corazón de Trueno',{ray:6},240,'#fff060',3);
defG('brisa2','Corazón de Céfiro',{vie:6},240,'#b8ffc0',3);
defG('lucero2','Gran Lucero',{sag:6},260,'#fffad8',3);
defG('zarza','Semilla de la Zarza',{pla:8,atq:3,vie:4},0,'#3ac25a',99);
defG('campana','Badajo Maldito',{nmu:8,sag:5,mag:3},0,'#d0c8ff',99);
defG('perla','Perla Abisal',{acu:8,hie:5,ray:4},0,'#7ad0ff',99);
defG('nucleo','Núcleo del Forjador',{met:8,fue:6,atq:4},0,'#ff9a3a',99);
defG('corona','Fragmento de Corona',{arc:10,sag:8,mag:6},0,'#f0a0ff',99);

// ---------- Objetos ----------
const ITEMS = {
  pan:{n:'Pan de Miel',desc:'Recupera 40 de vida.',price:25,col:'#e8b04a'},
  tonico:{n:'Tónico de Hierbas',desc:'Recupera toda la vida.',price:90,col:'#5ad25a'},
  polvo:{n:'Polvo de Reparación',desc:'Repara por completo el arma equipada (WHP).',price:40,col:'#d8d8e8'},
  pluma:{n:'Pluma de Regreso',desc:'Vuelve al pueblo desde la mazmorra, guardando el piso.',price:60,col:'#ffffff'},
  fruto:{n:'Fruto Vital',desc:'Aumenta la vida máxima en 20 al usarlo.',price:0,col:'#ff4a6a'}
};

// ---------- Enemigos ----------
// ai: chase (cuerpo a cuerpo), charge (embiste), shoot (dispara), fly (vuela errático), tank (lento y duro)
const ENEMIES = {
  lobo:{n:'Lobo Ceniza',fam:'bes',weak:'fue',resist:null,hp:24,atk:6,spd:48,ai:'chase',abs:4,r:6},
  hongo:{n:'Hongo Saltarín',fam:'pla',weak:'fue',resist:'vie',hp:18,atk:5,spd:32,ai:'chase',abs:3,r:5},
  murcielago:{n:'Murciélago Gris',fam:'vol',weak:'vie',resist:null,hp:12,atk:4,spd:60,ai:'fly',abs:3,r:5},
  jabali:{n:'Jabalí Espino',fam:'bes',weak:'hie',resist:'fue',hp:34,atk:8,spd:40,ai:'charge',abs:5,r:7},
  esqueleto:{n:'Esqueleto Vigía',fam:'nmu',weak:'sag',resist:'hie',hp:30,atk:7,spd:38,ai:'chase',abs:5,r:6},
  espectro:{n:'Espectro Lloroso',fam:'nmu',weak:'sag',resist:'vie',hp:22,atk:6,spd:40,ai:'shoot',abs:5,r:6},
  gargola:{n:'Gárgola Menor',fam:'roc',weak:'ray',resist:'fue',hp:44,atk:8,spd:34,ai:'charge',abs:6,r:7},
  rata:{n:'Rata de Cripta',fam:'bes',weak:'fue',resist:null,hp:16,atk:5,spd:58,ai:'chase',abs:3,r:5},
  cangrejo:{n:'Cangrejo Coral',fam:'acu',weak:'ray',resist:'hie',hp:40,atk:8,spd:32,ai:'tank',abs:6,r:7},
  sapo:{n:'Sapo de Lodo',fam:'acu',weak:'ray',resist:'fue',hp:30,atk:7,spd:30,ai:'shoot',abs:5,r:6},
  libelula:{n:'Libélula Espejo',fam:'vol',weak:'hie',resist:'vie',hp:20,atk:6,spd:68,ai:'fly',abs:5,r:5},
  anguila:{n:'Anguila Voltio',fam:'acu',weak:'hie',resist:'ray',hp:28,atk:8,spd:50,ai:'charge',abs:6,r:6},
  automata:{n:'Autómata Oxidado',fam:'met',weak:'ray',resist:'hie',hp:52,atk:9,spd:32,ai:'tank',abs:7,r:7},
  brasa:{n:'Brasa Viva',fam:'arc',weak:'hie',resist:'fue',hp:26,atk:8,spd:46,ai:'shoot',abs:6,r:6},
  golem:{n:'Gólem de Escoria',fam:'roc',weak:'hie',resist:'fue',hp:62,atk:11,spd:26,ai:'tank',abs:8,r:8},
  arana:{n:'Araña de Engranajes',fam:'met',weak:'ray',resist:null,hp:30,atk:8,spd:60,ai:'charge',abs:6,r:6},
  hechicero:{n:'Hechicero Hueco',fam:'arc',weak:'sag',resist:'ray',hp:36,atk:10,spd:36,ai:'shoot',abs:7,r:6},
  guiverno:{n:'Guiverno Pálido',fam:'vol',weak:'hie',resist:'fue',hp:40,atk:10,spd:64,ai:'fly',abs:7,r:7},
  caballero:{n:'Caballero de Sombra',fam:'nmu',weak:'sag',resist:'hie',hp:72,atk:12,spd:40,ai:'chase',abs:9,r:7}
};
const BOSSES = {
  zarza:{n:'Zarza Madre',fam:'pla',weak:'fue',resist:'vie',hp:1200,atk:10,spd:0,r:15,pat:['ring','summon','spread','ring'],summon:'hongo',gem:'zarza'},
  campanero:{n:'El Campanero sin Rostro',fam:'nmu',weak:'sag',resist:'hie',hp:2600,atk:13,spd:42,r:13,pat:['teleport','ring','spread','summon'],summon:'esqueleto',gem:'campana'},
  leviatan:{n:'Leviatán del Estanque',fam:'acu',weak:'ray',resist:'hie',hp:4800,atk:16,spd:52,r:15,pat:['charge','spread','ring','charge'],summon:'sapo',gem:'perla'},
  forjador:{n:'El Forjador Hueco',fam:'met',weak:'ray',resist:'fue',hp:6500,atk:20,spd:36,r:15,pat:['slam','spread','charge','ring','slam'],summon:'arana',gem:'nucleo'},
  sombra:{n:'La Sombra Coronada',fam:'arc',weak:'sag',resist:'ray',hp:10500,atk:24,spd:50,r:14,pat:['teleport','ring','spread','summon','slam','charge'],summon:'hechicero',gem:'corona'}
};
const BIOMES = [
  {n:'Bosque Hundido',from:1,to:5,en:['lobo','hongo','murcielago','jabali'],boss:'zarza',song:1,
    gems:['filo','roble','ascua','brisa','hoz','colmillo','pluma_c','arena'],
    pal:{f1:'#2b3f26',f2:'#33492c',f3:'#263822',top:'#121a10',face:'#3e3222',face2:'#4b3d2a',deco:'bosque'},light:.62},
  {n:'Cripta de las Campanas',from:6,to:10,en:['esqueleto','espectro','gargola','rata'],boss:'campanero',song:2,
    gems:['filo','roble','arcano','lucero','hueso','cincel','escarcha','chispa'],
    pal:{f1:'#3a3646',f2:'#433f52',f3:'#34303f',top:'#15131c',face:'#4c4860',face2:'#5a566e',deco:'cripta'},light:.7},
  {n:'Lago Sumergido',from:11,to:15,en:['cangrejo','sapo','libelula','anguila'],boss:'leviatan',song:3,
    gems:['chispa','escarcha','escama','pluma_c','arena','arcano','filo2','roble2'],
    pal:{f1:'#24424a',f2:'#2a4c55',f3:'#203a42',top:'#0c1a20',face:'#2e5a64',face2:'#386a74',deco:'lago'},light:.66},
  {n:'Forja Abandonada',from:16,to:20,en:['automata','brasa','golem','arana'],boss:'forjador',song:4,
    gems:['acido','chispa','escarcha2','cincel','runa','filo2','arena2','chispa2'],
    pal:{f1:'#3c2a22',f2:'#463128',f3:'#33241d',top:'#140c0a',face:'#5a3a2a',face2:'#6a4632',deco:'forja'},light:.72},
  {n:'Torre del Eclipse',from:21,to:25,en:['hechicero','guiverno','caballero','espectro','automata'],boss:'sombra',song:5,
    gems:['runa','lucero2','arcano2','filo2','hueso','chispa2','ascua2','brisa2'],
    pal:{f1:'#2a2440',f2:'#322b4c',f3:'#251f38',top:'#0c0a16',face:'#3e3460',face2:'#4a3e70',deco:'torre'},light:.76}
];
const LAST_FLOOR = 35;
const STORY_END = 25;
function biomeOf(f){ for(const b of BIOMES) if(f>=b.from&&f<=b.to) return b; return BIOMES[BIOMES.length-1]; }
const ELEM_COL = {fue:'#ff6a2a',hie:'#7fd8ff',ray:'#ffe14a',vie:'#8dff9a',sag:'#fff3b0'};
