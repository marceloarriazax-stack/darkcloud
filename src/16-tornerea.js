// ===================== SPRITES PROPIOS DE TOR Y NEREA =====================
// Tor: campanero corpulento, calvo, barba enorme, hombreras de bronce, brazos gruesos y una campanita en el cinturón.
const TC={skin:'#c88a62',skinS:'#a06a48',beard:'#5a3018',beardL:'#7a4826',tun:'#a83a2a',tunS:'#7e2a1e',bronze:'#c08a3a',bronzeL:'#e8b860',leather:'#5a3a22',fur:'#8a6a48',leg:'#4a3a2e',boot:'#2a1a12',bell:'#f0c840',eye:'#1a1020'};
function drawTor(dir,f,atk){const P=new Painter(20,20);const C=TC;const b=f&&!atk?1:0;
  if(dir==='d'||dir==='u'){
    const la=f?-1:0,ra=f?0:-1;P.r(5,14,4,4+la,C.leg).r(11,14,4,4+ra,C.leg).r(4,17+la,5,2,C.boot).r(11,17+ra,5,2,C.boot);
    P.r(4,8+b,12,7,C.tun).r(13,8+b,3,7,C.tunS).r(4,13+b,12,2,C.fur).r(4,13+b,12,1,C.leather);
    if(dir==='d'){P.r(9,14+b,2,2,C.bell).p(9,14+b,'#fff8c0');}else{P.l(5,8+b,14,13+b,C.leather);}
    if(atk&&dir==='d'){P.r(2,1,3,8,C.skin).r(15,1,3,8,C.skin).r(2,0,3,2,C.skinS).r(15,0,3,2,C.skinS).r(2,5,3,2,C.leather).r(15,5,3,2,C.leather);}
    else if(atk){P.r(15,2,3,7,C.skin).r(15,5,3,2,C.leather);P.r(1,9+b,3,6,C.skin).r(1,11+b,3,2,C.leather);}
    else{P.r(1,9+b,3,6,C.skin).r(16,9+b,3,6,C.skinS).r(1,12+b,3,2,C.leather).r(16,12+b,3,2,C.leather).r(1,15+b,3,1,C.skinS).r(16,15+b,3,1,C.skinS);}
    P.e(3,8+b,3,2,C.bronze).e(16,8+b,3,2,C.bronze).p(2,7+b,C.bronzeL).p(15,7+b,C.bronzeL);
    P.r(6,1+b,8,7,C.skin).r(12,2+b,2,5,C.skinS);
    if(dir==='d'){P.p(8,1+b,'#e8b090').r(7,3+b,2,1,C.beard).r(11,3+b,2,1,C.beard).p(8,4+b,C.eye).p(11,4+b,C.eye);P.r(6,5+b,8,5,C.beard).r(8,5+b,4,1,C.skin).r(9,6+b,2,1,'#3a1a0a').p(7,7+b,C.beardL).p(12,8+b,C.beardL).r(8,10+b,4,1,C.beard);}
    else{P.p(7,2+b,'#e8b090').r(6,6+b,1,3,C.beard).r(13,6+b,1,3,C.beard);}
  } else { // perfil derecho
    if(atk){P.r(11,14,4,3,C.leg).r(12,17,5,2,C.boot);P.r(5,14,4,3,C.leg).r(3,17,5,2,C.boot);}
    else if(f){P.r(8,14,4,4,C.leg).r(8,17,5,2,C.boot);}else{P.r(10,14,4,3,C.leg).r(11,17,5,2,C.boot);P.r(6,14,4,3,C.leg).r(5,17,5,2,C.boot);}
    P.r(5,8+b,10,7,C.tun).r(5,8+b,3,7,C.tunS).r(5,13+b,10,2,C.fur).r(5,13+b,10,1,C.leather).r(14,13+b,2,2,C.bell);
    P.r(7,1+b,8,7,C.skin).r(7,1+b,2,6,C.skinS).p(10,1+b,'#e8b090').r(12,3+b,2,1,C.beard).p(13,4+b,C.eye).r(15,4+b,1,2,C.skin);
    P.r(10,5+b,7,5,C.beard).r(15,5+b,1,1,C.skin).p(12,7+b,C.beardL).p(15,9+b,C.beardL).r(11,10+b,4,1,C.beard);
    P.e(9,8+b,3,2,C.bronze).p(8,7+b,C.bronzeL);
    if(atk){P.r(10,3,3,6,C.skin).r(10,5,3,2,C.leather).r(12,1,3,3,C.skinS);}else{P.r(9,9+b,3,6,C.skin).r(9,12+b,3,2,C.leather).r(10,15+b,2,1,C.skinS);}
  }
  P.outline(OUT);return P.cv;}
