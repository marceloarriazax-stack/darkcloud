// ===================== RIAN SOLO USA ESPADAS =====================
function ownerOfType(t){for(const k in CHARS)if(CHARS[k].t===t)return k;return 'rian';}
// partidas viejas: Rian pudo haber llevado daga, maza o lanza. Se quedan guardadas para su dueño y Rian vuelve a una espada.
const _loadR=loadGame;loadGame=function(){const ok=_loadR();if(!ok)return ok;if(G.ext.rianEsp)return ok;G.ext.rianEsp=true;
  const had=G.weapons.some(w=>wDef(w).t!=='esp');let gift=false;
  if(!G.weapons.some(w=>wDef(w).t==='esp')&&G.weapons.length<MAX_WEAPONS){const w=newWeapon('e1');G.weapons.push(w);gift=true;}
  const re=G.ext.cur==='rian'?G.equip:G.ext.equips.rian;const rw=G.weapons.find(w=>w.uid===re);
  if(!rw||wDef(rw).t!=='esp'){const b=bestFor('rian');if(G.ext.cur==='rian')G.equip=b;G.ext.equips.rian=b;}
  if(had||gift)setTimeout(()=>UI.alert('Rian ahora usa solo espadas','Cada personaje usa su propio tipo de arma: Rian espadas, Kaela dagas, Tor mazas y Nerea lanzas. Tus dagas, mazas y lanzas siguen en tu inventario con todo lo que absorbieron, esperando a su dueño.'+(gift?'<br><br>Como no tenías ninguna espada, Brom te regaló una Espada de Aprendiz.':'')),900);
  saveGame();return ok;};
const _newR=newGame;newGame=function(){_newR();G.ext.rianEsp=true;saveGame();};
