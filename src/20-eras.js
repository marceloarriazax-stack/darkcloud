// ===================== ERAS DEL PUEBLO: DE ALDEA A ALTA TECNOLOGÍA =====================
// Con los 6 edificios hechos llega Vela, la inventora. Cada era cambia el aspecto del pueblo,
// la ropa de los vecinos, la música y da beneficios nuevos. Se guarda en G.ext.era (0 a 4).
const ERAS=[
  {n:'Aldea de Piedra',desc:'Calden como lo reconstruiste: piedra, madera y fogatas.'},
  {n:'Villa de Faroles',desc:'Calles empedradas, faroles de aceite, banderas en los techos y una estatua en la plaza.',
    cost:{madera:6,piedra:6,vidrio:3,tela:4},oro:800,floor:0,
    perks:['Vida máxima +30 para todos (cena en la posada)','El huerto da 3 panes por vuelta, hasta 12','El molino da 15 de oro por piso (antes 10)']},
  {n:'Ciudad de Vapor',desc:'Ladrillo, chimeneas que echan humo, cañerías de cobre y faroles de gas.',
    cost:{hierro:8,piedra:6,engranaje:6},oro:1500,floor:10,
    perks:['Forja de vapor: al volver del pozo todas tus armas quedan reparadas','El molino se vuelve fábrica: 25 de oro por piso','Los cofres del pozo sueltan piezas extra más seguido']},
  {n:'Ciudad Eléctrica',desc:'Calles de asfalto, postes de luz, ventanas encendidas y antenas en los techos.',
    cost:{bobina:6,vidrio:6,engranaje:4,luz:2},oro:2500,floor:20,
    perks:['Vida máxima +30 para todos (calefacción en la posada)','La capilla te levanta dos veces por bajada','El huerto da además 1 Tónico por vuelta, hasta 3','La central eléctrica da 35 de oro por piso']},
  {n:'Calden Estelar',desc:'Alta tecnología: pisos de luz, neón, hologramas y drones sobre la plaza.',
    cost:{plasma:4,bobina:6,luz:4,hierro:6},oro:4000,floor:26,
    perks:['Armas mejoradas: +10% de daño y +10% de ABS','La estación te deja 1 Pluma de Regreso por vuelta, hasta 3','La planta de energía da 50 de oro por piso']}
];
const ERA_RENT=[10,15,25,35,50];
function eraNow(){return (G.ext&&G.ext.era)|0;}
function erasOpen(){return G.ext&&G.ext.built.length>=BUILDINGS.length;}
Object.assign(MATS,{engranaje:{n:'Engranaje de Bronce',col:'#d8a040'},bobina:{n:'Bobina de Cobre',col:'#e07a4a'},plasma:{n:'Núcleo de Plasma',col:'#5ff0ff'}});
function eraNeeds(k){const e=eraNow(),out=[];for(let i=e+1;i<ERAS.length;i++)if(ERAS[i].cost[k])out.push('era '+ERAS[i].n+' (pide '+ERAS[i].cost[k]+')');return out;}
const _defExtE=defaultExt;defaultExt=function(){const d=_defExtE();d.era=0;return d;};
// ---------- íconos de piezas nuevas ----------
const _matIconE=matIcon;
matIcon=function(id){if(id==='engranaje'){const P=new Painter(12,12),c=MATS[id].col;P.e(6,6,5,5,c);P.r(5,0,2,12,c).r(0,5,12,2,c);P.e(6,6,2,2,shade(c,-.45)).p(4,4,shade(c,.35));P.outline(OUT);return P.cv;}
  if(id==='bobina'){const P=new Painter(12,12),c=MATS[id].col;P.r(2,1,8,2,'#6a6a7a').r(2,9,8,2,'#6a6a7a');for(let y=3;y<9;y++)P.r(3,y,6,1,y%2?c:shade(c,-.25));P.p(4,4,shade(c,.4));P.outline(OUT);return P.cv;}
  if(id==='plasma'){const P=new Painter(12,12),c=MATS[id].col;P.e(6,6,5,5,'#2a3a5a');P.e(6,6,3,3,c).p(5,5,'#ffffff').p(1,6,c).p(10,6,c).p(6,1,c).p(6,10,c);P.outline(OUT);return P.cv;}
  return _matIconE(id);};
