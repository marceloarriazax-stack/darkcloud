// ===================== GRÁFICOS (pixel art generado por código) =====================
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
class Painter{
  constructor(w,h){this.cv=mkCanvas(w,h);this.c=this.cv.getContext('2d');this.w=w;this.h=h;}
  r(x,y,w,h,col){this.c.fillStyle=col;this.c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));return this;}
  p(x,y,col){return this.r(x,y,1,1,col);}
  e(cx,cy,rx,ry,col){this.c.fillStyle=col;ry=ry||.5;for(let y=Math.ceil(-ry);y<=Math.floor(ry);y++){const hw=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry)))+.3);this.c.fillRect(Math.round(cx-hw),Math.round(cy+y),hw*2+1,1);}return this;}
  l(x0,y0,x1,y1,col){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let er=dx+dy;for(let i=0;i<200;i++){this.p(x0,y0,col);if(x0===x1&&y0===y1)break;const e2=2*er;if(e2>=dy){er+=dy;x0+=sx;}if(e2<=dx){er+=dx;y0+=sy;}}return this;}
  tri(x0,y0,x1,y1,x2,y2,col){const minY=Math.floor(Math.min(y0,y1,y2)),maxY=Math.ceil(Math.max(y0,y1,y2));this.c.fillStyle=col;
    for(let y=minY;y<=maxY;y++){let xs=[];[[x0,y0,x1,y1],[x1,y1,x2,y2],[x2,y2,x0,y0]].forEach(([ax,ay,bx,by])=>{if((y>=Math.min(ay,by))&&(y<=Math.max(ay,by))&&ay!==by){xs.push(ax+(y-ay)*(bx-ax)/(by-ay));}});
      if(xs.length>=2){const a=Math.min(...xs),b=Math.max(...xs);this.c.fillRect(Math.round(a),y,Math.max(1,Math.round(b-a)+1),1);}}return this;}
  outline(col){const w=this.w,h=this.h;let im;try{im=this.c.getImageData(0,0,w,h);}catch(e){return this;}const d=im.data;if(!d||!d.length)return this;const o=new Uint8ClampedArray(d);
    const rr=parseInt(col.slice(1,3),16),gg=parseInt(col.slice(3,5),16),bb=parseInt(col.slice(5,7),16);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]>0)continue;
      if((x>0&&d[i-1]>0)||(x<w-1&&d[i+7]>0)||(y>0&&d[i-w*4+3]>0)||(y<h-1&&d[i+w*4+3]>0)){o[i]=rr;o[i+1]=gg;o[i+2]=bb;o[i+3]=255;}}
    im.data.set(o);this.c.putImageData(im,0,0);return this;}
}
const OUT='#140c1c';
function flipCanvas(c){const f=mkCanvas(c.width,c.height),x=f.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return f;}
function shade(hex,amt){let r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  if(amt>0){r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt;}else{r*=1+amt;g*=1+amt;b*=1+amt;}
  const h=v=>('0'+Math.round(clamp(v,0,255)).toString(16)).slice(-2);return '#'+h(r)+h(g)+h(b);}

