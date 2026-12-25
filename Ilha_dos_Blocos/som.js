/* Som da ilha, todo sintetizado: não há ficheiros de áudio nem vozes.
   criaSom() só começa a tocar depois de um clique (regra dos navegadores). */
export function criaSom(vol){
const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
const c=new AC(),sr=c.sampleRate,G=(v,d)=>{const g=c.createGain();g.gain.value=v;g.connect(d);return g},F=(t,f,q,d)=>{const x=c.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;x.connect(d);return x};
const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.connect(c.destination);
const geral=G(0,lim),amb=G(vol.amb,geral),mus=G(vol.mus,geral),efe=G(vol.efe,geral);
/* Eco de espaço aberto */
const eco=c.createConvolver();{const n=sr*2.6|0,b=c.createBuffer(2,n,sr);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}eco.buffer=b}eco.connect(geral);const ecoM=G(.5,eco),ecoE=G(.28,eco);
/* Ruídos de base: branco e castanho */
const buf=(castanho)=>{const n=sr*6|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0);let u=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(castanho){u=(u+.02*w)/1.02;d[i]=u*3.5}else d[i]=w}const m=sr*.05|0;for(let i=0;i<m;i++){const k=i/m;d[n-m+i]=d[n-m+i]*(1-k)+d[i]*k}return b},bB=buf(0),bC=buf(1);
const laco=(b,d,r=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=r;s.connect(d);s.start(0,Math.random()*4);return s};
const estop=(b,t,dur,d,r=1)=>{const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=r;s.connect(d);s.start(t,Math.random()*4,dur)};
const env=(p,t,a,v,r)=>{p.setValueAtTime(0.0001,t);p.linearRampToValueAtTime(v,t+a);p.exponentialRampToValueAtTime(.0001,t+a+r)};

/* Mar: corpo grave contínuo e ondas que rebentam */
const mar=G(.5,amb),marF=F('lowpass',420,.3,mar);laco(bC,marF);const ond=G(.0,amb),ondF=F('bandpass',900,.4,ond);laco(bB,ondF,.8);
/* Vento e chuva */
const ven=G(.05,amb),venF=F('bandpass',420,1.1,ven);laco(bB,venF,.6);const chu=G(0,amb);laco(bB,F('highpass',1800,.4,chu));
/* Grilos à noite */
const gri=G(0,amb);{const o=c.createOscillator(),m=c.createOscillator(),g=G(0,gri),k=G(.5,g.gain);o.frequency.value=4350;m.type='square';m.frequency.value=17;m.connect(k);o.connect(g);const l=c.createOscillator(),lg=G(.02,gri.gain);l.frequency.value=.7;l.connect(lg);o.start();m.start();l.start()}
/* Drone */
const dro=G(0,amb),droF=F('lowpass',900,1,dro);const droO=[182,185.5,364].map((f,i)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;const g=G(i===2?.18:.4,droF);o.connect(g);o.start();return o});

