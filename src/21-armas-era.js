// ===================== ARMAS DE LAS ERAS =====================
// Brom vende una línea nueva de armas por cada era del pueblo (4 eras x 4 tipos). Cada base tiene
// dos ramas de evolución y cada rama un arma final. Ids: q<era><tipo>, +a / +b (ramas), +a2 / +b2 (finales).
const EW_TYPES=['esp','dag','maz','lan'];
const EW_PROF={esp:{a:1,r:.9,v:.7,m:.45},dag:{a:.8,r:.65,v:1.5,m:.4},maz:{a:1.25,r:1.2,v:.18,m:.15},lan:{a:1.02,r:.8,v:.6,m:.5}};
const EW_ATQ={1:[14,26,42],2:[18,32,48],3:[28,44,66],4:[34,52,74]};
const EW_EL={1:[8,20,34],2:[8,22,36],3:[16,28,44],4:[12,30,48]};
const EW_TIER={1:[2,3,4],2:[2,3,4],3:[3,4,5],4:[3,4,5]};
const EW_PRICE={1:600,2:1200,3:2200,4:3500};
const EW_KEYS={1:{base:['sag'],a:['fue','bes'],b:['sag','nmu']},2:{base:['fue','vie'],a:['fue','met'],b:['vie','roc']},
  3:{base:['ray'],a:['ray','acu'],b:['ray','vol']},4:{base:['sag','hie','ray'],a:['hie','arc'],b:['sag','fue']}};
const EW_COL={1:['#f0d080','#ff8a3a','#fff0b0'],2:['#c88a4a','#ff6a2a','#c8d8e0'],3:['#7ad0ff','#5af0d0','#ffe14a'],4:['#e8f0ff','#8af0ff','#ffd0f0']};
const EW_NAMES={
  1:{esp:['Espada del Farolero','Sable de Llama Viva','Hoja de Vigilia','Espada del Alba Encendida','Centinela de la Noche Larga'],
     dag:['Daga de Candil','Estilete de Mecha','Puñal del Sereno','Colmillo de Hoguera','Daga del Último Farol'],
     maz:['Maza de Campanario','Martillo de Forja Roja','Maza de Procesión','Campana del Incendio','Mazo de la Plegaria Mayor'],
     lan:['Lanza de Guardia Urbana','Alabarda de Brasas','Pica del Pregonero','Alabarda del Sol de Plaza','Lanza de la Ronda Eterna']},
  2:{esp:['Sable de Pistón','Hoja Caldera','Sable Neumático','Espada Locomotora','Sable Huracán de Vapor'],
     dag:['Daga de Engranaje','Cuchilla de Horno','Aguja Neumática','Daga Fundición','Estilete Torbellino'],
     maz:['Martillo Pilón','Martinete Ardiente','Mazo de Presión','Martillo de la Gran Fundición','Pilón Tempestad'],
     lan:['Lanza Perforadora','Taladro Candente','Lanza de Aire Comprimido','Perforadora del Volcán','Lanza Ciclón']},
  3:{esp:['Espada Dínamo','Hoja Tesla','Sable Relámpago','Espada Tormenta Tesla','Filo del Cielo Eléctrico'],
     dag:['Daga Chispeante','Bisturí de Arco','Daga Estática','Colmillo Voltaico','Daga del Rayo Partido'],
     maz:['Maza Transformador','Martillo Bobina','Maza de Alto Voltaje','Martillo de la Central','Maza Tormenta Magnética'],
     lan:['Lanza Pararrayos','Tridente de Corriente','Lanza Antena','Tridente del Mar Eléctrico','Lanza del Trueno Alto']},
  4:{esp:['Espada de Plasma','Hoja Criogénica','Sable Fotón','Espada del Cero Absoluto','Filo Supernova'],
     dag:['Daga Láser','Daga de Escarcha Cuántica','Estilete de Luz Sólida','Colmillo de Nebulosa','Daga Púlsar'],
     maz:['Martillo Gravitón','Martillo Cometa Helado','Maza Estrella Enana','Martillo Glaciar Orbital','Maza del Núcleo Solar'],
     lan:['Lanza Iónica','Lanza Crio','Lanza Haz de Luz','Lanza del Hielo Estelar','Lanza del Sol Naciente']}};
