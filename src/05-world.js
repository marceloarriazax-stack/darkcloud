// ===================== MUNDO: pueblo y mazmorras =====================
const TS=16;
function mapAt(m,x,y){if(x<0||y<0||x>=m.w||y>=m.h)return 0;return m.t[y*m.w+x];}
function solidPx(m,px,py){return mapAt(m,Math.floor(px/TS),Math.floor(py/TS))===0;}
function boxFree(m,x,y,hw,hh){return !(solidPx(m,x-hw,y-hh)||solidPx(m,x+hw,y-hh)||solidPx(m,x-hw,y+1)||solidPx(m,x+hw,y+1));}
function moveEnt(m,e,dx,dy){const hw=e.hw||4,hh=e.hh||4;let hit=false;
  if(dx){const nx=e.x+dx;if(boxFree(m,nx,e.y,hw,hh))e.x=nx;else hit=true;}
  if(dy){const ny=e.y+dy;if(boxFree(m,e.x,ny,hw,hh))e.y=ny;else hit=true;}return hit;}
function lineFree(m,x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/6);for(let i=1;i<n;i++){const t=i/n;if(solidPx(m,lerp(x0,x1,t),lerp(y0,y1,t)))return false;}return true;}

// ---------- Mazmorra ----------
function genDungeon(floor){
  const bi=BIOMES.indexOf(biomeOf(floor));const isBoss=floor===BIOMES[bi].to;
  const W=isBoss?34:48,H=isBoss?34:48;const m={w:W,h:H,t:new Uint8Array(W*H),kind:'dungeon',floor,bi,boss:isBoss,props:[],lights:[],spawns:[],seen:new Uint8Array(W*H)};
  const carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>0&&j>0&&i<W-1&&j<H-1)m.t[j*W+i]=1;};
  const rooms=[];
  if(isBoss){rooms.push({x:6,y:4,w:22,h:18});rooms.push({x:13,y:26,w:8,h:5});carve(6,4,22,18);carve(13,26,8,5);carve(15,21,4,6);}
  else{let tries=0;while(rooms.length<10&&tries++<400){const w=irand(6,11),h=irand(5,9),x=irand(2,W-w-3),y=irand(2,H-h-3);
      if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;rooms.push({x,y,w,h});}
    rooms.forEach(r=>carve(r.x,r.y,r.w,r.h));
    const cen=r=>({x:(r.x+r.w/2)|0,y:(r.y+r.h/2)|0});
    const corr=(a,b)=>{const A=cen(a),B=cen(b);if(Math.random()<.5){carve(Math.min(A.x,B.x),A.y,Math.abs(A.x-B.x)+2,2);carve(B.x,Math.min(A.y,B.y),2,Math.abs(A.y-B.y)+2);}
      else{carve(A.x,Math.min(A.y,B.y),2,Math.abs(A.y-B.y)+2);carve(Math.min(A.x,B.x),B.y,Math.abs(A.x-B.x)+2,2);}};
    const con=[rooms[0]];const rest=rooms.slice(1);
    while(rest.length){let bi2=0,bj=0,bd=1e9;rest.forEach((r,i)=>con.forEach((c,j)=>{const d=dist2(cen(r).x,cen(r).y,cen(c).x,cen(c).y);if(d<bd){bd=d;bi2=i;bj=j;}}));corr(rest[bi2],con[bj]);con.push(rest.splice(bi2,1)[0]);}
    for(let k=0;k<2;k++)corr(pick(rooms),pick(rooms));
  }
  m.rooms=rooms;
  // distancias desde el inicio
  const sr=isBoss?rooms[1]:rooms[0];const sx=(sr.x+sr.w/2)|0,sy=(sr.y+sr.h/2)|0;m.start={x:sx*TS+8,y:sy*TS+8};
  const dist=new Int32Array(W*H).fill(-1);const q=[sy*W+sx];dist[q[0]]=0;for(let qi=0;qi<q.length;qi++){const c=q[qi],cx=c%W,cy=(c/W)|0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=(cy+dy)*W+cx+dx;if(m.t[n]===1&&dist[n]<0){dist[n]=dist[c]+1;q.push(n);}}}
  m.dist=dist;
  const roomOf=(r)=>({x:irand(r.x+1,r.x+r.w-2),y:irand(r.y+1,r.y+r.h-2)});
  const free=(tx,ty)=>m.t[ty*W+tx]===1&&!m.props.some(p=>Math.abs(p.x-(tx*TS+8))<14&&Math.abs(p.y-(ty*TS+8))<14);
  if(isBoss){m.bossSpawn={x:17*TS,y:9*TS};m.props.push({type:'stairs',x:17*TS,y:6*TS,open:false,hidden:true});}
  else{
    let er=rooms[0],ed=-1;rooms.forEach(r=>{const d=dist[((r.y+r.h/2)|0)*W+((r.x+r.w/2)|0)];if(d>ed){ed=d;er=r;}});
    m.props.push({type:'stairs',x:((er.x+er.w/2)|0)*TS+8,y:((er.y+er.h/2)|0)*TS+8,open:false});
    // enemigos
    rooms.forEach((r,i)=>{if(r===rooms[0])return;const n=irand(1,3)+(floor>8?1:0);for(let k=0;k<n;k++){const p=roomOf(r);m.spawns.push({x:p.x*TS+8,y:p.y*TS+8});}});
    // cofres y vasijas
    const nc=irand(2,3);for(let k=0;k<nc;k++){const r=pick(rooms.slice(1));for(let t=0;t<10;t++){const p=roomOf(r);if(free(p.x,p.y)){m.props.push({type:'chest',x:p.x*TS+8,y:p.y*TS+8,open:false});break;}}}
    rooms.forEach(r=>{const np=irand(0,2);for(let k=0;k<np;k++){for(let t=0;t<6;t++){const corner=[[r.x,r.y],[r.x+r.w-1,r.y],[r.x,r.y+r.h-1],[r.x+r.w-1,r.y+r.h-1]][irand(0,3)];
      if(free(corner[0],corner[1])){m.props.push({type:'pot',x:corner[0]*TS+8,y:corner[1]*TS+8,c:irand(0,2),hp:1});break;}}}});
    if(Math.random()<.4){const r=pick(rooms);for(let t=0;t<10;t++){const p=roomOf(r);if(free(p.x,p.y)){m.props.push({type:'spring',x:p.x*TS+8,y:p.y*TS+8,used:false});break;}}}
  }
  // antorchas en muros con piso abajo
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(m.t[y*W+x]===0&&m.t[(y+1)*W+x]===1&&Math.random()<(isBoss?.15:.05)){m.props.push({type:'torch',x:x*TS+8,y:y*TS+14,solid:false});m.lights.push({x:x*TS+8,y:y*TS+16,r:70});}}
  renderMap(m);return m;
}
function renderMap(m){
  const cv=mkCanvas(m.w*TS,m.h*TS),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  if(m.kind==='dungeon'){const T=SPR.biome[m.bi],pal=BIOMES[m.bi].pal;
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const v=m.t[y*m.w+x];const h=(x*73+y*151)%13;
      if(v===1)c.drawImage(T.floor[h<8?0:h<11?1:2],x*TS,y*TS);
      else if(mapAt(m,x,y+1)===1)c.drawImage(T.face[h%2],x*TS,y*TS);
      else{c.drawImage(T.top,x*TS,y*TS);c.fillStyle=shade(pal.top,.25);if(mapAt(m,x-1,y)===1)c.fillRect(x*TS,y*TS,1,TS);if(mapAt(m,x+1,y)===1)c.fillRect(x*TS+15,y*TS,1,TS);if(mapAt(m,x,y-1)===1)c.fillRect(x*TS,y*TS,TS,1);}
    }
    // sombras bajo muros y detalles
    for(let y=1;y<m.h;y++)for(let x=0;x<m.w;x++){if(m.t[y*m.w+x]===1&&m.t[(y-1)*m.w+x]===0){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x*TS,y*TS,TS,4);}
      if(m.t[y*m.w+x]===1&&Math.random()<.05)decoTile(c,x*TS,y*TS,pal.deco);}
  }else{const T=SPR.town;
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const ch=m.src[y][x];const h=(x*73+y*151)%7;
      if(ch==='=')c.drawImage(T.path,x*TS,y*TS);else if(ch==='s')c.drawImage(T.stone,x*TS,y*TS);else if(ch==='~')c.drawImage(T.water,x*TS,y*TS);else c.drawImage(T.grass[h%3],x*TS,y*TS);
      if(ch===','){c.drawImage(SPR.flowers[h%4],x*TS+3,y*TS+5);c.drawImage(SPR.flowers[(h+1)%4],x*TS+9,y*TS+8);}}
  }
  m.canvas=cv;
}
function decoTile(c,x,y,d){const R=()=>Math.random();
  if(d==='bosque'){c.fillStyle='#4a8a3a';c.fillRect(x+4,y+9,1,3);c.fillRect(x+6,y+8,1,4);c.fillStyle='#c84a4a';c.fillRect(x+9,y+9,3,2);c.fillStyle='#f0e0c0';c.fillRect(x+10,y+11,1,2);}
  else if(d==='cripta'){c.fillStyle='#d8d4c8';c.fillRect(x+3,y+8,6,1);c.fillRect(x+3,y+7,1,3);c.fillRect(x+8,y+7,1,3);c.fillRect(x+11,y+10,2,2);}
  else if(d==='lago'){c.fillStyle='rgba(90,180,220,.45)';c.fillRect(x+2,y+5,10,5);c.fillStyle='rgba(200,240,255,.5)';c.fillRect(x+4,y+6,3,1);}
  else if(d==='forja'){c.fillStyle='#7a7a88';c.fillRect(x+5,y+6,5,5);c.fillStyle='#3a3a44';c.fillRect(x+7,y+8,1,1);c.fillStyle='#ff7a2a';c.fillRect(x+R()*12|0,y+13,2,1);}
  else{c.fillStyle='#e07aff';c.fillRect(x+7,y+7,2,2);c.fillStyle='rgba(224,122,255,.3)';c.fillRect(x+5,y+5,6,6);}
}