// ---------- Humanoides (héroe y vecinos) ----------
function drawHuman(o,dir,f){
  const P=new Painter(16,18);
  const legY=13, lh0=f?3:4, lh1=f?4:3;
  if(dir==='s'){ // de perfil mirando a la derecha
    P.r(6,legY,2,lh0,o.pants).r(9,legY,2,lh1,o.pants); P.r(6,legY+lh0-1,3,1,o.boots).r(9,legY+lh1-1,3,1,o.boots);
    P.r(5,8,6,6,o.coat).r(9,8,2,6,o.coat2); if(o.belt)P.r(5,12,6,1,o.belt);
    P.r(7,9,2,4,o.coat2).r(7,13-(f?1:0),2,1,o.skin);
    P.r(5,1,7,7,o.skin).r(4,1,4,6,o.hair).r(5,0,6,2,o.hair).r(11,3,1,2,o.skin);
    P.p(10,4,'#1a1020'); if(o.beard)P.r(8,6,4,2,o.beard);
    if(o.scarf)P.r(5,8,6,1,o.scarf).r(4,9,2,2,o.scarf);
    if(o.hood)P.r(4,0,7,3,o.hood).r(4,0,3,8,o.hood);
  } else {
    P.r(5,legY,2,lh0,o.pants).r(9,legY,2,lh1,o.pants); P.r(5,legY+lh0-1,2,1,o.boots).r(9,legY+lh1-1,2,1,o.boots);
    P.r(4,8,8,6,o.coat).r(10,8,2,6,o.coat2); if(o.belt)P.r(4,12,8,1,o.belt);
    P.r(3,9,1,4,o.coat).r(12,9,1,4,o.coat2).p(3,13,o.skin).p(12,13,o.skin);
    P.r(4,1,8,7,o.skin);
    if(dir==='u'){ P.r(4,0,8,8,o.hair).r(5,0,6,1,shade(o.hair,.2)); if(o.hood)P.r(3,0,10,9,o.hood); if(o.scarf)P.r(4,8,8,1,o.scarf); }
    else { P.r(4,0,8,3,o.hair).r(4,3,1,3,o.hair).r(11,3,1,3,o.hair).p(6,3,o.hair).p(9,3,o.hair);
      P.p(6,5,'#1a1020').p(9,5,'#1a1020').p(6,4,'#ffffff');
      if(o.beard){P.r(5,6,6,3,o.beard).p(7,6,o.skin).p(8,6,o.skin);} else P.r(7,7,2,1,shade(o.skin,-.25));
      if(o.scarf)P.r(4,8,8,1,o.scarf).r(5,9,2,2,o.scarf);
      if(o.hood)P.r(3,0,10,3,o.hood).r(3,3,1,6,o.hood).r(12,3,1,6,o.hood);
      if(o.apron)P.r(5,9,6,5,o.apron);
    }
  }
  if(o.extra)o.extra(P,dir,f);
  P.outline(OUT); return P.cv;
}
const HERO_LOOK={skin:'#f2c29a',hair:'#7a3b1f',coat:'#2e5a8a',coat2:'#244a72',pants:'#3a3040',boots:'#5a3420',belt:'#7a5a2a',scarf:'#d8432f'};
const NPC_LOOK={
  herrero:{skin:'#d89a72',hair:'#3a2a20',beard:'#5a3a22',coat:'#6a4a3a',coat2:'#553a2e',pants:'#3a3030',boots:'#2a1a14',belt:'#2a1a14',apron:'#4a3a32'},
  gemologa:{skin:'#f0d0b0',hair:'#2a2850',coat:'#6a3aa0',coat2:'#552e86',pants:'#3a2a50',boots:'#2a1a30',belt:'#d8b04a'},
  curandera:{skin:'#e8b890',hair:'#5a3a2a',hood:'#3a7a4a',coat:'#4a8a5a',coat2:'#3a6e48',pants:'#3a4a3a',boots:'#3a2a1a',belt:'#a08050'},
  anciano:{skin:'#e0b090',hair:'#e8e8e8',beard:'#f0f0f0',coat:'#6a6a7a',coat2:'#55556a',pants:'#4a4a5a',boots:'#3a2a1a',belt:'#8a6a3a',
    extra:(P,d)=>{P.r(13,4,1,13,'#8a5a2a').r(12,3,3,2,'#a07040');}},
  nina:{skin:'#f2c8a0',hair:'#d8a040',coat:'#e07090',coat2:'#c05a78',pants:'#e07090',boots:'#6a3a2a',belt:null},
  guardia:{skin:'#d8a880',hair:'#4a3a2a',coat:'#7a7a88',coat2:'#62626e',pants:'#4a4a58',boots:'#2a2a30',belt:'#8a2a2a',scarf:'#8a2a2a'}
};

