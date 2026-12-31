// ===================== UTILIDADES Y SONIDO =====================
const TAU = Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist2=(ax,ay,bx,by)=>{const dx=ax-bx,dy=ay-by;return dx*dx+dy*dy;};
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
let UID=1; const uid=()=>'w'+Date.now().toString(36)+(UID++);
function emptyStats(){const o={};for(const k of STATS)o[k]=0;return o;}
function addStats(a,b,mul){mul=mul||1;for(const k in b){if(a[k]===undefined)continue;a[k]=Math.min(capOf(k),a[k]+Math.floor(b[k]*mul));}return a;}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

// ---------- Audio (WebAudio, sin archivos) ----------
const Snd = {
  ctx:null, master:null, musicGain:null, on:true, musicOn:true, song:-1, nextT:0, step:0, timer:null,
  init(){ if(this.ctx) return; try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; this.ctx=new AC();
    this.master=this.ctx.createGain(); this.master.gain.value=.5; this.master.connect(this.ctx.destination);
    this.musicGain=this.ctx.createGain(); this.musicGain.gain.value=this.musicOn?.55:0; this.musicGain.connect(this.master);
    const len=this.ctx.sampleRate*.5; this.noise=this.ctx.createBuffer(1,len,this.ctx.sampleRate); const d=this.noise.getChannelData(0); for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    if(this.want!==undefined) this.playSong(this.want);
  }catch(e){ this.ctx=null; } },
  resume(){ if(this.ctx&&this.ctx.state==='suspended') this.ctx.resume(); },
  tone(f,dur,type,vol,slide,when,dest){ if(!this.ctx||!this.on)return; const t=when||this.ctx.currentTime; const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);
    g.gain.setValueAtTime(vol||.1,t); g.gain.exponentialRampToValueAtTime(.0005,t+dur); o.connect(g); g.connect(dest||this.master); o.start(t); o.stop(t+dur+.02); },
  noiseHit(dur,vol,hp,when,dest){ if(!this.ctx||!this.on)return; const t=when||this.ctx.currentTime; const s=this.ctx.createBufferSource(); s.buffer=this.noise;
    const f=this.ctx.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp||800; const g=this.ctx.createGain(); g.gain.setValueAtTime(vol||.1,t); g.gain.exponentialRampToValueAtTime(.0005,t+dur);
    s.connect(f); f.connect(g); g.connect(dest||this.master); s.start(t); s.stop(t+dur+.02); },
  sfx(n){ if(!this.ctx||!this.on)return; const T=this.ctx.currentTime;
    switch(n){
      case 'swing': this.noiseHit(.08,.06,2500); break;
      case 'hit': this.tone(220,.08,'square',.08,.5); this.noiseHit(.06,.08,1200); break;
      case 'crit': this.tone(440,.1,'square',.08,.5); this.tone(660,.12,'square',.06,.6,T+.04); break;
      case 'weak': this.tone(180,.09,'sawtooth',.06,.6); break;
      case 'kill': this.tone(330,.08,'square',.07,2); this.tone(500,.1,'triangle',.07,1.5,T+.06); break;
      case 'hurt': this.tone(160,.18,'sawtooth',.1,.4); break;
      case 'roll': this.noiseHit(.12,.05,600); break;
      case 'coin': this.tone(990,.06,'square',.05); this.tone(1320,.09,'square',.05,1,T+.05); break;
      case 'abs': this.tone(700+Math.random()*200,.05,'sine',.04,1.6); break;
      case 'pick': this.tone(520,.07,'triangle',.08); this.tone(780,.1,'triangle',.08,1,T+.07); break;
      case 'level': [523,659,784,1047].forEach((f,i)=>this.tone(f,.16,'square',.07,1,T+i*.09)); break;
      case 'evolve': [392,523,659,784,1047,1319].forEach((f,i)=>this.tone(f,.2,'triangle',.09,1,T+i*.08)); this.noiseHit(.6,.04,4000,T+.4); break;
      case 'break': this.noiseHit(.5,.15,300); this.tone(200,.5,'sawtooth',.08,.25); break;
      case 'shoot': this.tone(400,.12,'triangle',.05,.5); break;
      case 'charge': this.tone(300,.3,'sine',.05,3); break;
      case 'wave': this.tone(800,.25,'sawtooth',.05,.3); this.noiseHit(.2,.05,1500); break;
      case 'door': this.tone(120,.3,'square',.08,1.5); break;
      case 'key': [880,1175,1568].forEach((f,i)=>this.tone(f,.1,'square',.05,1,T+i*.06)); break;
      case 'menu': this.tone(660,.04,'square',.035); break;
      case 'heal': [440,554,659].forEach((f,i)=>this.tone(f,.14,'sine',.08,1,T+i*.06)); break;
      case 'boom': this.noiseHit(.4,.18,150); this.tone(90,.4,'sine',.15,.4); break;
      case 'warn': this.tone(880,.08,'square',.05); this.tone(880,.08,'square',.05,1,T+.15); break;
    } },
  // ----- Música chiptune -----
  SONGS:[
    // 0 pueblo
    {bpm:96,lead:[67,0,71,74,72,0,71,69,67,0,64,67,69,0,0,0, 67,0,71,74,76,0,74,72,71,0,69,71,67,0,0,0],bass:[43,43,50,50,45,45,52,52,48,48,55,55,50,50,50,50],wave:'triangle'},
    // 1 bosque
    {bpm:104,lead:[69,0,72,0,76,74,72,0,71,0,67,0,69,0,0,0, 69,0,72,0,77,76,74,0,72,0,71,72,69,0,0,0],bass:[45,45,52,52,41,41,48,48,43,43,50,50,45,45,52,52],wave:'square'},
    // 2 cripta
    {bpm:88,lead:[62,0,0,65,64,0,62,0,61,0,0,64,62,0,0,0, 62,0,0,65,69,0,67,65,64,0,65,64,62,0,0,0],bass:[38,38,45,45,37,37,44,44,34,34,41,41,38,38,45,45],wave:'triangle'},
    // 3 lago
    {bpm:96,lead:[64,0,67,71,0,69,67,0,64,0,62,64,0,0,0,0, 64,0,67,72,0,71,69,0,67,0,69,71,64,0,0,0],bass:[40,47,40,47,36,43,36,43,38,45,38,45,40,47,40,47],wave:'sine'},
    // 4 forja
    {bpm:120,lead:[57,57,0,60,0,57,63,62,0,60,57,0,55,0,57,0, 57,57,0,60,0,64,63,62,0,60,62,0,57,0,0,0],bass:[33,33,33,33,36,36,36,36,31,31,31,31,33,33,40,40],wave:'square'},
    // 5 torre
    {bpm:100,lead:[71,0,74,0,78,0,77,74,71,0,70,71,74,0,0,0, 71,0,74,0,79,78,77,74,73,0,74,73,71,0,0,0],bass:[47,47,54,54,43,43,50,50,45,45,52,52,47,47,54,54],wave:'square'},
    // 6 jefe
    {bpm:144,lead:[64,64,67,64,70,0,69,67,64,64,67,64,71,0,70,69, 64,64,67,64,72,0,71,70,69,67,66,67,64,0,0,0],bass:[40,40,52,40,40,52,40,52,38,38,50,38,39,39,51,39],wave:'square',drums:1}
  ],
  playSong(i){ this.want=i; if(!this.ctx)return; if(this.song===i&&this.timer)return; this.song=i; this.step=0; this.nextT=this.ctx.currentTime+.1;
    if(!this.timer) this.timer=setInterval(()=>this.tick(),60); },
  tick(){ if(!this.ctx||this.song<0)return; const s=this.SONGS[this.song]; const stepDur=60/s.bpm/2;
    while(this.nextT<this.ctx.currentTime+.25){ const i=this.step; const t=this.nextT;
      if(this.musicOn&&this.on){
        const n=s.lead[i%s.lead.length]; if(n) this.tone(440*Math.pow(2,(n-69)/12),stepDur*1.6,s.wave,.045,1,t,this.musicGain);
        if(i%2===0){const b=s.bass[(i/2|0)%s.bass.length]; if(b) this.tone(440*Math.pow(2,(b-69)/12),stepDur*1.8,'triangle',.08,1,t,this.musicGain);}
        if(s.drums){ if(i%4===0) this.tone(110,.1,'sine',.12,.3,t,this.musicGain); if(i%4===2) this.noiseHit(.05,.04,3000,t,this.musicGain);}
        else if(i%8===4) this.noiseHit(.03,.02,5000,t,this.musicGain);
      }
      this.nextT+=stepDur; this.step++; } },
  setMusic(on){ this.musicOn=on; if(this.musicGain) this.musicGain.gain.value=on?.55:0; }
};