const EW_DESC={
  1:['Forjada bajo los faroles de la villa. Brilla un poco en la oscuridad.','La mecha del farol nunca se apaga: quema a las bestias.','Hecha para las rondas de noche. Los no muertos la temen.','Arde como el primer sol sobre la plaza.','Nadie que la lleve se pierde en la oscuridad.'],
  2:['Un pistón empuja cada golpe. Hace ruido, pero pega fuerte.','Lleva una pequeña caldera dentro. Funde armaduras de metal.','Suelta aire a presión y parte la roca.','Golpea como un tren a toda marcha.','Un remolino de vapor gira en torno a la hoja.'],
  3:['Un dínamo en la empuñadura carga cada golpe de electricidad.','Sus bobinas lanzan arcos que hierven el agua.','Atrae los rayos y derriba lo que vuela.','Dentro de ella ruge una tormenta embotellada.','Cae del cielo más rápido que el trueno.'],
  4:['Hoja de plasma contenido. Corta la luz, el hielo y la sombra.','Enfría el aire a su paso. Lo arcano se congela.','Luz sólida y fuego estelar en un solo filo.','Donde toca, hasta el tiempo se detiene de frío.','Lleva el brillo de una estrella que explota.']};
function ewStats(e,t,stage,keys){const A=EW_ATQ[e][stage],p=EW_PROF[t],s={atq:Math.round(A*p.a),res:Math.round(A*p.r+6),vel:Math.round(A*p.v+4),mag:Math.round(A*p.m+2+(stage===2?A*.15:0))};
  for(const k of keys)s[k]=EW_EL[e][stage];return s;}
function ewReq(s,keys){const r={atq:Math.round(s.atq*.85)};for(const k of keys)r[k]=Math.round(s[k]*.85);return r;}
const ERA_WEAPONS={};
for(let e=1;e<=4;e++){ERA_WEAPONS[e]=[];for(const t of EW_TYPES){const b='q'+e+t,N=EW_NAMES[e][t],D=EW_DESC[e],C=EW_COL[e],T=EW_TIER[e],K=EW_KEYS[e];
  const s0=ewStats(e,t,0,K.base),sa=ewStats(e,t,1,K.a),sb=ewStats(e,t,1,K.b),sa2=ewStats(e,t,2,K.a),sb2=ewStats(e,t,2,K.b);
  defW(b+'a2',N[3],t,T[2],sa2,[],shade(C[1],.15),D[3]);defW(b+'b2',N[4],t,T[2],sb2,[],shade(C[2],.15),D[4]);
  defW(b+'a',N[1],t,T[1],sa,[[b+'a2',ewReq(sa2,K.a)]],C[1],D[1]);defW(b+'b',N[2],t,T[1],sb,[[b+'b2',ewReq(sb2,K.b)]],C[2],D[2]);
  defW(b,N[0],t,T[0],s0,[[b+'a',ewReq(sa,K.a)],[b+'b',ewReq(sb,K.b)]],C[0],D[0],EW_PRICE[e]);
  for(const id of [b,b+'a',b+'b',b+'a2',b+'b2'])WEAPONS[id].era=e;ERA_WEAPONS[e].push(b);}}
// ---------- la herrería cambia con la era ----------
const BROM_LINES=['«Un arma que bebe almas no se compra hecha: se cría. Te vendo la base, tú la haces crecer.»',
  '«Con luz de farol se forja mejor. Mira mis armas nuevas: brillan de noche.»',
  '«¡Forja de vapor! Cada arma lleva su pistón. Cuidado con los dedos.»',
  '«Ahora forjo con electricidad. Las nuevas dan calambre... al enemigo.»',
  '«Plasma, láser, luz sólida. Nunca pensé que un herrero haría esto.»'];