// ---------- Pueblo ----------
const TOWN_SRC=[
'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
'TTTT..........ssss..........TTTTTT',
'TT............ssss.............TTT',
'T.............ssss..............TT',
'T....,........====........,......T',
'T.............====...............T',
'T.............====...............T',
'T.............====...............T',
'T..===========ssss===========....T',
'T..=.........ssssss.........=....T',
'T..=.........ssssss.........=....T',
'T..=.........ssssss.........=....T',
'T..=..........====..........=....T',
'T..=..........====..........=..~~T',
'T..=..........====..........=.~~~T',
'T..===========ssss===========.~~~T',
'T.............====............~~TT',
'T..,..........====...............T',
'T.............====...........,...T',
'T.............====...............T',
'TT............====..............TT',
'TTT...........====.............TTT',
'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'];
function genTown(){
  const H=TOWN_SRC.length,W=TOWN_SRC[0].length;const m={w:W,h:H,t:new Uint8Array(W*H),kind:'town',src:TOWN_SRC,props:[],lights:[],spawns:[],seen:new Uint8Array(W*H).fill(1)};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ch=TOWN_SRC[y][x];m.t[y*W+x]=(ch==='T'||ch==='~')?0:1;if(ch==='T')m.props.push({type:'tree',x:x*TS+8,y:y*TS+14});}
  const solidRect=(tx,ty,tw,th)=>{for(let j=ty;j<ty+th;j++)for(let i=tx;i<tx+tw;i++)m.t[j*W+i]=0;};
  const house=(k,tx,ty,npc,name,role)=>{m.props.push({type:'house',k,x:tx*TS+26,y:ty*TS+48});solidRect(tx,ty+1,4,2);
    m.props.push({type:'npc',k:npc,x:(tx+1)*TS+10,y:(ty+3)*TS+12,name,role,home:{x:(tx+1)*TS+10,y:(ty+3)*TS+12}});};
  house('herreria',4,5,'herrero','Brom, el herrero','herrero');
  house('gemas',24,5,'gemologa','Ilsa, la gemóloga','gemas');
  house('curandera',5,12,'curandera','Tama, la curandera','curandera');
  house('casa',22,12,'anciano','Abuelo Oren','anciano');
  m.props.push({type:'well',x:16*TS,y:2*TS+14});solidRect(14,1,4,2);
  m.props.push({type:'npc',k:'guardia',x:19*TS+8,y:3*TS+10,name:'Guardia Nilo',role:'guardia',home:{x:19*TS+8,y:3*TS+10}});
  m.props.push({type:'npc',k:'nina',x:12*TS,y:18*TS,name:'Pía',role:'nina',wander:true,home:{x:12*TS,y:18*TS}});
  for(let i=0;i<6;i++)m.props.push({type:'fence',x:(4+i)*TS+8,y:20*TS+10});
  m.start={x:16*TS+8,y:17*TS+8};
  renderMap(m);return m;
}