// ---------- color por era ----------
function hexRgb(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function rgbHex(r,g,b){const f=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b);}
const ERA_TF=[null,
  (r,g,b)=>[r*1.06+8,g*1.01+3,b*.9],
  (r,g,b)=>{const l=.3*r+.59*g+.11*b;return [(r*.45+(l*1.1+22)*.55)*.9,(g*.45+(l*.84+6)*.55)*.88,(b*.45+l*.62*.55)*.86];},
  (r,g,b)=>{const l=.3*r+.59*g+.11*b;return [(r*.6+l*.4)*.86+14,(g*.6+l*.4)*.95+20,(b*.6+l*.4)*1.08+34];},
  (r,g,b)=>{const l=.3*r+.59*g+.11*b,p=Math.min(235,l*1.15+55);return [r*.25+p*.75-8,g*.25+p*.75+2,b*.25+p*.75+14];}];
const ERA_GLASS=[null,['#ffe8a0','#ffd070'],['#ffb04a','#ff9a3a'],['#ffe27a','#fff2b0'],['#5ff0ff','#a0fbff']];
function eraTf(e,h){if(!e||!h||h[0]!=='#')return h;const [r,g,b]=hexRgb(h);return rgbHex(...ERA_TF[e](r,g,b));}
function recolorCanvas(src,e,f,glass){const W=src.width,H=src.height,cv=mkCanvas(W,H),c=cv.getContext('2d');c.drawImage(src,0,0);if(!e)return cv;let im;try{im=c.getImageData(0,0,W,H);}catch(x){return cv;}const d=im.data;if(!d||d.length<W*H*4)return cv;
  const gl=glass?hexRgb(ERA_GLASS[e][f%2]):null,o=hexRgb(OUT);
  for(let i=0;i<W*H*4;i+=4){if(d[i+3]<10)continue;const r=d[i],g=d[i+1],b=d[i+2];if(r===o[0]&&g===o[1]&&b===o[2])continue;
    if(gl&&b>r+25&&b>=g&&(r+g+b)/3<150){d[i]=gl[0];d[i+1]=gl[1];d[i+2]=gl[2];continue;}
    const n=ERA_TF[e](r,g,b);d[i]=Math.max(0,Math.min(255,n[0]));d[i+1]=Math.max(0,Math.min(255,n[1]));d[i+2]=Math.max(0,Math.min(255,n[2]));}
  c.putImageData(im,0,0);return cv;}
function opaqueBox(cv){const W=cv.width,H=cv.height;let d;try{d=cv.getContext('2d').getImageData(0,0,W,H).data;}catch(x){d=null;}
  const box={top:0,bottom:H-1,minX:0,maxX:W-1,peak:W>>1,col:x=>0};if(!d||d.length<W*H*4)return box;const A=(x,y)=>d[(y*W+x)*4+3]>10;
  let top=-1;for(let y=0;y<H&&top<0;y++)for(let x=0;x<W;x++)if(A(x,y)){top=y;break;}if(top<0)return box;
  let bottom=top;for(let y=H-1;y>=top;y--){let any=false;for(let x=0;x<W;x++)if(A(x,y)){any=true;break;}if(any){bottom=y;break;}}
  let minX=W,maxX=0;for(let y=top;y<=bottom;y++)for(let x=0;x<W;x++)if(A(x,y)){minX=Math.min(minX,x);maxX=Math.max(maxX,x);}
  let a=-1,b=-1;for(let x=0;x<W;x++)if(A(x,top)){if(a<0)a=x;b=x;}
  return {top,bottom,minX,maxX,peak:(a+b)>>1,col:x=>{for(let y=0;y<H;y++)if(A(x,y))return y;return bottom;}};}