/* Gaivota: glissando nasal com harmónicos */
function gaivota(){const t=c.currentTime,p=c.createStereoPanner();p.pan.value=Math.random()*1.6-.8;const g=G(1,p);p.connect(amb);p.connect(ecoE);const n=2+Math.random()*4|0,v=.018+Math.random()*.03;for(let i=0;i<n;i++){const a=t+i*.34+Math.random()*.04,o=c.createOscillator(),e=G(0,F('bandpass',1900,1.6,g));o.type='sawtooth';o.frequency.setValueAtTime(760,a);o.frequency.exponentialRampToValueAtTime(1320-i*40,a+.07);o.frequency.exponentialRampToValueAtTime(700,a+.27);o.connect(e);env(e.gain,a,.03,v,.27);o.start(a);o.stop(a+.4)}}
const E={
 toque(){const t=c.currentTime,o=c.createOscillator(),g=G(0,efe);o.type='triangle';o.frequency.setValueAtTime(1450,t);o.frequency.exponentialRampToValueAtTime(720,t+.03);o.connect(g);env(g.gain,t,.002,.07,.05);o.start(t);o.stop(t+.08)},
 certo(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>nota(c.currentTime+i*.085,f,.16,efe,.6))},
 errado(){const t=c.currentTime;[196,185].forEach((f,i)=>{const o=c.createOscillator(),g=G(0,F('lowpass',700,.5,efe));o.type='triangle';o.frequency.value=f;o.connect(g);env(g.gain,t+i*.16,.02,.16,.3);o.start(t+i*.16);o.stop(t+i*.16+.4)})},
 radio(){const t=c.currentTime,g=G(0,F('bandpass',1700,1.2,efe));env(g.gain,t,.01,.12,.22);estop(bB,t,.26,g);[1180,1480].forEach((f,i)=>{const o=c.createOscillator(),h=G(0,efe);o.frequency.value=f;o.connect(h);env(h.gain,t+.05+i*.07,.004,.035,.07);o.start(t+.05+i*.07);o.stop(t+.25)})},
 trovao(){const t=c.currentTime+.12+Math.random()*.35,f=F('lowpass',900,.3,efe),g=G(0,f);g.connect(ecoE);f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(90,t+2.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1.1,t+.03);g.gain.exponentialRampToValueAtTime(.3,t+.5);g.gain.linearRampToValueAtTime(.42,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+3.4);estop(bC,t,3.5,g,1.3);const h=G(0,F('highpass',900,.4,efe));env(h.gain,t,.005,.16,.16);estop(bB,t,.2,h)},
 passo(k){const t=c.currentTime,[f,q,v,d]={madeira:[260,4,.42,.09],pedra:[900,1.6,.16,.05],areia:[1500,.5,.10,.13],terra:[520,.8,.17,.09]}[k]||[600,1,.15,.08],g=G(0,F('bandpass',f*(.88+Math.random()*.24),q,efe));env(g.gain,t,.006,v,d);estop(bB,t,d+.05,g)},
 salpico(){const t=c.currentTime,g=G(0,F('bandpass',1500,.6,amb));env(g.gain,t,.02,.10,.5);estop(bB,t,.6,g);const h=G(0,F('bandpass',1100,.6,amb));env(h.gain,t+1.6,.02,.13,.6);estop(bB,t+1.6,.7,h)},
 sirene(){const t=c.currentTime;[0,1.5].forEach(k=>[147,185].forEach(f=>{const o=c.createOscillator(),g=G(0,F('lowpass',620,.6,efe));o.type='sawtooth';o.frequency.value=f;o.connect(g);g.connect(ecoE);g.gain.setValueAtTime(.0001,t+k);g.gain.linearRampToValueAtTime(.10,t+k+.15);g.gain.setValueAtTime(.10,t+k+.9);g.gain.exponentialRampToValueAtTime(.0001,t+k+1.4);o.start(t+k);o.stop(t+k+1.5)}))},
 fogo(){for(let i=0;i<9;i++){const t=c.currentTime+i*1.6+Math.random()*.9,g=G(0,F('lowpass',500+Math.random()*500,.4,efe));g.connect(ecoE);env(g.gain,t,.006,.34,.8);estop(bC,t,.9,g,1.6);for(let k=0;k<7;k++){const a=t+.25+Math.random()*.7,h=G(0,F('highpass',3000,.5,efe));env(h.gain,a,.002,.03,.04);estop(bB,a,.05,h)}}},
 /* Obra: pancadas do material de cada construção e um assentar final */
 obra(i){const M='mmamcrpmrmmmammalpaa'[i]||'m',t=c.currentTime+.15,n=22;for(let k=0;k<n;k++){const a=t+(k/n)**.9*2.7+Math.random()*.05,v=.10+Math.random()*.13,p=c.createStereoPanner();p.pan.value=Math.random()*1.2-.6;p.connect(efe);p.connect(ecoE);
   if(M==='a'||M==='l'){for(const q of[1,2.76,5.4]){const o=c.createOscillator(),g=G(0,p);o.frequency.value=(420+Math.random()*380)*q;o.connect(g);env(g.gain,a,.001,v*.32/q,.32/q);o.start(a);o.stop(a+.5)}}
   else{const f=M==='m'||M==='c'?380+Math.random()*420:170+Math.random()*160,g=G(0,F('bandpass',f,M==='m'||M==='c'?5:2.2,p));env(g.gain,a,.001,v*5,M==='p'||M==='r'?.12:.07);estop(bB,a,.16,g)}}
  const a=t+2.95,o=c.createOscillator(),g=G(0,efe);g.connect(ecoE);o.frequency.setValueAtTime(115,a);o.frequency.exponentialRampToValueAtTime(42,a+.25);o.connect(g);env(g.gain,a,.004,.5,.4);o.start(a);o.stop(a+.5);setTimeout(E.certo,2500)}};
