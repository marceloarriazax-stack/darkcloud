// ===================== SPRITE PROPIO DE KAELA (ladrona de dagas) =====================
// Silueta distinta: capucha con punta, trenza larga, capa corta con puntas, cuerpo delgado, máscara de tela y botas altas.
const KC={hood:'#2e7a66',hoodS:'#215a4c',hoodL:'#4aa088',hair:'#7a3ab8',hairL:'#a060e0',skin:'#ecc4a2',mask:'#2a2236',jak:'#3e3254',jakS:'#2c2340',belt:'#7a5a2a',gold:'#e8c050',leg:'#262234',boot:'#8a5a36',bootS:'#6a4026',eye:'#ffe8a0'};
function drawKaela(dir,f,atk){const P=new Painter(18,20);const C=KC;const b=f&&!atk?1:0; // b: rebote al caminar
  if(dir==='d'){
    // capa por detrás, con puntas que flamean
    P.tri(3,8+b,2,15+f,6,12+b,C.hood).tri(14,8+b,15,15-f+1,11,12+b,C.hood);
    // piernas delgadas en posición abierta
    const la=atk?0:(f?-1:0),ra=atk?0:(f?0:-1);
    P.r(6,13,2,4+la,C.leg).r(10,13,2,4+ra,C.leg);P.r(5,15+la,3,2,C.boot).r(10,15+ra,3,2,C.boot).r(5,15+la,3,1,C.bootS).r(10,15+ra,3,1,C.bootS);
    // torso delgado con chaqueta corta y cinturón de bolsitas
    P.r(6,8+b,6,5,C.jak).r(10,8+b,2,5,C.jakS).r(6,12+b,6,1,C.belt).p(8,12+b,C.gold).p(6,12+b,C.gold);
    // brazos
    if(atk){P.r(12,9,3,2,C.jakS).r(15,9,1,2,C.skin);P.r(5,9+b,1,3,C.jak).p(5,12,C.skin);}
    else{P.r(5,9+b,1,3,C.jak).r(12,9+b,1,3,C.jakS).p(5,12+b,C.skin).p(12,12+b,C.skin);}
    // cabeza: capucha con punta, mechones, ojos y máscara
    P.r(5,1+b,8,7,C.hood).p(9,0+b,C.hood).p(8,0+b,C.hood).r(6,1+b,3,1,C.hoodL);
    P.r(6,3+b,6,4,C.skin).r(6,3+b,6,1,C.hair).p(6,4+b,C.hair).p(11,4+b,C.hair).p(7,3+b,C.hairL);
    P.p(7,5+b,'#1a1020').p(10,5+b,'#1a1020').p(7,4+b,C.eye);
    P.r(6,6+b,6,2,C.mask).r(12,7+b,2,1,C.mask).p(14,8+b,C.mask);
  } else if(dir==='u'){
    P.tri(3,8+b,15,8+b,9,16,C.hood).tri(5,13,9,17-f,9,12,C.hoodS);
    const la=f?-1:0,ra=f?0:-1;P.r(6,13,2,4+la,C.leg).r(10,13,2,4+ra,C.leg);P.r(5,15+la,3,2,C.bootS).r(10,15+ra,3,2,C.bootS);
    P.r(6,8+b,6,5,C.jak).r(10,8+b,2,5,C.jakS).r(6,12+b,6,1,C.belt);
    if(atk)P.r(12,4,1,5,C.jakS).p(12,3,C.skin);else P.r(12,9+b,1,3,C.jakS);P.r(5,9+b,1,3,C.jak);
    P.r(5,1+b,8,7,C.hood).p(9,0+b,C.hood).p(8,0+b,C.hood).r(11,2+b,1,5,C.hoodS);
    // trenza larga por la espalda
    P.r(8,6+b,2,6,C.hair).p(8,7+b,C.hairL).p(9,9+b,C.hairL).r(8,12+b,2,1,C.gold).p(8+f,13+b,C.hair);
  } else { // perfil a la derecha
    // capa y trenza que vuelan hacia atrás
    P.tri(6,8+b,1,13+f,6,13,C.hood).tri(6,10+b,2,16-f,6,14,C.hoodS);
    P.r(4,5+b,2,2,C.hair).r(3,7+b,2,3,C.hair).r(2,10+b+f,2,2,C.hair).p(2,12+b+f,C.gold).p(4,6+b,C.hairL);
    // piernas en zancada
    if(atk){P.r(10,13,2,3,C.leg).r(11,15,3,2,C.boot);P.r(6,13,2,3,C.leg).r(4,15,3,2,C.bootS);}
    else if(f){P.r(8,13,2,4,C.leg).r(8,15,3,2,C.boot);}
    else{P.r(9,13,2,3,C.leg).r(10,15,3,2,C.boot);P.r(6,13,2,3,C.leg).r(5,15,3,2,C.bootS);}
    // torso inclinado hacia adelante
    P.r(7,8+b,5,5,C.jak).r(10,8+b,2,5,C.jakS).r(7,12+b,5,1,C.belt).p(11,12+b,C.gold);
    if(atk)P.r(11,9,4,2,C.jakS).r(15,9,1,2,C.skin);else P.r(9,9+b,2,3,C.jakS).p(10,12+b,C.skin);
    // cabeza
    P.r(6,1+b,7,7,C.hood).p(5,2+b,C.hood).p(4,3+b,C.hood).r(7,1+b,3,1,C.hoodL);
    P.r(9,3+b,4,4,C.skin).r(9,3+b,4,1,C.hair).p(12,4+b,'#1a1020').p(12,3+b,C.eye);
    P.r(9,6+b,5,2,C.mask).r(4,8+b,3,1,C.mask).p(3,9+b,C.mask);
  }
  P.outline(OUT);return P.cv;}
const _bsKaela=buildSprites;
buildSprites=function(){_bsKaela();const o={};for(const d of ['d','u','s'])o[d]=[drawKaela(d,0,false),drawKaela(d,1,false)];o.L=[flipCanvas(o.s[0]),flipCanvas(o.s[1])];
  o.atk={d:drawKaela('d',0,true),u:drawKaela('u',0,true),s:drawKaela('s',0,true)};o.atkL=flipCanvas(o.atk.s);o.w=18;SPR.chars.kaela=o;};