// ---------- Enemigos (16x16, dos cuadros) ----------
const EDRAW={
  lobo(P,f){const c='#8a8a96',d='#5c5c6a';P.r(2,7,3,2,d).r(1,6,2,1,d);P.e(8,9,5,3,c).r(4,7,8,2,d);P.e(12,7,3,3,c).r(14,7,2,2,'#cfcfd8').p(15,7,'#1a1020');
    P.tri(10,5,11,2,12,5,d).tri(12,5,13,2,14,5,d);P.p(12,6,'#ff3a3a');
    const a=f?1:0;P.r(4+a,11,2,4-a,d).r(7-a,11,2,3+a,c).r(10+a,11,2,4-a,d).r(12-a,11,2,3+a,c);},
  hongo(P,f){const y=f?1:0;P.r(6,9+y,5,5-y,'#f0e0c0').r(9,9+y,2,5-y,'#d8c8a8');P.e(8,6+y,7,4-y,'#d83a3a').r(2,7+y,13,2,'#b02a2a');
    P.r(4,4+y,2,2,'#fff').r(9,3+y,2,2,'#fff').r(12,6+y,2,1,'#fff');P.p(7,11+y,'#1a1020').p(9,11+y,'#1a1020');},
  murcielago(P,f){const c='#6a5a7a',d='#4a3a5a';P.e(8,8,3,3,c).tri(6,5,6,3,7,5,c).tri(10,5,10,3,9,5,c);P.p(7,8,'#ffda3a').p(9,8,'#ffda3a');
    if(f){P.tri(5,8,0,4,1,10,d).tri(11,8,16,4,15,10,d);}else{P.tri(5,8,0,12,2,7,d).tri(11,8,16,12,14,7,d);} P.p(7,10,'#fff').p(9,10,'#fff');},
  jabali(P,f){const c='#7a4a2a',d='#5a3218';P.e(7,9,6,4,c);for(let i=2;i<11;i+=2)P.r(i,5,1,2,d);P.e(12,10,3,3,c).r(14,10,2,2,'#c08a6a').p(15,10,'#3a2010');
    P.r(13,12,1,2,'#fff8e8').p(12,8,'#ff3a1a');const a=f?1:0;P.r(3+a,12,2,3,d).r(6-a,12,2,3,d).r(9+a,12,2,3,d);},
  esqueleto(P,f){const w='#e8e4d8',g='#b8b4a8';P.e(8,4,3,3,w).r(6,4,1,2,'#1a1020').r(9,4,1,2,'#1a1020').r(7,7,3,1,g);
    P.r(7,8,2,5,g);for(let y=8;y<12;y+=2)P.r(5,y,6,1,w);P.r(4,8,1,4,w).r(11,8,1,4,w);P.r(13,5,1,9,'#a0a0b0').r(12,10,3,1,'#6a4a2a');
    const a=f?1:0;P.r(6,13,1,3-a,w).r(9,13,1,2+a,w);},
  espectro(P,f){const c='#c8d8ff',d='#98a8e0';P.e(8,7,5,5,c).r(3,7,11,5,c);for(let x=3;x<14;x+=2)P.r(x+(f?1:0),12,1,2,d);
    P.r(6,6,1,2,'#2a2a4a').r(10,6,1,2,'#2a2a4a').r(7,10,3,1,'#2a2a4a').p(6,9,'#6a8aff');},
  gargola(P,f){const c='#8a8a8a',d='#6a6a6a';const w=f?2:0;P.tri(4,6,0,2+w,3,10,d).tri(12,6,16,2+w,13,10,d);P.e(8,9,4,4,c).e(8,5,3,3,c);
    P.p(6,1,d).p(5,2,d).p(10,1,d).p(11,2,d);P.p(7,5,'#ff8a2a').p(9,5,'#ff8a2a');P.r(5,12,2,3,d).r(9,12,2,3,d);},
  rata(P,f){const c='#7a6a6a';P.e(7,11,5,3,c).e(12,10,2,2,c).p(14,10,'#e08a9a').p(12,9,'#ff3a3a');P.e(10,8,1,1,'#e08a9a');
    P.l(2,11,0,f?8:13,'#e08a9a');P.r(5,13,1,2,'#5a4a4a').r(9,13,1,2,'#5a4a4a');},
  cangrejo(P,f){const c='#e0603a',d='#b0442a';P.e(8,10,6,4,c).r(3,11,10,2,d);const u=f?2:0;P.e(2,7-u,2,2,c).e(14,7-u,2,2,c).p(2,6-u,d).p(14,6-u,d);
    P.r(6,4,1,3,d).r(10,4,1,3,d).p(6,4,'#1a1020').p(10,4,'#1a1020');for(let i=0;i<3;i++){P.r(3+i*2,14,1,2,d).r(10+i*2,14,1,2,d);}},
  sapo(P,f){const c='#6a8a3a',d='#4a6a2a';const s=f?1:0;P.e(8,10+s,7,4-s,c).r(2,12,12,2,d);P.e(5,6+s,2,2,c).e(11,6+s,2,2,c).p(5,6+s,'#1a1020').p(11,6+s,'#1a1020');
    P.r(4,10+s,8,1,'#2a3a1a');P.r(1,13,3,2,d).r(12,13,3,2,d);},
  libelula(P,f){const c='#3ac0b0';P.r(2,8,10,2,c).e(13,8,2,2,'#2a8aa0').p(14,7,'#ff3a6a');const w='#d8f8ff';
    if(f){P.e(6,4,3,2,w).e(9,4,3,2,w).e(6,12,3,1,w);}else{P.e(6,5,4,1,w).e(9,12,3,2,w).e(6,12,3,2,w);} P.r(2,8,1,1,'#2a8aa0');},
  anguila(P,f){const c='#c8d040',d='#98a030';for(let i=0;i<7;i++){const y=8+Math.round(Math.sin(i*1.1+(f?1.5:0))*2);P.r(1+i*2,y,3,3,i%2?c:d);}
    P.p(14,8,'#1a1020');P.r(13,7,3,1,'#fff060');},
  automata(P,f){const c='#a0603a',d='#7a4428',m='#8a8a96';P.r(4,6,8,7,c).r(10,6,2,7,d).r(5,8,6,1,d);P.e(8,4,3,2,m).r(7,3,2,2,'#ffd83a');
    P.r(2,7,2,5,m).r(12,7,2,5,m);const a=f?1:0;P.r(5,13,2,3-a,m).r(9,13,2,2+a,m);P.p(6,10,'#ffd83a');},
  brasa(P,f){const s=f?1:0;P.e(8,10,5,4,'#ff6a1a').e(8,7-s,4,4,'#ff9a2a').e(8,4-s,2,3,'#ffd83a').p(8,1-s,'#fff0a0');
    P.p(6,9,'#2a0a0a').p(10,9,'#2a0a0a').r(7,11,3,1,'#2a0a0a');},
  golem(P,f){const c='#4a4248',d='#2e282c';P.e(8,10,7,5,c).e(8,4,3,3,c);P.l(4,9,7,12,'#ff7a2a').l(10,8,12,11,'#ff7a2a').p(7,4,'#ffb03a').p(9,4,'#ffb03a');
    P.e(1,10,2,3,d).e(15,10,2,3,d);const a=f?1:0;P.r(4,14,3,2,d).r(9+a,14,3,2,d);},
  arana(P,f){const m='#8a8a9a',d='#5a5a6a';const a=f?1:0;for(let i=0;i<4;i++){P.l(6,8+i,1,5+i*3+a,d).l(10,8+i,15,5+i*3-a,d);} P.e(8,9,4,3,m).e(8,6,2,2,m).p(8,6,'#ff2a2a').p(7,9,'#c0c0d0');},
  hechicero(P,f){const c='#4a2a6a',d='#36204e';P.tri(8,0,2,15,14,15,c).r(9,3,5,12,d);P.e(8,5,3,2,'#1a1020').p(7,5,'#e07aff').p(9,5,'#e07aff');
    P.e(f?3:13,10,2,2,'#e07aff').p(f?3:13,10,'#fff');},
  guiverno(P,f){const c='#c8c8d8',d='#9898b0';const w=f?3:0;P.tri(7,8,2,1+w,0,9,d).tri(9,8,14,1+w,16,9,d);P.e(8,10,4,3,c).e(12,6,2,2,c).r(13,6,3,1,c).p(12,5,'#3a2aff');
    P.l(4,11,0,14,d);P.r(6,13,1,2,d).r(9,13,1,2,d);},
  caballero(P,f){const c='#3a3448',d='#2a2436',g='#a070ff';P.r(4,6,8,7,c).r(10,6,2,7,d);P.e(8,3,3,3,c).r(6,3,5,1,g);P.r(3,6,2,2,d).r(11,6,2,2,d);
    P.r(13,1,1,11,'#c0c0d8').r(12,9,3,1,'#6a4a2a');const a=f?1:0;P.r(5,13,2,3-a,d).r(9,13,2,2+a,d);}
};
const BDRAW={
  zarza(P,f){const g='#2e7a3a',d='#1e5a2a',s=f?1:0;for(let i=0;i<6;i++){const a=i/6*TAU;P.l(16,20,16+Math.cos(a)*15,20+Math.sin(a)*11,d);P.p(16+Math.cos(a)*10,20+Math.sin(a)*8,'#e8e0b0');}
    P.e(16,20,10+s,8,g).e(16,14,7,7-s,'#c0305a').e(16,14,4,4,'#5a1030');for(let i=0;i<5;i++)P.p(13+i*1.5,11,'#fff');P.p(12,17,'#ffe060').p(20,17,'#ffe060');},
  campanero(P,f){const r='#2e2840',b='#c0a050',s=f?1:0;P.tri(16,8,5,31,27,31,r).r(17,10,9,21,'#241e34');P.e(16,8+s,7,7,b).r(9,11+s,15,3,'#8a7030').e(16,16+s,2,2,'#6a5020');
    P.r(14,6+s,1,3,'#1a1020').r(18,6+s,1,3,'#1a1020');P.r(4,16,4,3,'#d8d0c0').r(24,16,4,3,'#d8d0c0');P.l(6,16,3,22-s*2,r).l(26,16,29,22-s*2,r);},
  leviatan(P,f){const c='#2a6aa0',d='#1a4a78',l='#7ad0ff';const s=f?2:0;P.e(10,24,9,6,d).e(22,26,8,5,d);P.e(16,14-s,10,9,c).r(8,18-s,16,4,l);
    P.tri(10,6-s,13,0,15,7-s,l).tri(17,7-s,20,0,22,6-s,l);P.e(11,12-s,2,2,'#ffe060').e(21,12-s,2,2,'#ffe060').p(11,12-s,'#1a1020').p(21,12-s,'#1a1020');
    for(let i=0;i<6;i++)P.r(10+i*2,19-s,1,2,'#fff');},
  forjador(P,f){const m='#5a5460',d='#3e3a46',o='#ff7a1a';P.r(7,9,18,17,m).r(21,9,4,17,d).e(16,6,6,5,m).r(13,5,6,2,o);P.e(16,16,5,5,'#2a1a14').e(16,16,3+(f?1:0),3,o).p(16,16,'#fff0a0');
    P.r(2,10,5,12,d).r(25,10,5,10,d);P.r(26,2,4,10,'#8a6a4a').r(23,0,10,6,'#7a7a88');P.r(9,26,5,6,d).r(18,26,5,6,d);},
  sombra(P,f){const c='#1e1430',p='#5a2a8a',g='#ffd84a';const s=f?1:0;P.tri(16,6,2,31,30,31,p).tri(16,8,6,31,26,31,c);P.e(16,10,7,7,c);
    P.r(10,2+s,12,3,g).p(10,1+s,g).p(13,0+s,g).p(16,0+s,g).p(19,0+s,g).p(21,1+s,g).p(16,3+s,'#ff3a6a');P.r(12,10,3,2,'#e07aff').r(18,10,3,2,'#e07aff');
    P.e(5,18+s,3,3,'#e07aff').e(27,18-s,3,3,'#e07aff');}
};