// agrega a un edificio lo propio de cada era (banderas, chimenea, antena, neón)
function eraize(src,e,f){const pad=16,W=src.width,H=src.height+pad;const base=recolorCanvas(src,e,f,true);const P=new Painter(W,H);P.c.drawImage(base,0,pad);if(!e)return P.cv;
  const bx=opaqueBox(P.cv);const O=new Painter(W,H);const top=bx.top,pk=bx.peak,bt=bx.bottom,w=bx.maxX-bx.minX;
  if(e===1){O.r(pk,top-8,1,9,'#6a4a2a');if(f)O.tri(pk+1,top-8,pk+7,top-6,pk+1,top-4,'#d8432f');else O.tri(pk+1,top-8,pk+6,top-5,pk+1,top-3,'#d8432f');O.p(pk+2,top-6,'#f0c040');
    const lx=bx.minX+3,ly=bt-16;O.r(lx,ly,3,1,'#3a2a1a').r(lx,ly+1,3,3,f?'#ffd060':'#ffb040').r(lx,ly+4,3,1,'#3a2a1a');}
  else if(e===2){const cx=Math.round(bx.minX+w*.72),ry=bx.col(cx);O.r(cx-2,ry-9,5,11,'#8a3a2a').r(cx-3,ry-10,7,2,'#3a2a2a');for(let y=ry-7;y<ry+2;y+=3)O.r(cx-2,y,5,1,'#6a2a20');
    const sy=ry-14;O.e(cx+(f?1:0),sy-(f?2:0),3,2,'#a8a8b4').e(cx+(f?4:2),sy-5-(f?2:0),2,2,'#c8c8d2');
    const py=bt-4,pl=Math.max(8,Math.round(w*.4));O.r(bx.minX+2,py,pl,2,'#c87a3a');for(let x=bx.minX+4;x<bx.minX+2+pl;x+=5)O.p(x,py,'#f0b070');}
  else if(e===3){O.r(pk,top-11,1,12,'#6a6a7a').r(pk-3,top-7,7,1,'#6a6a7a').r(pk-2,top-10,5,1,'#6a6a7a');O.r(pk-1,top-13,3,2,f?'#ff3a3a':'#5aff6a');}
  else if(e===4){const hy=top-9-(f?1:0);O.tri(pk,hy-4,pk+3,hy,pk-3,hy,'#5ff0ff').tri(pk-3,hy,pk+3,hy,pk,hy+4,'#3ab8e0').p(pk,hy,'#ffffff');
    O.r(bx.minX+2,bt-2,w-3,1,f?'#ff4ad8':'#d04aff');O.r(bx.minX+2,bt-14,1,12,'#5ff0ff');O.r(bx.maxX-2,bt-14,1,12,'#5ff0ff');}
  O.outline(OUT);P.c.drawImage(O.cv,0,0);return P.cv;}
// ---------- baldosas del pueblo por era ----------
function eraTiles(e){const B=SPR._eraBase.town;const T={};T.grass=B.grass.map(g=>e===2?recolorCanvas(g,2,0):e===4?recolorCanvas(g,1,0):g);T.stone=recolorCanvas(B.stone,e,0);
  {const P=new Painter(16,16);
    if(e===1){P.r(0,0,16,16,'#6e6254');for(let y=0;y<16;y+=4)for(let x=(y/4)%2*3;x<16;x+=6)P.r(x,y,5,3,'#9a8a78').p(x+1,y,'#b8a894');}
    else if(e===2){P.r(0,0,16,16,'#5a2e24');for(let y=0;y<16;y+=4)for(let x=(y/4)%2*4-4;x<16;x+=8)P.r(x+1,y,7,3,'#a04a34').r(x+1,y,7,1,'#b85a42');}
    else if(e===3){P.r(0,0,16,16,'#3a3a44');for(let k=0;k<10;k++)P.p((k*7+3)%16,(k*11+5)%16,k%2?'#4a4a56':'#2e2e38');}
    else{P.r(0,0,16,16,'#1a2a40').r(0,0,16,1,'#2a4a70').r(0,0,1,16,'#2a4a70').r(7,7,2,2,'#5ff0ff').p(8,7,'#ffffff');}
    T.path=P.cv;}
  if(e===4){const P=new Painter(16,16);P.r(0,0,16,16,'#1a5ab0');P.r(2,4,5,1,'#5ff0ff').r(9,11,5,1,'#5ff0ff');T.water=P.cv;const S=new Painter(16,16);S.c.drawImage(T.stone,0,0);S.r(0,15,16,1,'#5ff0ff').r(15,0,1,16,'#3ab8e0');T.stone=S.cv;}
  else if(e===2){T.water=recolorCanvas(B.water,2,0);}else T.water=B.water;
  return T;}
