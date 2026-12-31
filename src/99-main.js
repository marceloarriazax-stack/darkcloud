// ===================== ARRANQUE =====================
function boot(){CV=$('cv');CX=CV.getContext('2d');DARK=mkCanvas(320,200);DX=DARK.getContext('2d');
  buildSprites();UI.init();resize();addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(Snd.ctx)Snd.ctx.suspend();if(G.mode==='town'||G.mode==='dungeon')saveGame();}else Snd.resume();});
  try{const s=localStorage.getItem(SAVE_KEY);if(s){const o=JSON.parse(s).opts;if(o){G.opts=Object.assign(G.opts,o);Snd.on=G.opts.sound;Snd.musicOn=G.opts.music;}}}catch(e){}
  showTitle();requestAnimationFrame(frame);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