// ---------- Fuente de números 3x5 ----------
const DIGITS={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','+':'000010111010000','!':'010010010000010','-':'000000111000000'};
function drawNum(ctx,str,x,y,col){str=String(str);const w=str.length*4;let cx=Math.round(x-w/2);
  for(const ch of str){const g=DIGITS[ch];if(g){for(let i=0;i<15;i++)if(g[i]==='1'){ctx.fillStyle='#140c1c';ctx.fillRect(cx+(i%3)+1,y+(i/3|0)+1,1,1);}
    ctx.fillStyle=col;for(let i=0;i<15;i++)if(g[i]==='1')ctx.fillRect(cx+(i%3),y+(i/3|0),1,1);}cx+=4;}}

// ---------- Armas ----------
function weaponTopElem(s){let best=null,bv=0;for(const e of ELEMS){if(s[e]>bv){bv=s[e];best=e;}}return best;}
function drawWeaponSprite(def,stats){
  const t=def.t,col=def.col||'#ccc',tier=def.tier||1;const gold=tier>=3?'#f0c040':'#8a6a3a';const el=weaponTopElem(stats||def.s||{});const gemc=el?ELEM_COL[el]:'#e0e0ff';
  let P;
  if(t==='esp'){P=new Painter(26,9);P.r(0,3,5,3,'#5a3a22').r(5,1,2,7,gold).r(7,3,15+tier,3,col).r(7,3,15+tier,1,shade(col,.4)).tri(22+tier,3,25,4,22+tier,5,col);if(tier>=2)P.p(6,4,gemc);if(tier>=4)P.r(10,4,8,1,gemc);}
  else if(t==='dag'){P=new Painter(18,7);P.r(0,2,4,3,'#5a3a22').r(4,1,2,5,gold).r(6,2,7+tier,3,col).r(6,2,7+tier,1,shade(col,.4)).tri(13+tier,2,17,3,13+tier,4,col);if(tier>=2)P.p(5,3,gemc);}
  else if(t==='maz'){P=new Painter(26,13);P.r(0,5,16,3,'#6a4a2a').r(0,5,16,1,'#8a6a3a');P.e(19+Math.min(tier,3),6,4+Math.min(tier,2),5,col).r(16,3,3,7,gold);if(tier>=2){P.p(20,6,gemc);P.p(23,2,shade(col,-.3)).p(23,10,shade(col,-.3));}}
  else if(t==='lan'){P=new Painter(38,9);P.r(0,3,26,2,'#7a5a32').r(0,3,26,1,'#9a7a4a').r(25,2,2,5,gold).tri(27,1,37,4,27,7,col).r(27,3,7,1,shade(col,.4));if(tier>=2)P.p(26,4,gemc);if(tier>=3)P.tri(25,1,23,0,26,3,col);}
  else {P=new Painter(6,6);P.e(3,3,2,2,'#f2c29a');}
  P.outline(OUT);return P.cv;
}

// ---------- Íconos de interfaz ----------
function iconGem(col){const P=new Painter(10,10);P.tri(5,0,9,4,1,4,shade(col,.3)).tri(1,4,9,4,5,9,col).p(4,2,'#fff');P.outline(OUT);return P.cv;}
function iconSphere(col){const P=new Painter(10,10);P.e(5,5,4,4,col).e(4,4,2,2,shade(col,.5)).p(3,3,'#fff');P.outline(OUT);return P.cv;}
function iconItem(id){const P=new Painter(12,12);
  if(id==='pan'){P.e(6,7,5,3,'#d89a3a').e(6,6,4,2,'#f0c060').r(3,5,6,1,'#ffe8a0');}
  else if(id==='tonico'){P.r(5,1,2,3,'#c0c0c0').e(6,8,4,3,'#3ac04a').r(3,6,6,2,'#6ae07a').p(4,7,'#fff');}
  else if(id==='polvo'){P.e(6,8,4,3,'#a08a6a').r(4,3,4,3,'#a08a6a').r(4,4,4,1,'#5a3a22').p(6,7,'#fff').p(8,9,'#fff');}
  else if(id==='pluma'){P.l(2,10,9,1,'#fff').l(3,10,10,2,'#d8e8ff').l(2,9,8,2,'#d8e8ff').p(2,10,'#8a6a3a');}
  else if(id==='fruto'){P.e(6,7,4,4,'#e03a5a').e(5,6,1,1,'#ff9aaa').r(6,1,1,3,'#5a3a22').e(8,2,2,1,'#4ac05a');}
  else if(id==='oro'){P.e(6,6,4,4,'#f0c040').e(6,6,2,2,'#ffe080');}
  P.outline(OUT);return P.cv;}

// ---------- Objetos del mapa ----------
function propChest(open){const P=new Painter(14,12);P.r(1,4,12,7,'#8a5a2a').r(1,4,12,1,'#a87a3a').r(1,7,12,1,'#5a3a1a').r(6,6,2,3,'#f0c040');
  if(open){P.r(1,0,12,3,'#5a3a1a').r(2,4,10,2,'#2a1a10');P.p(5,4,'#ffe060').p(8,4,'#80d0ff');}else P.r(1,2,12,3,'#9a6a32').r(1,2,12,1,'#b88a4a');P.outline(OUT);return P.cv;}
function propPot(c){const P=new Painter(10,12);P.e(5,7,4,4,c).r(3,1,4,3,shade(c,-.2)).r(3,1,4,1,shade(c,.2)).p(3,6,shade(c,.4));P.outline(OUT);return P.cv;}
function propKey(){const P=new Painter(11,7);P.e(2,3,2,2,'#f0c040').r(4,3,6,1,'#f0c040').r(8,4,1,2,'#f0c040').r(6,4,1,1,'#f0c040').p(2,3,'#2a1a10');P.outline(OUT);return P.cv;}
function propCoin(){const P=new Painter(6,6);P.e(3,3,2,2,'#f0c040').p(2,2,'#fff8c0');P.outline(OUT);return P.cv;}
function propStairs(open){const P=new Painter(18,18);P.r(1,1,16,16,'#1a1420');for(let i=0;i<5;i++)P.r(2+i,3+i*3,14-i*2,2,shade('#6a6070',-i*.12));
  if(!open){P.l(2,2,15,15,'#e07aff').l(15,2,2,15,'#e07aff').e(9,9,2,2,'#f0c040');}else P.e(9,15,4,1,'#ffe8a0');P.outline(OUT);return P.cv;}
function propSpring(){const P=new Painter(18,14);P.e(9,8,8,5,'#8a8a96').e(9,8,6,3,'#3aa8e0').e(7,7,2,1,'#b0e8ff');P.outline(OUT);return P.cv;}
function propWell(t){const P=new Painter(32,30);P.e(16,18,14,10,'#7a7484').e(16,18,10,7,'#140c24').e(16,18,6+(t%2),4,'#6a2aa0').e(16,18,3,2,'#e07aff');
  P.r(3,3,2,14,'#6a4a2a').r(27,3,2,14,'#6a4a2a').r(1,1,30,3,'#8a3a2a').r(1,1,30,1,'#b05a3a');P.outline(OUT);return P.cv;}
function propTree(){const P=new Painter(22,28);P.r(9,18,4,9,'#6a4224').r(11,18,2,9,'#4e3018');P.e(11,11,10,9,'#2e6a2e').e(9,8,6,5,'#3e8a3a').e(14,13,5,4,'#24582a').p(7,6,'#6ac05a').p(12,5,'#6ac05a');P.outline(OUT);return P.cv;}
function propHouse(roof,sign){const P=new Painter(52,48);P.r(4,20,44,26,'#c8b090').r(4,20,44,2,'#a88a6a');for(let y=24;y<46;y+=5)P.r(4,y,44,1,'#b8a080');
  P.tri(0,22,26,2,52,22,roof).r(0,20,52,3,shade(roof,-.3));P.r(21,30,10,16,'#5a3a22').r(29,37,1,2,'#f0c040');P.r(8,27,8,7,'#3a5a7a').r(36,27,8,7,'#3a5a7a').r(11,27,1,7,'#5a3a22').r(39,27,1,7,'#5a3a22').p(9,28,'#a0d0f0').p(37,28,'#a0d0f0');
  if(sign)sign(P);P.outline(OUT);return P.cv;}
function propFence(){const P=new Painter(16,12);P.r(0,4,16,2,'#8a6a3a').r(0,8,16,2,'#8a6a3a').r(2,2,2,10,'#a07a42').r(12,2,2,10,'#a07a42');P.outline(OUT);return P.cv;}
function propFlower(c){const P=new Painter(6,6);P.p(3,4,'#3a8a3a').p(3,5,'#3a8a3a').p(2,2,c).p(4,2,c).p(3,1,c).p(3,3,c).p(3,2,'#fff0a0');return P.cv;}
function propTorch(f){const P=new Painter(8,14);P.r(3,6,2,8,'#5a3a22').e(4,4,2,3,'#ff8a1a').e(4,3-f,1,2,'#ffe060');P.outline(OUT);return P.cv;}

// ---------- Baldosas ----------
function makeTiles(pal,seed){ // devuelve {floor:[3], face:[2], top}
  const T={floor:[],face:[],top:null};const R=(()=>{let s=seed||7;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();
  for(let v=0;v<3;v++){const P=new Painter(16,16);P.r(0,0,16,16,[pal.f1,pal.f2,pal.f3][v]);
    for(let i=0;i<10;i++)P.p(R()*16|0,R()*16|0,shade(pal.f1,R()<.5?-.25:.15));
    if(v===1){P.r(0,0,16,1,shade(pal.f1,-.15)).r(0,0,1,16,shade(pal.f1,-.15));}
    if(v===2){P.l(R()*8|0,R()*16|0,8+(R()*8|0),R()*16|0,shade(pal.f1,-.3));}
    T.floor.push(P.cv);}
  for(let v=0;v<2;v++){const P=new Painter(16,16);P.r(0,0,16,16,pal.face);for(let y=0;y<16;y+=5){P.r(0,y,16,1,shade(pal.face,-.35));const off=(y/5%2)*6+v*3;for(let x=off;x<16;x+=10)P.r(x,y,1,5,shade(pal.face,-.35));}
    P.r(0,1,16,1,pal.face2);P.r(0,14,16,2,shade(pal.face,-.45));T.face.push(P.cv);}
  {const P=new Painter(16,16);P.r(0,0,16,16,pal.top);P.p(4,5,shade(pal.top,.15)).p(11,10,shade(pal.top,.15));T.top=P.cv;}
  return T;
}
function makeTownTiles(){const T={};const g=['#4a8a3a','#4e903e','#468436'];T.grass=g.map((c,i)=>{const P=new Painter(16,16);P.r(0,0,16,16,c);for(let k=0;k<6;k++)P.p((k*7+i*3)%16,(k*5+i*7)%16,shade(c,k%2?.15:-.15));if(i===1)P.p(5,9,'#7ac05a').p(6,8,'#7ac05a');return P.cv;});
  {const P=new Painter(16,16);P.r(0,0,16,16,'#c8a870');for(let k=0;k<8;k++)P.p((k*5)%16,(k*11)%16,'#a88a58');T.path=P.cv;}
  {const P=new Painter(16,16);P.r(0,0,16,16,'#3a7ac0');P.r(2,4,5,1,'#7ab8f0').r(9,11,5,1,'#7ab8f0');T.water=P.cv;}
  {const P=new Painter(16,16);P.r(0,0,16,16,'#8a8494');for(let y=0;y<16;y+=4)P.r(0,y,16,1,'#6e6878');for(let y=0;y<16;y+=8){P.r(7,y,1,4,'#6e6878');P.r(3,y+4,1,4,'#6e6878').r(11,y+4,1,4,'#6e6878');}T.stone=P.cv;}
  return T;}

// ---------- Caché de sprites ----------
const SPR={};
function buildSprites(){
  const H=HERO_LOOK;SPR.hero={};for(const d of ['d','u','s'])SPR.hero[d]=[drawHuman(H,d,0),drawHuman(H,d,1)];
  SPR.heroL=[flipCanvas(SPR.hero.s[0]),flipCanvas(SPR.hero.s[1])];
  SPR.npc={};for(const k in NPC_LOOK)SPR.npc[k]=[drawHuman(NPC_LOOK[k],'d',0),drawHuman(NPC_LOOK[k],'d',1)];
  SPR.en={};for(const k in EDRAW){const a=[0,1].map(f=>{const P=new Painter(16,16);EDRAW[k](P,f);P.outline(OUT);return P.cv;});SPR.en[k]={r:a,l:a.map(flipCanvas)};}
  SPR.boss={};for(const k in BDRAW){const a=[0,1].map(f=>{const P=new Painter(32,32);BDRAW[k](P,f);P.outline(OUT);return P.cv;});SPR.boss[k]={r:a,l:a.map(flipCanvas)};}
  SPR.chest=[propChest(false),propChest(true)];SPR.pots=['#a0603a','#7a7a9a','#5a8a6a'].map(propPot);SPR.key=propKey();SPR.coin=propCoin();
  SPR.stairs=[propStairs(false),propStairs(true)];SPR.spring=propSpring();SPR.well=[propWell(0),propWell(1)];SPR.tree=propTree();SPR.fence=propFence();
  SPR.flowers=['#ff6a8a','#ffe060','#a0a0ff','#ffffff'].map(propFlower);SPR.torch=[propTorch(0),propTorch(1)];
  SPR.houses={
    herreria:propHouse('#8a3a2a',P=>{P.r(40,4,5,12,'#5a5460');P.r(18,23,16,5,'#5a3a22').r(22,24,8,2,'#7a7a88');}),
    gemas:propHouse('#5a3a9a',P=>{P.r(20,23,12,5,'#3a2a5a');P.tri(26,23,29,25,23,25,'#e07aff').tri(23,25,29,25,26,27,'#a050d0');}),
    curandera:propHouse('#3a7a4a',P=>{P.r(20,23,12,5,'#f0f0f0');P.r(25,23,2,5,'#d83a3a').r(23,24,6,2,'#d83a3a');}),
    casa:propHouse('#9a6a3a',null)};
  SPR.gem={};for(const k in GEMS)SPR.gem[k]=iconGem(GEMS[k].col);
  SPR.item={};for(const k of ['pan','tonico','polvo','pluma','fruto','oro'])SPR.item[k]=iconItem(k);
  SPR.wcache={};
  SPR.town=makeTownTiles();
  SPR.biome=BIOMES.map((b,i)=>makeTiles(b.pal,17+i*31));
  // textura de luz
  const L=mkCanvas(128,128),lx=L.getContext('2d');const gr=lx.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=gr;lx.fillRect(0,0,128,128);SPR.light=L;
}
function weaponSprite(w){const def=w.def||wDef(w);const st=w.stats||(w.base?wStats(w):def.s);const key=def.id+'|'+(weaponTopElem(st)||'');if(!SPR.wcache[key])SPR.wcache[key]=drawWeaponSprite(def,st);return SPR.wcache[key];}
const URLCACHE={};
function iconURL(key,cv,scale){if(URLCACHE[key])return URLCACHE[key];let u='';try{const s=scale||4;const c=mkCanvas(cv.width*s,cv.height*s),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cv,0,0,c.width,c.height);u=c.toDataURL();}catch(e){}URLCACHE[key]=u;return u;}