// farolas, postes y luces de cada era (2 cuadros)
function eraLamp(e,f){const P=new Painter(12,30);
  if(e===1){P.r(5,10,2,20,'#6a4a2a').r(3,28,6,2,'#5a3a22').r(3,4,6,1,'#3a2a1a').r(3,5,6,5,f?'#ffd060':'#ffb040').r(3,10,6,1,'#3a2a1a').r(5,2,2,2,'#3a2a1a');}
  else if(e===2){P.r(5,8,2,20,'#3a3a44').r(3,27,6,3,'#2a2a34').r(7,6,3,1,'#3a3a44').r(3,3,5,1,'#2a2a34').r(3,4,5,4,f?'#ffb04a':'#ff9a3a').r(3,8,5,1,'#2a2a34');}
  else if(e===3){P.r(5,2,2,28,'#5a4a3a').r(1,3,10,1,'#5a4a3a').p(1,2,'#d8d8e0').p(10,2,'#d8d8e0').r(7,8,4,1,'#6a6a7a').r(9,9,3,2,'#fff2a0');}
  else{P.r(4,8,4,22,'#e8f0f8').r(5,10,1,18,f?'#5ff0ff':'#a0fbff').r(3,6,6,2,'#c0c8d8').r(4,4,4,2,f?'#a0fbff':'#5ff0ff').r(3,28,6,2,'#8a94a8');}
  P.outline(OUT);return P.cv;}
function eraDrone(f){const P=new Painter(14,8);P.r(3,3,8,3,'#e8f0f8').r(5,6,4,1,'#5ff0ff').r(0,1,4,1,f?'#8a94a8':'#c0c8d8').r(10,1,4,1,f?'#c0c8d8':'#8a94a8').r(2,2,1,2,'#8a94a8').r(11,2,1,2,'#8a94a8').p(7,4,'#ff4ad8');P.outline(OUT);return P.cv;}
// monumento de la plaza, uno por era
function eraMonument(e,f){const P=new Painter(24,40);
  if(e===0){P.r(3,35,18,5,'#8a8494').r(8,10,8,25,'#9a94a4').r(8,10,2,25,'#aaa4b4').tri(8,10,12,3,16,10,'#aaa4b4').r(10,18,4,4,'#6e6878');}
  else if(e===1){P.r(3,33,18,7,'#9a8a78').r(3,33,18,1,'#b8a894').r(8,18,8,15,'#c08a3a').e(12,15,3,3,'#c08a3a').r(15,6,1,12,'#e0c070').r(13,16,3,1,'#c08a3a').r(9,22,6,1,'#a0702a');}
  else if(e===2){P.r(5,12,14,28,'#8a3a2a');for(let y=16;y<40;y+=4)P.r(5,y,14,1,'#6a2a20');P.tri(3,12,12,2,21,12,'#3a2a2a').e(12,19,5,5,'#f0e8d0').r(12,15,1,4,'#2a1a10').r(12,19,3,1,'#2a1a10');
    P.e(5,30,3,3,'#c87a3a').e(19,27,3,3,'#c87a3a').e(12,0+(f?1:2),2,2,'#c8c8d2');}
  else if(e===3){P.r(6,10,2,30,'#6a7a8a').r(16,10,2,30,'#6a7a8a');for(let y=12;y<40;y+=6){P.l(6,y,17,y+5,'#6a7a8a');P.l(17,y,6,y+5,'#6a7a8a');}P.r(4,8,16,3,'#4a5a6a').e(12,5,4,4,f?'#fff2a0':'#ffe27a').p(11,4,'#ffffff');}
  else{P.r(4,34,16,6,'#2a3a5a').r(4,34,16,1,'#5ff0ff').r(9,10,6,24,f?'rgba(95,240,255,.55)':'rgba(160,251,255,.45)');const y=8-(f?1:0);P.tri(12,y-7,15,y,9,y,'#a0fbff').tri(9,y,15,y,12,y+7,'#5ff0ff').p(12,y,'#ffffff');P.r(11,y+8,2,10,'#e8f0f8');}
  P.outline(OUT);return P.cv;}