shopList=function(){const e=(typeof erasOpen==='function'&&erasOpen())?eraNow():0;const out=[];for(let i=e;i>=1;i--)out.push(...ERA_WEAPONS[i]);return out.concat(['e1','d1','m1','l1']);};
shopLine=function(){const e=(typeof erasOpen==='function'&&erasOpen())?eraNow():0;return BROM_LINES[e]+(e<4&&e>=0&&erasOpen()?'<br><small>Cuando el pueblo pase a la siguiente era, tendré armas nuevas.</small>':'');};
// ---------- aspecto: cada era decora la hoja ----------
const _dwsE=drawWeaponSprite;
drawWeaponSprite=function(def,stats){const cv=_dwsE(def,stats);const e=def.era;if(!e)return cv;const c=cv.getContext('2d'),t=def.t,tier=def.tier||1;
  const px=(x,y,col)=>{c.fillStyle=col;c.fillRect(x,y,1,1);};
  // mango y guarda propios de cada era
  const HANDLE={1:null,2:['#b0602a','#d8884a'],3:['#2a2a34','#3e3e4c'],4:['#c8d0e0','#f0f4ff']}[e],GUARD={1:null,2:'#c87a3a',3:'#8a9aaa',4:'#5ff0ff'}[e];
  if(HANDLE||GUARD){try{const im=c.getImageData(0,0,cv.width,cv.height),d=im.data;const hs=['#5a3a22','#6a4a2a','#7a5a32'].map(hexRgb),hl=['#8a6a3a','#9a7a4a'].map(hexRgb),gd=['#f0c040','#8a6a3a'].map(hexRgb);
    const eq=(i,c2)=>d[i]===c2[0]&&d[i+1]===c2[1]&&d[i+2]===c2[2];const set=(i,h)=>{const v=hexRgb(h);d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2];};
    for(let i=0;i<d.length;i+=4){if(d[i+3]<10)continue;const x=(i/4)%cv.width;
      if(GUARD&&eq(i,gd[0]))set(i,GUARD);else if(HANDLE&&(hs.some(h=>eq(i,h))||hl.some(h=>eq(i,h)))){const top=hl.some(h=>eq(i,h));set(i,e===3&&x%4===0?'#e8c020':top?HANDLE[1]:HANDLE[0]);}}
    c.putImageData(im,0,0);}catch(x){}}
  // [x0,x1,y] de la línea central de la hoja y puntos para bandas
  const L=t==='esp'?[9,20+tier,4]:t==='dag'?[7,11+tier,3]:t==='lan'?[28,34,4]:[17,23,6];
  const bands=t==='esp'?[8,13,18]:t==='dag'?[7,10]:t==='lan'?[6,12,18]:[4,8,12];const by=t==='maz'?[5,7]:t==='lan'?[3,4]:t==='esp'?[3,5]:[2,4];
  if(e===1){for(let x=L[0];x<=L[1];x+=2)px(x,L[2],'#f0c040');px(L[1]+1,L[2],'#fff3b0');}
  else if(e===2){for(const x of bands){for(let y=by[0];y<=by[1];y++)px(x,y,'#c87a3a');px(x,by[0],'#f0b070');}}
  else if(e===3){for(let x=L[0];x<=L[1];x++)px(x,L[2]+((x>>1)%2?-1:0),x%2?'#a0f0ff':'#ffe14a');}
  else{for(let x=L[0];x<=L[1];x++)px(x,L[2]-1,'#5ff0ff');px(L[1]+1,L[2],'#ff4ad8');for(const x of bands.slice(0,2))px(x,by[1],'#ff4ad8');}
  return cv;};
// ---------- árbol: las ramas de las armas de cada era ----------
const _treeE=UI.treeView.bind(UI);
UI.treeView=function(A){let h=_treeE(A);const t=this.treeType||'esp';const cur=(typeof erasOpen==='function'&&erasOpen())?eraNow():0;const owned=new Set(G.weapons.map(w=>w.id));
  const node=(id,req,depth)=>{const d=WEAPONS[id];const seen=G.seenW.includes(id);let s='<div class="tn'+(seen?' seen':'')+(owned.has(id)?' own':'')+'" style="margin-left:'+depth*14+'px"><img src="'+defIcon(d)+'"><div><b style="color:'+(seen?d.col:'#8a8496')+'">'+esc(d.n)+'</b> <small>'+stars(d.tier)+(owned.has(id)?' · en tu inventario':'')+'</small>'
    +(req?'<div class="chips">'+Object.keys(req).map(k=>'<span class="chip">'+STAT_SHORT[k]+' '+req[k]+'</span>').join('')+'</div>':'')+'</div></div>';for(const ev of d.ev)s+=node(ev.to,ev.req,depth+1);return s;};
  h+='<h3>Armas de las eras</h3><div class="mini">Brom las vende cuando el pueblo llega a esa era. Cada una tiene dos ramas.</div>';
  for(let e=1;e<=4;e++){const id='q'+e+t;h+='<div class="mini"><b>'+esc(ERAS[e].n)+'</b>'+(e<=cur?' · a la venta ('+EW_PRICE[e]+' oro)':' · se desbloquea en esta era')+'</div><div class="tree">'+node(id,null,0)+'</div>';}
  return h;};