/* Corda dedilhada (Karplus-Strong), com timbre de guitarra */
const cordas={};function corda(f){const k=Math.round(f*10);if(cordas[k])return cordas[k];const n=sr*3|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),N=Math.round(sr/f),l=new Float32Array(N);let u=0;for(let i=0;i<N;i++){u=u*.45+(Math.random()*2-1)*.55;l[i]=u}let j=0;for(let i=0;i<n;i++){const a=l[j],e=l[(j+1)%N];d[i]=a;l[j]=(a+e)*.4982;j=(j+1)%N}return cordas[k]=b}
function nota(t,f,v,d,dur=2.8){const s=c.createBufferSource(),g=G(v,d);s.buffer=corda(f);s.connect(g);g.connect(ecoM);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.start(t);s.stop(t+dur+.05)}
function manto(t,fs,dur,v){fs.forEach((f,i)=>{for(const q of[-3,4]){const o=c.createOscillator(),g=G(0,F('lowpass',620,.4,mus));o.type=i?'triangle':'sine';o.frequency.value=f;o.detune.value=q;o.connect(g);g.connect(ecoM);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.4);g.gain.linearRampToValueAtTime(.0001,t+dur*1.15);o.start(t);o.stop(t+dur*1.2)}})}
/* Música: quatro acordes lentos em lá menor, dedilhado que varia; mais aberta no final */
const hz=m=>440*2**((m-69)/12),AC1=[[45,57,60,64,67,71],[41,57,60,65,67,72],[48,55,60,64,67,74],[43,55,59,62,67,69]],AC2=[[41,57,60,65,69,72],[43,59,62,67,71,74],[48,60,64,67,72,76],[45,60,64,69,72,76]];
let prox=0,comp=0,final=false,noite=0,te=0;
function musica(){const t=c.currentTime;if(prox<t)prox=t+.1;while(prox<t+1.2){const D=final?4.6:6.4,A=(final?AC2:AC1)[comp%4];manto(prox,[hz(A[0]),hz(A[2]),hz(A[3]-12)],D,final?.032:.021);nota(prox,hz(A[0]),.20,mus);const pad=[[1,3,4,5,3,4],[2,4,3,5],[1,2,4,3,5,4,2]][comp*7%3],p=D/8;pad.forEach((k,i)=>{if(final||Math.random()<.78)nota(prox+(i+.5)*p+Math.random()*.03,hz(A[k]+(final&&i%3===2?12:0)),.09+Math.random()*.06,mus)});prox+=D;comp++}}
let gv=c.currentTime+4,rit=0,onda=0,ligado=false;
const vai=(p,v,k=.25)=>p.setTargetAtTime(v,c.currentTime,k);
return{
 get ligado(){return ligado},
 liga(v){ligado=v;c.resume();vai(geral.gain,v?.9:0,.4);},
 volume(k,v){vol[k]=v;vai({amb,mus,efe}[k].gain,v)},
 efeito(n,i){if(ligado&&c.state==='running')try{E[n]?.(i)}catch(e){}},
 final(v){final=v;if(v){this.efeito('sirene');setTimeout(()=>this.efeito('fogo'),5200)}},
 passo(q){if(!ligado||c.state!=='running'||(rit+=q.dt)<.1)return;const dt=rit;rit=0;noite=q.noite;te=q.temporal;const alt=Math.max(0,q.cam.y),L=Math.hypot(q.cam.x,q.cam.z),perto=1/(1+alt*.055);onda+=dt*(te>.05?.32:.135);const s=Math.sin(onda*6.283),r=Math.max(0,s)**2.2;
  vai(mar.gain,(.20+.34*perto)*(1+te*1.4));vai(marF.frequency,300+240*perto+te*500);vai(ond.gain,(.012+.075*r)*perto*(1+te*2.4));vai(ondF.frequency,520+900*r);vai(ven.gain,.018+alt*.0011+te*.42+.012*Math.sin(q.t*.23));vai(venF.frequency,360+alt*5+te*380+130*Math.sin(q.t*.41));vai(chu.gain,te*.11);vai(gri.gain,noite>.5&&te<.05?.010*perto:0);
  const d=1/(1+(q.drone/7)**2);vai(dro.gain,.045*d*(q.obra?1.5:1));droO.forEach((o,i)=>vai(o.frequency,[182,185.5,364][i]*(1+Math.sin(q.t*1.7)*.02+(q.obra?.06:0))));
  if(c.currentTime>gv){gv=c.currentTime+7+Math.random()*14;if(noite<.4&&te<.05)gaivota()}musica()}}}