NPC_LOOK.inventora={skin:'#e0b090',hair:'#d85a2a',coat:'#4a6a8a',coat2:'#3a5a7a',pants:'#3a3a4a',boots:'#2a1a10',belt:'#f0c040',scarf:'#f0c040'};
const _bsE=buildSprites;buildSprites=function(){_bsE();SPR.npc.inventora=[drawHuman(NPC_LOOK.inventora,'d',0),drawHuman(NPC_LOOK.inventora,'d',1)];SPR._eraBase=null;SPR._eraCache={};};
const CLOTH=['coat','coat2','pants','boots','belt','hood','scarf','apron'];
function eraSprites(e){if(!SPR._eraBase)SPR._eraBase={town:SPR.town,houses:SPR.houses,build:SPR.build,well:SPR.well,fence:SPR.fence,npc:SPR.npc};if(!e)return SPR._eraBase;
  if(SPR._eraCache[e])return SPR._eraCache[e];const B=SPR._eraBase,C={town:eraTiles(e),houses:{},build:{},npc:Object.assign({},B.npc)};
  for(const k in B.houses)C.houses[k]=eraize(B.houses[k],e,0);for(const k in B.build)C.build[k]=[eraize(B.build[k][0],e,0),eraize(B.build[k][1],e,1)];
  C.well=[eraize(B.well[0],e,0),eraize(B.well[1],e,1)];C.fence=recolorCanvas(B.fence,e===4?4:e===2?2:e,0);
  for(const k in NPC_LOOK){const lk=Object.assign({},NPC_LOOK[k]);for(const c of CLOTH)if(lk[c])lk[c]=eraTf(e,lk[c]);if(e===4)lk.belt='#5ff0ff';C.npc[k]=[drawHuman(lk,'d',0),drawHuman(lk,'d',1)];}
  C.lamp=[eraLamp(e,0),eraLamp(e,1)];SPR._eraCache[e]=C;return C;}
function applyEraSprites(e){const S=eraSprites(e);SPR.town=S.town;SPR.houses=S.houses;SPR.build=S.build;SPR.well=S.well;SPR.fence=S.fence;SPR.npc=S.npc;}
// ---------- lo que dicen los vecinos en cada era ----------
const ERA_LINES=[null,
  {posada:'«Cena caliente con velas. Hasta los viajeros de la capital vienen a dormir acá.»',huerto:'«Con los faroles riego hasta de noche. ¡Tres panes para ti!»',molino:'«Los mercaderes llegan por la calle empedrada. Más harina, más oro.»',taller:'«Con la luz de los faroles las gemas brillan como nunca.»',torre:'«Con banderas en los techos, desde arriba el pueblo parece una fiesta.»',capilla:'«La luz de los faroles y la de la capilla se llevan bien.»'},
  {posada:'«¡Agua caliente por cañería! Un lujo que ni el rey tiene.»',huerto:'«Una bomba de vapor riega todo el huerto sola.»',molino:'«Ya no es molino: es fábrica. Las ruedas giran con vapor y el oro llega solo.»',taller:'«Con el torno de vapor tallo gemas en la mitad del tiempo.»',torre:'«Subo a la torre en un ascensor de vapor. Mis rodillas lo agradecen.»',capilla:'«Hasta las campanas suenan con vapor ahora.»'},
  {posada:'«Calefacción eléctrica en cada pieza. Nadie pasa frío aquí.»',huerto:'«Invernadero con lámparas: de las hierbas ya sale Tónico.»',molino:'«La central eléctrica le vende luz a medio reino.»',taller:'«Bajo luz eléctrica las gemas muestran cosas que antes no veía.»',torre:'«Tengo radio. Si algo se mueve en el pozo, lo oigo.»',capilla:'«La capilla tiene dos lámparas sagradas: te puede levantar dos veces.»'},
  {posada:'«Las camas se ajustan solas a tu espalda. Bienvenido al futuro.»',huerto:'«Drones polinizadores. Las abejas les tienen celos.»',molino:'«La planta de energía estelar nunca duerme. Yo tampoco.»',taller:'«Corto gemas con láser. Tu arma nunca fue tan filosa.»',torre:'«Mis drones vigilan el pozo desde arriba.»',capilla:'«La luz ahora viaja por fibra. Sigue siendo la misma luz.»'}];