// Nerea: guardiana del lago, alta y delgada, pelo azul muy largo, diadema de coral, túnica blanca con olas y sandalias.
const NC={skin:'#f2d4bc',skinS:'#d8b49a',hair:'#2a6ab8',hairL:'#4a9ae0',hairD:'#1c4a88',robe:'#eef4ff',robeS:'#c4d4f0',wave:'#4ac0f0',coral:'#ff8a9a',pearl:'#ffffff',sandal:'#8a5a3a',eye:'#1a4a8a'};
function drawNerea(dir,f,atk){const P=new Painter(16,22);const C=NC;const b=f&&!atk?1:0;const sw=f?1:0;
  if(dir==='d'){
    P.r(3,3+b,10,14,C.hair).r(3,14+b,2,4-sw,C.hairD).r(11,14+b,2,3+sw,C.hairD);
    const la=f?-1:0,ra=f?0:-1;P.r(6,18,1,3+la,C.skin).r(9,18,1,3+ra,C.skin).r(5,20+la,3,1,C.sandal).r(8,20+ra,3,1,C.sandal);
    P.r(5,9+b,6,4,C.robe).r(4,13+b,8,5-b,C.robe).r(10,9+b,1,9-b,C.robeS).r(5,12+b,6,1,C.wave);for(let x=4;x<12;x+=2)P.p(x+(sw),17,C.wave).p(x+1-sw,16,C.wave);
    if(atk){P.r(6,11,4,1,C.robeS).r(7,12,2,2,C.skin).p(6,11,C.wave).p(9,11,C.wave);}
    else{P.r(4,10+b,1,5,C.skin).r(11,10+b,1,5,C.skinS).p(4,12+b,C.wave).p(11,12+b,C.wave);}
    P.r(5,2+b,6,7,C.skin).r(5,1+b,6,2,C.hair).r(4,2+b,1,6,C.hair).r(11,2+b,1,6,C.hair).p(6,3+b,C.hairL);
    P.r(5,2+b,6,1,C.coral).p(8,1+b,C.pearl).p(7,2+b,C.pearl);P.p(6,5+b,C.eye).p(9,5+b,C.eye).p(6,4+b,'#fff').r(7,7+b,2,1,C.skinS);
  } else if(dir==='u'){
    const la=f?-1:0,ra=f?0:-1;P.r(6,18,1,3+la,C.skin).r(9,18,1,3+ra,C.skin).r(5,20+la,3,1,C.sandal).r(8,20+ra,3,1,C.sandal);
    P.r(4,13+b,8,5-b,C.robe).r(10,13+b,2,5-b,C.robeS);for(let x=4;x<12;x+=2)P.p(x+sw,17,C.wave);
    if(atk)P.r(11,4,1,6,C.skin);else P.r(11,10+b,1,4,C.skinS);P.r(4,10+b,1,4,C.skin);
    P.r(4,1+b,8,15,C.hair).r(5,0+b,6,1,C.hair).r(4,15+b,8,2,C.hairD).p(6,4+b,C.hairL).p(9,8+b,C.hairL).p(7,12+b,C.hairL).r(4,3+b,8,1,C.coral).p(4+sw,17+b,C.hairD).p(11-sw,17+b,C.hairD);
  } else { // perfil derecho
    P.r(3,3+b,5,13,C.hair).r(2,9+b,2,7,C.hair).r(1,13+b+sw,2,4,C.hairD).p(4,6+b,C.hairL).p(3,11+b,C.hairL);
    if(atk){P.r(10,18,1,3,C.skin).r(10,20,3,1,C.sandal).r(5,18,1,3,C.skin).r(3,20,3,1,C.sandal);}
    else if(f){P.r(7,18,1,3,C.skin).r(7,20,3,1,C.sandal);}else{P.r(9,18,1,3,C.skin).r(9,20,3,1,C.sandal).r(6,18,1,3,C.skin).r(5,20,3,1,C.sandal);}
    P.r(6,9+b,5,4,C.robe).r(5,13+b,7,5-b,C.robe).r(5,13+b,2,5-b,C.robeS).r(6,12+b,5,1,C.wave);for(let x=5;x<12;x+=2)P.p(x+sw,17,C.wave);
    P.r(7,2+b,5,7,C.skin).r(6,1+b,6,2,C.hair).r(6,2+b,2,5,C.hair).r(7,2+b,5,1,C.coral).p(10,1+b,C.pearl).p(10,5+b,C.eye).p(10,4+b,'#fff').p(12,5+b,C.skin);
    if(atk)P.r(9,11,5,1,C.skin).r(9,10,3,1,C.robeS).p(14,11,C.skinS);else P.r(9,10+b,1,4,C.skin).p(9,12+b,C.wave);
  }
  P.outline(OUT);return P.cv;}
const _bsTN=buildSprites;
buildSprites=function(){_bsTN();for(const [k,fn] of [['tor',drawTor],['nerea',drawNerea]]){const o={};for(const d of ['d','u','s'])o[d]=[fn(d,0,false),fn(d,1,false)];o.L=[flipCanvas(o.s[0]),flipCanvas(o.s[1])];
  o.atk={d:fn('d',0,true),u:fn('u',0,true),s:fn('s',0,true)};o.atkL=flipCanvas(o.atk.s);SPR.chars[k]=o;}};