const VELA_LINES=['«¡Qué pueblo más lindo reconstruiste! Pero yo veo más allá: faroles, vapor, electricidad... estrellas.»','«Faroles en cada esquina. Lo próximo es el vapor: necesito engranajes del pozo, desde el piso 8 hacia abajo.»','«¡Escucha las chimeneas! Para la electricidad traeré bobinas de cobre: salen desde el piso 16.»','«Luz en cada ventana. Falta lo último: núcleos de plasma del abismo, pasado el piso 26.»','«Calden Estelar. Ningún pueblo llegó tan lejos. Gracias por creer en mis locuras.»'];
const LAMPS=[[13,5],[18,5],[13,13],[18,13],[13,19],[18,19],[2,9],[2,14],[29,9],[29,14]];
const _genTownE=genTown;
genTown=function(){const e=erasOpen()?eraNow():0;applyEraSprites(e);const m=_genTownE();
  if(e>0){const S=eraSprites(e);for(const [tx,ty] of LAMPS)m.props.push({type:'lamp',x:tx*TS+8,y:ty*TS+14,draw:(c,o)=>{const im=S.lamp[((G.time*2+o.x)|0)%2];c.drawImage(im,Math.round(o.x-6),Math.round(o.y-30));}});
    for(const o of m.props)if(o.type==='npc'&&o.role&&o.role.startsWith('b_')){const l=ERA_LINES[e][o.role.slice(2)];if(l)o.lines=[l].concat(o.lines||[]);}
    if(e===4)for(let i=0;i<2;i++)m.props.push({type:'drone',x:16*TS,y:10*TS,draw:(c,o)=>{const t=G.time*.5+i*Math.PI,x=16*TS+Math.cos(t)*(110-i*30),y=10*TS+Math.sin(t*1.3)*60-24;const im=SPR.drone[((G.time*8)|0)%2];
      c.fillStyle='rgba(0,0,0,.25)';c.fillRect(Math.round(x-5),Math.round(y+26),10,2);c.drawImage(im,Math.round(x-7),Math.round(y+Math.sin(G.time*3+i)*2));}});}
  if(erasOpen()){const mon=[eraMonument(e,0),eraMonument(e,1)];m.props.push({type:'monument',x:16*TS,y:10*TS+8,draw:(c,o)=>{const im=mon[((G.time*2)|0)%2];c.drawImage(im,Math.round(o.x-12),Math.round(o.y-40));}});
    m.props.push({type:'npc',k:'inventora',x:18*TS+10,y:10*TS+12,name:'Vela, la inventora',role:'eras',home:{x:18*TS+10,y:10*TS+12}});
    if(!G.ext.velaSeen){G.ext.velaSeen=true;setTimeout(()=>UI.toast('Vela, la inventora, llegó a la plaza. Habla con ella.'),900);}}
  return m;};
const _bsE2=buildSprites;buildSprites=function(){_bsE2();SPR.drone=[eraDrone(0),eraDrone(1)];};
// ---------- menú de eras ----------
function eraReady(i){const E=ERAS[i];return E&&canBuild(E)&&G.maxFloor>=E.floor;}
const _npcE=UI.npc;
UI.npc=function(o){if(o.role!=='eras')return _npcE.call(this,o);this.eraMenu(o);};
UI.eraMenu=function(o){const e=eraNow(),nx=ERAS[e+1];const A=this.acts={x:()=>this.close(),go:()=>{if(!eraReady(e+1))return;advanceEra();}};
  let h='<h2>'+esc(o?o.name:'Vela, la inventora')+'</h2><div class="txt">'+VELA_LINES[e]+'</div><h3>Eras de Calden</h3><div class="glist">';
  ERAS.forEach((E,i)=>{const st=i<e?'Hecha':i===e?'Ahora':i===e+1?'Siguiente':'Más adelante';h+='<div class="gem'+(i>e+1?' down':'')+'"><img src="'+iconURL('era'+i,eraMonument(i,0),2)+'"><span><b>'+(i+1)+'. '+esc(E.n)+'</b> · '+st+'<small>'+esc(E.desc)+'</small></span></div>';});
  h+='</div>';
  if(nx){h+='<h3>Para pasar a '+esc(nx.n)+'</h3><div class="chips">'+costHTML(nx)+(nx.floor?'<span class="chip '+(G.maxFloor>=nx.floor?'ok':'no')+'">Haber llegado al piso '+nx.floor+' (tu récord: '+G.maxFloor+')</span>':'')+'</div>'
    +'<h3>Lo que gana el pueblo</h3><div class="txt">'+nx.perks.map(p=>'• '+esc(p)).join('<br>')+'</div>'
    +'<div class="mini">Las piezas nuevas salen del pozo después de reconstruir el pueblo: engranajes desde el piso 8, bobinas desde el 16 y núcleos de plasma en el abismo (piso 26 en adelante).</div>'
    +'<div class="row"><button class="b'+(eraReady(e+1)?' pri':'')+'" data-a="go" '+(eraReady(e+1)?'':'disabled')+'>Avanzar a '+esc(nx.n)+'</button><button class="b" data-a="x">Volver</button></div>';}
  else h+='<div class="row"><button class="b" data-a="x">Volver</button></div>';
  this.show(h);this.acts=A;};
function advanceEra(){const e=eraNow()+1,E=ERAS[e];G.gold-=E.oro;for(const k in E.cost)G.ext.mats[k]-=E.cost[k];G.ext.era=e;
  if(e===1||e===3){G.hpMax+=30;G.hp=G.hpMax;if(typeof healAll==='function')healAll();}
  Snd.sfx('evolve');G.shake=.4;const p={x:G.player.x,y:G.player.y};G.map=genTown();G.player.x=p.x;G.player.y=p.y;burst(p.x,p.y-10,e===4?'#5ff0ff':'#ffe14a',40,90);
  Snd.playSong(0);UI.hudArea();saveGame();
  UI.alert('¡Calden ahora es '+E.n+'!',esc(E.desc)+'<br><br>'+E.perks.map(x=>'• '+esc(x)).join('<br>'));}
// ---------- beneficios ----------
const _enterTownE=enterTown;
enterTown=function(msg){const from=G.mode,pan=G.bag.items.pan||0;_enterTownE(msg);if(from!=='dungeon'&&from!=='dead')return;const e=erasOpen()?eraNow():0;G.ext.revUsed2=false;if(!e)return;const got=[];
  if(hasB('huerto')){const want=Math.max(pan,Math.min(12,pan+3));if((G.bag.items.pan||0)<want)G.bag.items.pan=want;}
  if(hasB('molino')){const r=(ERA_RENT[e]-10)*G.maxFloor;if(r>0){G.gold+=r;got.push((e>=3?'la central':e>=2?'la fábrica':'el molino')+' dio '+r+' de oro extra');}}
  if(e>=2){let n=0;for(const w of G.weapons)if(w.whp<maxWhp(w)){w.whp=maxWhp(w);n++;}if(n)got.push('la forja de vapor reparó '+n+' arma'+(n>1?'s':''));}
  if(e>=3&&hasB('huerto')){const t=G.bag.items.tonico||0;if(t<3){G.bag.items.tonico=t+1;got.push('el invernadero dio 1 Tónico');}}
  if(e>=4){const pl=G.bag.items.pluma||0;if(pl<3){G.bag.items.pluma=pl+1;got.push('la estación dejó 1 Pluma de Regreso');}}
  if(got.length)setTimeout(()=>UI.toast(got.join(' · ')),1500);saveGame();};
const _interactE=interact;
interact=function(o){const wasChest=o.type==='chest'&&!o.open;_interactE(o);if(wasChest&&o.open&&erasOpen()&&eraNow()>=2&&Math.random()<.5){const k=rollMat();addMat(k);setTimeout(()=>UI.toast('Prensa de vapor: +1 '+MATS[k].n),900);}};
const _rollMatE=rollMat;
rollMat=function(){if(erasOpen()&&G.mode==='dungeon'){const f=G.floor,pool=[];if(f>=8)pool.push('engranaje');if(f>=16)pool.push('bobina');if(f>=26)pool.push('plasma','plasma');if(pool.length&&Math.random()<.35)return pick(pool);}return _rollMatE();};
const _killE=killEnemy;
killEnemy=function(e){_killE(e);if(e.boss&&erasOpen()&&G.floor>=8){const k=G.floor>=26?'plasma':G.floor>=16?'bobina':'engranaje';dropAt('mat',e.x+8,e.y,{id:k});dropAt('mat',e.x-8,e.y,{id:k});}};
const _dieE=playerDie;
playerDie=function(){if(erasOpen()&&eraNow()>=3&&hasB('capilla')&&G.mode==='dungeon'&&G.ext.revUsed&&!G.ext.revUsed2&&!(typeof aliveOthers==='function'&&aliveOthers().length)){
  G.ext.revUsed2=true;G.hp=Math.round(G.hpMax*.5);G.player.inv=2;Snd.sfx('evolve');burst(G.player.x,G.player.y-8,'#fff3a0',30,80);UI.toast('La segunda lámpara de la capilla te levantó');return;}_dieE();};
const _calcE=calcDamage;
calcDamage=function(w,foe,kind){const r=_calcE(w,foe,kind);if(r&&typeof r.dmg==='number'&&erasOpen()&&eraNow()>=4)r.dmg=Math.round(r.dmg*1.1);return r;};
const _absE=addAbs;
addAbs=function(v){return _absE(erasOpen()&&eraNow()>=4?v*1.1:v);};
// ---------- música y nombre del pueblo ----------
const ERA_SONG0=Snd.SONGS.length;
Snd.SONGS.push(
  {bpm:100,lead:[74,0,78,81,79,0,78,76,74,0,71,74,76,0,0,0, 74,0,78,81,83,0,81,79,78,0,76,78,74,0,0,0],bass:[50,50,57,57,52,52,59,59,55,55,62,62,57,57,57,57],wave:'triangle'},
  {bpm:112,lead:[60,0,63,0,67,0,65,63,62,0,58,60,0,0,0,0, 60,0,63,0,68,0,67,65,63,0,62,63,60,0,0,0],bass:[36,36,43,43,41,41,48,48,39,39,46,46,43,43,43,43],wave:'square',drums:1},
  {bpm:120,lead:[69,72,76,0,74,72,69,0,71,74,77,0,76,74,71,0, 69,72,76,0,79,77,76,74,72,0,71,0,69,0,0,0],bass:[45,45,57,45,41,41,53,41,43,43,55,43,40,40,52,40],wave:'sawtooth'},
  {bpm:108,lead:[76,0,79,0,83,0,81,79,76,0,74,76,0,0,71,0, 76,0,79,0,84,0,83,81,79,0,78,79,76,0,0,0],bass:[40,52,40,52,36,48,36,48,43,55,43,55,38,50,38,50],wave:'sine',drums:1});
const _playE=Snd.playSong.bind(Snd);
Snd.playSong=function(i){if(i===0&&G.mode==='town'&&erasOpen()&&eraNow()>0)i=ERA_SONG0+eraNow()-1;return _playE(i);};
const _hudE=UI.hudArea.bind(UI);
UI.hudArea=function(){_hudE();if(G.mode==='town'&&erasOpen()&&eraNow()>0)$('area').textContent='Calden · '+ERAS[eraNow()].n;};
