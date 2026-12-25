'use strict';
// Cenas 3D: plataforma de lançamento, subida, separação, órbita e estação.
// Usa three.js (three.min.js). A Terra, o Sol e as estrelas vêm de terra.js.
const Cinema = (() => {
let T, R, tela, cam, camT, modo = '', t0 = 0, relogio = 0, raf = 0, ultimo = 0, opc = {}, L, O, calmo = false, visivel = true, pr = 1, prMin = 1, qual = 1, lento = 0, mudou = 0;
const GR = Math.PI / 180, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, ac = (a = 1, b = 0) => b + Math.random() * (a - b);
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* ---------- Texturas geradas ---------- */
function tela2d(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; }
function ruido() {
  const g = new Float32Array(65536).map(Math.random), n = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (r, s) => g[((s % p + p) % p) * 256 + (r % p + p) % p]; return mix(mix(q(i, j), q(i + 1, j), a), mix(q(i, j + 1), q(i + 1, j + 1), a), b); };
  return (x, y) => { let s = 0, a = .5, p = 4; for (let o = 0; o < 5; o++) { s += a * n(x * p, y * p, p); a *= .5; p *= 2; } return s; };
}
// Novelo de fumo: normal em RG, densidade em A.
function texFumo() {
  const N = 224, A = N * 2, d = new Uint8Array(A * A * 4);
  for (let q = 0; q < 4; q++) {
    const f = ruido(), h = new Float32Array(N * N), ox = q % 2 * N, oy = (q >> 1) * N, g = Array.from({ length: 13 }, (_, i) => { const a = ac(6.3), r = i ? ac(.52, .15) : 0; return [r * Math.cos(a), r * Math.sin(a), i ? ac(.42, .2) : .5]; });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * 2 - 1, v = y / N * 2 - 1, wx = (f(x / N * .7, y / N * .7) - .5) * .5, wy = (f(y / N * .7 + .3, x / N * .7) - .5) * .5; let m = 0; for (const [a, b, r] of g) { const k = 1 - ((u + wx - a) ** 2 + (v + wy - b) ** 2) / (r * r); if (k > 0) m = Math.max(m, Math.sqrt(k) * r + (.6 - Math.hypot(a, b)) * .5); } h[y * N + x] = Math.max(0, m * 1.35 + (f(x / N, y / N) - .5) * .62 * Math.min(1, m * 3)); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, e = 11, dx = (h[i - (x > 0)] - h[i + (x < N - 1)]) * e, dy = (h[i - (y > 0 ? N : 0)] - h[i + (y < N - 1 ? N : 0)]) * e, m = Math.hypot(dx, dy, 1), r = Math.hypot(x / N * 2 - 1, y / N * 2 - 1), j = ((y + oy) * A + x + ox) * 4; d[j] = 128 + 127 * dx / m; d[j + 1] = 128 + 127 * dy / m; d[j + 2] = 255 * lim(h[i]); d[j + 3] = 255 * suave(.02, .75, h[i]) * suave(1, .8, r); }
  }
  const t = new T.DataTexture(d, A, A); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// Ruído 3D que se repete, para esculpir as nuvens: R tem a forma, G tem o detalhe.
function tex3D() {
  const N = 64, d = new Uint8Array(N * N * N * 2), wor = F => { const p = new Float32Array(F * F * F * 3).map(Math.random), c = N / F, o = new Float32Array(N * N * N); for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const a = x / c, b = y / c, e = z / c, X = a | 0, Y = b | 0, Z = e | 0; let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const q = ((Z + k + F) % F * F * F + (Y + j + F) % F * F + (X + l + F) % F) * 3, u = X + l + p[q] - a, v = Y + j + p[q + 1] - b, w = Z + k + p[q + 2] - e, D = u * u + v * v + w * w; if (D < m) m = D; } o[i] = 1 - Math.min(1, Math.sqrt(m)); } return o; };
  const val = F => { const g = new Float32Array(F * F * F).map(Math.random), c = N / F, s = t => t * t * (3 - 2 * t); return (x, y, z) => { const a = x / c, b = y / c, e = z / c, X = a | 0, Y = b | 0, Z = e | 0, u = s(a - X), v = s(b - Y), w = s(e - Z), G = (i, j, k) => g[((Z + k) % F * F + (Y + j) % F) * F + (X + i) % F]; return mix(mix(mix(G(0, 0, 0), G(1, 0, 0), u), mix(G(0, 1, 0), G(1, 1, 0), u), v), mix(mix(G(0, 0, 1), G(1, 0, 1), u), mix(G(0, 1, 1), G(1, 1, 1), u), v), w); }; };
  const a = wor(4), b = wor(8), c = wor(16), p = val(4), q = val(8), r = val(16);
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { d[i * 2] = 255 * lim(.5 * (.56 * p(x, y, z) + .29 * q(x, y, z) + .15 * r(x, y, z)) + .5 * (.62 * a[i] + .38 * b[i])); d[i * 2 + 1] = 255 * lim(.6 * b[i] + .4 * c[i]); }
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RGFormat; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
/* ---------- Nuvens volumétricas ----------
   Cada raio atravessa a camada de nuvens e acumula luz. O cálculo faz-se em baixa resolução, porque a nuvem é difusa,
   e junta-se à cena: a parte longe fica atrás do foguetão, a parte perto fica à frente. */
function fazerNuvens(cena, sol) {
  const u = { n3: { value: tex3D() }, inv: { value: new T.Matrix4() }, olho: { value: V() }, sol: { value: V(sol.x, .2, sol.z).normalize() }, fogo: { value: V() }, fI: { value: 0 }, ini: { value: 0 }, fim: { value: 14000 }, passos: { value: 48 }, t: { value: 0 } };
  const mat = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp sampler3D;uniform sampler3D n3;uniform mat4 inv;uniform vec3 olho,sol,fogo;uniform float fI,ini,fim,passos,t;varying vec2 v;
const float B=430.,C=860.;
float den(vec3 p,bool fino){float h=(p.y-B)/(C-B);if(h<0.||h>1.)return 0.;p.x+=t*5.;float g=texture(n3,vec3(p.x*.00013,.37,p.z*.00013)).r;float cob=smoothstep(.36,.68,g+.2*smoothstep(500.,2600.,length(p.xz)));float b=texture(n3,p*vec3(.00052,.00085,.00052)).r;float pf=smoothstep(0.,.1,h)*smoothstep(1.,.3+.35*cob,h);float d=b*pf-(.66-.3*cob);if(d<=0.)return 0.;if(fino){float e=texture(n3,p*.0031+vec3(0.,t*.004,0.)).g*.65+texture(n3,p*.0092).g*.35;d-=(1.-e)*.17*(1.-.4*h);}return clamp(d*4.2,0.,1.);}
void main(){vec4 q=inv*vec4(v,1.,1.);vec3 d=normalize(q.xyz/q.w-olho);float a=ini,b=fim;if(abs(d.y)>1e-4){float x=(B-olho.y)/d.y,y=(C-olho.y)/d.y;a=max(a,min(x,y));b=min(b,max(x,y));if(d.y<0.)b=min(b,-olho.y/d.y);}else if(olho.y<B||olho.y>C)b=-1.;if(b<=a){gl_FragColor=vec4(0.);return;}b=min(b,a+5200.);
float ds=(b-a)/passos,s=a+ds*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float T=1.,c=dot(d,sol);vec3 L=vec3(0.);float fase=.75*(.5+1.2*pow(max(c,0.),6.))+1.5*pow(max(c,0.),28.);
for(int i=0;i<64;i++){if(float(i)>=passos||T<.015)break;vec3 p=olho+d*s;float r=den(p,true);if(r>0.){float k=0.;k+=den(p+sol*35.,true)*35.;k+=den(p+sol*110.,false)*80.;k+=den(p+sol*260.,false)*150.;float od=k*.019;float lu=exp(-od)*.75+exp(-od*.22)*.3;float po=1.-.55*exp(-r*7.);float h=(p.y-B)/(C-B);vec3 am=mix(vec3(.13,.12,.18),vec3(.27,.33,.5),h);vec3 co=am*(.55+.5*h)+vec3(1.75,.86,.5)*lu*fase*po;float df=length(p-fogo);co+=vec3(1.,.52,.22)*fI*exp(-df/85.)*2.2;float tr=exp(-r*ds*.024);float nv=1.-exp(-s*.00016);co=mix(co,mix(vec3(.17,.16,.23),vec3(1.05,.5,.27),pow(max(c,0.),3.)),nv);L+=T*(1.-tr)*co;T*=tr;}s+=ds;}
float al=(1.-T)*smoothstep(12500.,6000.,a);gl_FragColor=vec4(L*smoothstep(12500.,6000.,a),al);}` });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const c2 = new T.Scene(), m = new T.Mesh(g, mat); m.frustumCulled = false; c2.add(m);
  const camada = ordem => { const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { m: { value: rt.texture }, px: { value: new T.Vector2() } }, depthTest: false, depthWrite: false, transparent: ordem > 0, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D m;uniform vec2 px;varying vec2 v;void main(){vec4 c=texture2D(m,v)*.28;c+=(texture2D(m,v+px*vec2(.9,.4))+texture2D(m,v+px*vec2(-.4,.9))+texture2D(m,v+px*vec2(-.9,-.4))+texture2D(m,v+px*vec2(.4,-.9)))*.18;float a=c.a;gl_FragColor=vec4(c.rgb/max(a,.001),1.);${FIM}gl_FragColor=vec4(gl_FragColor.rgb*a,a);}` })); o.frustumCulled = false; o.renderOrder = ordem; cena.add(o); return { rt, o }; };
  const longe = camada(-8), perto = camada(8);
  return { u, desenhar(d) { const w = R.domElement.width, h = R.domElement.height, e = Math.min(1, Math.sqrt(230000 * qual / (w * h))); u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.olho.value.copy(cam.position); u.t.value = relogio;
    const dentro = cam.position.y > 330 && cam.position.y < 960; perto.o.visible = dentro;
    for (const [k, a, b, n] of dentro ? [[longe, d, 14000, 46], [perto, 0, d, 14]] : [[longe, 0, 14000, 46]]) { k.rt.setSize(Math.max(2, w * e | 0), Math.max(2, h * e | 0)); k.o.material.uniforms.px.value.set(1 / k.rt.width, 1 / k.rt.height); u.ini.value = a; u.fim.value = b; u.passos.value = Math.round(n * mix(.7, 1, qual)); R.setRenderTarget(k.rt); R.setClearColor(0, 0); R.clear(); R.render(c2, cam); } R.setRenderTarget(null); R.setClearColor(0, 1); } };
}
const GLRUIDO = `float hs(vec2 p){p=mod(p,4096.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const FIM = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

/* ---------- Partículas de fumo iluminadas ---------- */
let TF;
class Fumo {
  constructor(n, cena) {
    this.n = n; this.p = [];
    const q = new T.PlaneGeometry(2, 2), g = this.g = new T.InstancedBufferGeometry(); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
    for (const [k, s] of [['iP', 3], ['iD', 4], ['iS', 1]]) { const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); }
    this.u = { m: { value: TF }, fogo: { value: V() }, fI: { value: 0 }, fR: { value: 30 }, amb: { value: new T.Color(.3, .33, .4) }, luz: { value: new T.Color(.9, .5, .3) }, dir: { value: V(-.5, .3, -.6).normalize() }, perto: { value: 6 } };
    const mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 iP;attribute vec4 iD;attribute float iS;varying vec2 vU;varying vec4 vD;varying vec3 vW;varying float vZ,vR;void main(){float q=floor(fract(iD.x*0.+iS*7.31)*4.);vU=(uv*.98+.01+vec2(mod(q,2.),floor(q*.5)))*.5;vD=iD;vR=iD.y;float c=cos(iD.y),s=sin(iD.y);vec4 m=viewMatrix*vec4(iP,1.);vec2 o=position.xy*iD.x;m.xy+=vec2(o.x*c-o.y*s,o.x*s+o.y*c);vZ=-m.z;vW=iP;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform sampler2D m;uniform vec3 fogo,amb,luz,dir;uniform float fI,fR,perto;varying vec2 vU;varying vec4 vD;varying vec3 vW;varying float vZ,vR;void main(){vec4 t=texture2D(m,vU);float a=t.a*vD.z*smoothstep(perto*.3,perto*2.,vZ);if(a<.004)discard;vec2 n2=t.rg*2.-1.;float c=cos(vR),s=sin(vR);vec3 n=normalize(vec3(n2.x*c-n2.y*s,n2.x*s+n2.y*c,.55));n=normalize((vec4(n,0.)*viewMatrix).xyz);vec3 l=fogo-vW;float d=length(l);float f=fI*(.14+.86*max(0.,dot(n,l/d)))/(1.+pow(d/fR,2.2));vec3 cor=amb*(.62+.45*n.y)+luz*max(0.,dot(n,dir))*.8+vec3(1.,.47,.16)*f+vec3(1.,.55,.22)*vD.w;cor*=.72+.4*t.b;gl_FragColor=vec4(cor,a);${FIM}}` });
    this.o = new T.Mesh(g, mat); this.o.frustumCulled = false; this.o.renderOrder = 3; cena.add(this.o);
  }
  // p: posição, v: velocidade, r0/r1: raio inicial e final, vida, a: opacidade, q: calor, s: sustentação
  nova(p, v, r0, r1, vida, a = .6, q = 0, s = 0, atrito = .6) { if (this.p.length >= this.n) this.p.shift(); this.p.push({ p: p.clone(), v, r0, r1, vida, a, q, s, atrito, i: 0, rot: ac(6.3), sem: ac(), w: ac(.12, -.12) }); }
  passo(dt, c) {
    const P = this.p = this.p.filter(x => (x.i += dt) < x.vida);
    for (const x of P) { const k = Math.exp(-x.atrito * dt); x.v.multiplyScalar(k); x.v.y += x.s * dt; x.p.addScaledVector(x.v, dt); if (x.chao !== undefined && x.p.y < x.chao) { x.p.y = x.chao; x.v.y = Math.abs(x.v.y) * .1; } x.rot += x.w * dt; x.d = x.p.distanceToSquared(c.position); }
    P.sort((a, b) => b.d - a.d);
    const a = this.g.attributes.iP.array, d = this.g.attributes.iD.array, e = this.g.attributes.iS.array;
    P.forEach((x, i) => { const k = x.i / x.vida; x.p.toArray(a, i * 3); e[i] = x.sem; d[i * 4] = mix(x.r0, x.r1, 1 - Math.pow(1 - k, 2.2)); d[i * 4 + 1] = x.rot; d[i * 4 + 2] = x.a * suave(0, .06, k) * (1 - suave(.45, 1, k)); d[i * 4 + 3] = x.q * Math.exp(-x.i * 3.5); });
    this.g.instanceCount = P.length; this.g.attributes.iS.needsUpdate = this.g.attributes.iP.needsUpdate = this.g.attributes.iD.needsUpdate = true;
  }
}

/* ---------- Chama ---------- */
function chama(larg, comp) {
  const g = new T.PlaneGeometry(1, 1, 1, 1); g.translate(0, -.5, 0);
  const u = { t: { value: 0 }, f: { value: 0 }, e: { value: 0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, ...ECRA(), side: T.DoubleSide,
    vertexShader: 'varying vec2 vU;void main(){vU=vec2(uv.x*2.-1.,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,f,e;varying vec2 vU;${GLRUIDO}void main(){float v=vU.y,x=vU.x;float n=fb(vec2(x*5.,v*9.-t*9.)),n2=fb(vec2(x*11.+3.,v*20.-t*16.));float w=mix(.2+.16*sqrt(v)-.12*v*v,.1+.85*pow(v,.6),e);x+=(n-.5)*.22*v*(1.-e*.6);float r=abs(x)/w;float corpo=pow(max(0.,1.-r*r),mix(1.3,1.8,e));float fim=pow(1.-v,mix(1.3,2.6,e));float nuc=pow(max(0.,1.-r*1.9),1.4)*smoothstep(.6,.0,v);float cho=.75+.25*cos(v*62.-t*3.)*exp(-v*7.);float i=corpo*fim*(.55+.9*n2)*cho;vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.72,.32),smoothstep(.1,.8,i));c=c*i*4.+vec3(1.,.93,.8)*nuc*7.;vec3 az=(vec3(.35,.5,.9)*i*.55+vec3(1.,.8,.65)*nuc*2.);c=mix(c,az,e)*f*smoothstep(1.,.9,abs(vU.x));gl_FragColor=vec4(c,1.);${FIM}}` }));
  m.renderOrder = 5; m.frustumCulled = false; m.scale.set(larg, comp, 1); m.userData = u; return m;
}
const _a = [];
function virar(m, c) { const p = _a[0] || (_a[0] = V()); p.copy(c.position); m.parent.worldToLocal(p).sub(m.position); m.rotation.y = Math.atan2(p.x, p.z); }
// Mistura do tipo "ecrã": soma luz sem queimar as cores quando o fundo já é claro.
const ECRA = () => ({ blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor });
let TB;
function brilho(cor, s, op = 1) { TB = TB || tela2d(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,255,255,.55)'); r.addColorStop(.4, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }); const m = new T.Sprite(new T.SpriteMaterial({ map: TB, color: cor, ...ECRA(), transparent: true, depthWrite: false, opacity: op })); m.material.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace(/}\s*$/, 'gl_FragColor.rgb *= gl_FragColor.a; }'); }; m.scale.setScalar(s); m.renderOrder = 6; return m; }

/* ---------- Foguetão ---------- */
function foguetao() {
  const g = new T.Group(), pele = (letra, gelo) => tela2d(1024, 1024, (c, w, h) => {
    c.fillStyle = '#e4e5e2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(60,55,50,${ac(.035)})`; c.fillRect(ac(w), ac(h), ac(5, 1), ac(260, 20)); }
    c.strokeStyle = 'rgba(40,44,48,.38)'; c.lineWidth = 2; for (let y = 0; y <= h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.lineWidth = 1; for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.fillStyle = 'rgba(30,32,34,.5)'; for (let y = 8; y < h; y += 128) for (let x = 0; x < w; x += 16) c.fillRect(x, y, 2, 2);
    if (gelo) { const q = c.createLinearGradient(0, 0, 0, h * .45); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h * .45); const s = c.createLinearGradient(0, h, 0, h * .7); s.addColorStop(0, 'rgba(20,18,16,.75)'); s.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = s; c.fillRect(0, h * .7, w, h * .3); }
    if (letra) for (const x of [.12, .62]) { c.save(); c.translate(w * x, h * .5); c.scale(1, .42); c.rotate(-Math.PI / 2); c.fillStyle = '#16191b'; c.font = '600 105px "IBM Plex Sans",Arial'; c.textAlign = 'center'; c.scale(1, .42); c.fillText(letra, 0, 0); c.restore(); }
  });
  const branco = m => new T.MeshStandardMaterial({ map: m, roughness: .42, metalness: .08 }), preto = new T.MeshStandardMaterial({ color: '#17191b', roughness: .55, metalness: .3 }), metal = new T.MeshStandardMaterial({ color: '#6f6a64', roughness: .32, metalness: .9, side: T.DoubleSide });
  const cil = (r1, r2, h, y, m, p) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 48), m); o.position.y = y + h / 2; o.castShadow = true; p.add(o); return o; };
  const tubo = (r, h, y, p, x = 0, z = 0) => { const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new T.Vector2(r * (.32 + .68 * Math.sqrt(k)), -h * k)); } const o = new T.Mesh(new T.LatheGeometry(pts, 28), metal); o.position.set(x, y, z); p.add(o); };
  const s1 = new T.Group(), s2 = new T.Group(), topo = new T.Group(); g.add(s1, s2, topo);
  cil(2.6, 2.6, 38, 0, branco(pele('ÓRBITA', true)), s1); cil(2.62, 2.7, 1.4, -.2, preto, s1); cil(2.61, 2.61, 5, 38, preto, s1);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI / 4; tubo(.72, 1.7, 0, s1, i < 8 ? 1.75 * Math.cos(a) : 0, i < 8 ? 1.75 * Math.sin(a) : 0); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, o = new T.Mesh(new T.BoxGeometry(1.5, 1.7, .16), preto); o.position.set(3.2 * Math.cos(a), 40.5, 3.2 * Math.sin(a)); o.rotation.y = -a; s1.add(o); }
  const cond = new T.Mesh(new T.BoxGeometry(.4, 37, .35), preto); cond.position.set(0, 18.8, 2.65); s1.add(cond);
  cil(2.6, 2.6, 9, 43, branco(pele('', false)), s2); tubo(1.5, 3.2, 42.8, s2);
  const perfil = [[2.6, 0], [3.15, 1.4], [3.15, 8.4], [3.05, 9.8], [2.75, 11.3], [2.2, 12.8], [1.4, 14], [.6, 14.7], [0, 14.9]].map(p => new T.Vector2(...p)), mc = branco(pele('', false)); mc.side = T.DoubleSide;
  const coifa = [0, 1].map(i => { const o = new T.Mesh(new T.LatheGeometry(perfil, 32, i * Math.PI, Math.PI), mc); o.position.y = 52; topo.add(o); return o; });
  const nave = capsula(); nave.position.y = 55; topo.add(nave);
  const fogo = chama(17, 60), fogo2 = chama(60, 90); fogo.position.y = -1.6; fogo2.position.y = 39.8; s1.add(fogo); s2.add(fogo2); fogo2.userData.e.value = 1;
  return { g, s1, s2, coifa, nave, fogo, fogo2 };
}
function capsula() {
  const g = new T.Group(), b = new T.MeshStandardMaterial({ color: '#dfe0dc', roughness: .5, metalness: .15 }), p = new T.MeshStandardMaterial({ color: '#1b1e20', roughness: .4, metalness: .4 }), s = new T.MeshStandardMaterial({ map: celulas(), roughness: .35, metalness: .5, side: T.DoubleSide });
  const c = (r1, r2, h, y, m) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 36), m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); };
  c(1.95, 1.95, 2.6, -1.3, b); c(1.98, 1.98, .3, .1, p); c(.95, 1.95, 2.5, 1.5, b); c(.7, .7, .5, 3, p); c(.5, .9, .7, -2.9, p);
  for (const a of [.3, 1.2, 2.1]) { const j = new T.Mesh(new T.CircleGeometry(.24, 20), new T.MeshStandardMaterial({ color: '#0a0d10', emissive: '#ffd9a0', emissiveIntensity: .9 })); j.position.set(Math.sin(a) * 1.5, 1.45, Math.cos(a) * 1.5); j.lookAt(Math.sin(a) * 9, 4.4, Math.cos(a) * 9); g.add(j); }
  const asas = new T.Group(); g.add(asas); for (const d of [-1, 1]) { const o = new T.Mesh(new T.BoxGeometry(5.6, 1.9, .06), s); o.position.set(d * 4.9, -1.4, 0); o.castShadow = true; asas.add(o); }
  asas.scale.x = .01; asas.visible = false; g.userData.asas = asas; return g;
}
let TC; const celulas = () => TC || (TC = tela2d(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#15213e'); g.addColorStop(1, '#223258'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = `rgba(90,120,190,${ac(.16)})`; c.fillRect(x + 1, y + 1, 30, 30); } c.strokeStyle = '#a58a5c'; c.lineWidth = 1.6; for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }));

/* ---------- Cena da plataforma ---------- */
function fazerLancamento() {
  const s = new T.Scene(), sol = V(-.45, .035, -.9).normalize();
  const uc = { alt: { value: 0 }, sol: { value: sol } };
  const ceu = new T.Mesh(new T.SphereGeometry(9000, 48, 32), new T.ShaderMaterial({ uniforms: uc, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float alt;uniform vec3 sol;varying vec3 d;${GLRUIDO}void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(0.,dot(normalize(n.xz),normalize(sol.xz)));float k=mix(4.,11.,alt);vec3 z=mix(vec3(.018,.04,.1),vec3(.002,.004,.012),alt),b=mix(vec3(.1,.17,.3),vec3(.08,.2,.42),alt);vec3 q=mix(vec3(.28,.17,.17),vec3(1.5,.6,.2),pow(s,3.));vec3 c=mix(z,b,exp(-h*k))+q*exp(-h*mix(9.,22.,alt))*(.45+.55*s);vec2 ci=n.xz/(h+.09);ci=vec2(ci.x*.55+ci.y*.3,ci.y*1.5-ci.x*.5);ci+=(fb(ci*.8)-.5)*1.6;float nu=smoothstep(.44,.85,fb(ci*vec2(.9,2.6)))*smoothstep(.02,.14,h)*(1.-alt)*.42;c=mix(c,mix(vec3(.2,.21,.33),vec3(1.3,.62,.42),s*s*exp(-h*2.5)*.9+.12),nu);vec2 g=vec2(atan(n.x,n.z),n.y)*190.;float e=step(.9972,hs(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5));c+=e*smoothstep(.12,.55,h+alt*.4)*mix(.35,1.,alt);if(n.y<0.)c=mix(c,vec3(.05,.07,.11),min(1.,-n.y*3.));gl_FragColor=vec4(c,1.);${FIM}}` }));
  s.add(ceu);
  const ug = { fI: { value: 0 }, sol: uc.sol, neb: { value: 0 } };
  const chao = new T.Mesh(new T.CircleGeometry(8000, 64), new T.ShaderMaterial({ uniforms: ug, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `uniform float fI,neb;uniform vec3 sol;varying vec3 w;${GLRUIDO}void main(){float d=length(w.xz),dc=length(w-cameraPosition);vec3 v=normalize(w-cameraPosition);float n=fb(w.xz*.12),n2=fb(w.xz*.013);vec3 t=mix(vec3(.018,.022,.018),vec3(.04,.042,.036),n)*(.6+n2);float be=smoothstep(75.,60.,max(abs(w.x)*.75,abs(w.z)));vec3 con=vec3(.085,.088,.09)*(.7+.5*n);vec2 j=abs(fract(w.xz/12.)-.5);con*=1.-.35*smoothstep(.485,.495,max(j.x,j.y));t=mix(t,con,be);float co=smoothstep(-330.,-360.,w.z+60.*(n2-.5)+.12*abs(w.x));float on=mix(fb(vec2(w.x*.05,w.z*.42)),.5,smoothstep(500.,3000.,dc));float az=pow(max(0.,dot(normalize(v.xz),normalize(sol.xz))),6.);vec3 ag=mix(vec3(.035,.055,.1),vec3(.74,.36,.2),az*(.12+.75*on*on));t=mix(t,ag,co);t+=vec3(1.,.42,.13)*fI*(.25+.75*n)*(.9/(1.+pow(d/45.,2.4)));float fg=max(1.-exp(-dc*.00022),smoothstep(3500.,7600.,dc));t=mix(t,mix(vec3(.13,.13,.18),vec3(.72,.35,.22),az*.7),fg);gl_FragColor=vec4(t,1.);${FIM}}` }));
  chao.rotation.x = -Math.PI / 2; s.add(chao);
  s.add(new T.HemisphereLight('#7089b8', '#2a2320', .55)); const dl = new T.DirectionalLight('#ff9a5c', 1.6); dl.position.copy(sol).multiplyScalar(100).setY(18); s.add(dl);
  const foco = (x, y, z, i) => { const l = new T.DirectionalLight('#dfe8ff', i); l.position.set(x, y, z); l.target.position.set(0, 34, 0); s.add(l, l.target); return l; };
  const focos = [foco(70, 20, 90, 1.5), foco(-60, 14, 80, .6)];
  const lf = new T.PointLight('#ff8a3c', 0, 0, 1); s.add(lf);
  // Torre, mastros e plataforma
  const aco = new T.MeshStandardMaterial({ color: '#59605f', roughness: .7, metalness: .35 }), pecas = [], viga = (a, b, e) => pecas.push([a, b, e]);
  const X = -13, tw = 3.6, H = 78; for (const i of [-1, 1]) for (const k of [-1, 1]) viga(V(X + i * tw, 0, k * tw), V(X + i * tw, H, k * tw), .5);
  for (let y = 0; y < H; y += 6) for (let f = 0; f < 4; f++) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], a = q[f], b = q[(f + 1) % 4], A = V(X + a[0] * tw, y, a[1] * tw), B = V(X + b[0] * tw, y + 6, b[1] * tw), C = V(X + b[0] * tw, y, b[1] * tw), D = V(X + a[0] * tw, y + 6, a[1] * tw); viga(A, B, .2); viga(C, D, .2); viga(A, C, .28); }
  for (const y of [40, 47, 58]) { viga(V(X + tw, y, -1), V(-3.2, y, -.4), .55); viga(V(X + tw, y + 1.8, -1), V(-3.2, y + 1.2, -.4), .3); viga(V(X + tw, y, 1), V(-3.2, y, .4), .55); }
  for (const [x, z] of [[-48, -34], [44, -40], [2, -62]]) { viga(V(x, 0, z), V(x, 106, z), .9); viga(V(x, 0, z), V(x, 124, z), .3); }
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), aco, pecas.length), mt = new T.Matrix4(), qt = new T.Quaternion(), cima = V(0, 1, 0);
  pecas.forEach(([a, b, e], i) => { const d = b.clone().sub(a), l = d.length(); qt.setFromUnitVectors(cima, d.normalize()); mt.compose(a.clone().add(b).multiplyScalar(.5), qt, V(e, l, e)); im.setMatrixAt(i, mt); }); s.add(im);
  const bet = new T.MeshStandardMaterial({ color: '#6c6d69', roughness: .95 }), caixa = (w, h, d, x, y, z, m = bet) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); s.add(o); };
  caixa(9, 3.4, 15, -8.5, 1.7, 0); caixa(9, 3.4, 15, 8.5, 1.7, 0); caixa(26, .9, 3, 0, 3.6, 6); caixa(26, .9, 3, 0, 3.6, -6); caixa(16, 7, 10, 62, 3.5, -40); caixa(24, 11, 14, -86, 5.5, -46);
  const dep = new T.Mesh(new T.SphereGeometry(8, 32, 20), new T.MeshStandardMaterial({ color: '#c9ccc8', roughness: .5 })); dep.position.set(88, 11, -30); s.add(dep);
  const luzes = []; for (const [x, y, z, c, v] of [[X, H + 2, 0, '#ff3a26', 7], [-48, 125, -34, '#ff3a26', 6], [44, 125, -40, '#ff3a26', 6], [2, 125, -62, '#ff3a26', 6], [-30, 12, 26, '#dfe9ff', 15], [32, 12, 24, '#dfe9ff', 15], [62, 9, -34, '#ffd7a0', 8], [-80, 12, -38, '#ffd7a0', 8]]) { const b = brilho(c, v); b.position.set(x, y, z); b.renderOrder = 2; s.add(b); luzes.push(b); }
  for (let y = 10; y < H; y += 12) { const b = brilho('#ffe2b4', 3.4, .8); b.position.set(X + tw, y, tw); b.renderOrder = 2; s.add(b); }
  const f = foguetao(); f.nave.visible = false; s.add(f.g);
  const halo = brilho('#ff8b40', 1, 0), halo2 = brilho('#fff0d8', 1, 0); s.add(halo, halo2);
  const fumo = new Fumo(620, s), nuv = fazerNuvens(s, sol); ceu.renderOrder = -10; chao.renderOrder = -9;
  return { s, uc, ug, dl, focos, lf, luzes, f, halo, halo2, fumo, nuv, chao };
}

/* ---------- Estação ---------- */
const K = .12, px = x => (x - 490) * K, py = y => (250 - y) * K;
function fazerOrbita() {
  const s = new T.Scene(), terra = Terra.criar(T, R, brilho), est = new T.Group(); s.add(est);
  const amb = new T.Scene(); amb.add(new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;void main(){vec3 c=vec3(.004,.005,.008);c+=vec3(.14,.25,.42)*smoothstep(-.25,-.6,d.y);c+=vec3(.5,.65,.8)*exp(-pow((d.y+.4)*14.,2.));c+=vec3(9.,8.,7.)*pow(max(0.,dot(d,normalize(vec3(.62,.35,.5)))),180.);gl_FragColor=vec4(c,1.);}` })));
  const pm = new T.PMREMGenerator(R); s.environment = pm.fromScene(amb, .02).texture;
  const sol = new T.DirectionalLight('#ffffff', 4.2); sol.castShadow = true; const q = R.capabilities.isWebGL2 && innerWidth > 900 ? 2048 : 1024; sol.shadow.mapSize.set(q, q); Object.assign(sol.shadow.camera, { left: -62, right: 62, top: 45, bottom: -45, near: 10, far: 230 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; s.add(sol);
  const hem = new T.HemisphereLight('#000000', '#ffffff', 1), lua = new T.DirectionalLight('#b9cdf0', 0); lua.position.set(-40, 70, 50); const ench = new T.DirectionalLight('#dfe9f7', 0); s.add(sol.target, hem, lua, ench);
  const pele = tela2d(512, 512, (c, w, h) => { c.fillStyle = '#d6d7d2'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = `rgba(${ac() > .5 ? '255,255,255' : '70,72,70'},${ac(.16)})`; c.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } c.strokeStyle = 'rgba(40,44,46,.55)'; c.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } c.fillStyle = 'rgba(30,32,34,.6)'; for (let y = 6; y < h; y += 64) for (let x = 6; x < w; x += 13) c.fillRect(x, y, 2, 2); c.strokeStyle = '#b9995f'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, h); c.moveTo(405, 0); c.lineTo(405, h); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(40,42,44,.75)'; c.fillRect(ac(480), ac(480), ac(40, 12), ac(26, 8)); } });
  const partes = {}, anim = {};
  const novo = (id, pivo) => { const g = new T.Group(); g.position.copy(pivo); est.add(g); partes[id] = { g, mats: [], jan: [], e: 1, alvo: 1, c: pivo.clone(), r: 6 }; return partes[id]; };
  const mat = (p, o) => { const m = new T.MeshStandardMaterial(o); m.userData.c = m.color.clone(); if (p) p.mats.push(m); return m; };
  const malha = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // Treliça
  const tr = mat(null, { color: '#a4a8a6', roughness: .45, metalness: .6 }), v = [], X0 = px(88), X1 = px(892), h = 1.2, qd = [[h, h], [h, -h], [-h, -h], [-h, h]];
  qd.forEach(([y, z], i) => { v.push([V(X0, y, z), V(X1, y, z), .24]); const [y2, z2] = qd[(i + 1) % 4]; for (let x = X0; x < X1 - 1; x += 2.41) { v.push([V(x, y, z), V(x + 2.41, y2, z2), .11]); v.push([V(x, y, z), V(x, y2, z2), .15]); } });
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), tr, v.length), mt = new T.Matrix4(), qt = new T.Quaternion(); v.forEach(([a, b, e], i) => { const d = b.clone().sub(a), l = d.length(); qt.setFromUnitVectors(V(0, 1, 0), d.normalize()); mt.compose(a.clone().add(b).multiplyScalar(.5), qt, V(e, l, e)); im.setMatrixAt(i, mt); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; est.add(im);
  const ouro = mat(null, { color: '#a9834a', roughness: .3, metalness: .85 }); for (const x of [282, 402, 572, 712, 440, 610]) malha(est, new T.BoxGeometry(2.6, 1.3, 1.6), ouro, px(x), 1.9, .2);
  // Asas solares: dobram e desdobram a partir da treliça
  [120, 200, 780, 860].forEach((x, i) => { const p = novo('asa' + (i + 1), V(px(x), 0, 0)); p.r = 15; p.asa = []; const mc = mat(p, { map: celulas(), roughness: .28, metalness: .55, side: T.DoubleSide }), ms = mat(p, { color: '#b9bcba', roughness: .4, metalness: .7 }); malha(p.g, new T.CylinderGeometry(1.7, 1.7, 2.2, 28), ms).rotation.z = Math.PI / 2;
    for (const d of [1, -1]) { const a = new T.Group(); a.position.y = d * 2.2; a.scale.y = 1; p.g.add(a); p.asa.push(a); for (const k of [-1, 1]) malha(a, new T.BoxGeometry(3, 20.4, .07), mc, k * 1.95, d * 10.4, 0); malha(a, new T.CylinderGeometry(.17, .17, 20.6, 10), ms, 0, d * 10.3, 0); for (const y of [.1, 20.7]) malha(a, new T.BoxGeometry(7.2, .3, .35), ms, 0, d * y, 0); } });
  // Radiadores
  [316, 356, 628, 668].forEach((x, i) => { const p = novo('rad' + (i + 1), V(px(x), -1.5, 0)); p.r = 9; const m = mat(p, { color: '#dcdeda', roughness: .3, metalness: .25 }), l = mat(p, { color: '#7d8382', roughness: .5, metalness: .5 }), a = new T.Group(); p.g.add(a); p.asa = [a]; for (let k = 0; k < 6; k++) { malha(a, new T.BoxGeometry(3.7, 1.95, .14), m, 0, -1.2 - k * 2.05, 0); malha(a, new T.BoxGeometry(3.9, .1, .22), l, 0, -.2 - k * 2.05, 0); } });
  // Módulos pressurizados
  const modulo = (id, x, y, r, comp, eixo, z = 2.6) => {
    const p = novo(id, V(px(x), py(y), z)); p.r = Math.max(4.6, comp * .75); const m = mat(p, { map: pele.clone(), roughness: .5, metalness: .22 }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.repeat.set(2, Math.max(.5, comp / 9)); m.map.offset.set(ac(), ac()); m.map.needsUpdate = true;
    const an = mat(p, { color: '#8d9291', roughness: .35, metalness: .75 }), cor = new T.Group(); if (eixo === 'x') cor.rotation.z = Math.PI / 2; p.g.add(cor);
    malha(cor, new T.CylinderGeometry(r, r, comp - r * .7, 48), m); for (const d of [1, -1]) { malha(cor, new T.CylinderGeometry(d > 0 ? r * .62 : r, d > 0 ? r : r * .62, r * .36, 48), m, 0, d * (comp / 2 - r * .18), 0); malha(cor, new T.CylinderGeometry(r * .5, r * .5, .5, 32), an, 0, d * comp / 2, 0); malha(cor, new T.TorusGeometry(r * 1.01, .09, 8, 56), an, 0, d * (comp / 2 - r * .42), 0).rotation.x = Math.PI / 2; }
    for (const a of [.5, -.5, 2.1]) malha(cor, new T.BoxGeometry(.07, comp * .62, .07), an, Math.sin(a) * (r + .22), 0, Math.cos(a) * (r + .22));
    malha(cor, new T.BoxGeometry(.8, .9, .5), an, r * .72, comp * .16, r * .72);
    for (let i = 0; i < Math.max(2, Math.round(comp / 2)); i++) { const jm = new T.MeshStandardMaterial({ color: '#0b0d0f', emissive: '#ffd28a', emissiveIntensity: 2.4, roughness: .2 }); p.jan.push(jm); const y0 = (i + .5) / Math.max(2, Math.round(comp / 2)) * comp * .62 - comp * .31; const o = malha(cor, new T.CylinderGeometry(.24, .24, .12, 20), jm, 0, y0, r + .02); o.rotation.x = Math.PI / 2; const aro = malha(cor, new T.TorusGeometry(.29, .06, 8, 24), an, 0, y0, r + .05); aro.castShadow = false; }
    return p; };
  modulo('comando', 490, 248, 3, 8.6, 'y'); modulo('no', 490, 312, 2.6, 7, 'y'); modulo('habitacao', 490, 379, 3.2, 9.2, 'y'); modulo('camaradear', 490, 183, 2.4, 7.4, 'y'); modulo('doca', 490, 137, 1.7, 4.4, 'y'); modulo('servico', 490, 436, 1.8, 4.8, 'y');
  modulo('laboratorio', 433, 316, 2.3, 8.4, 'x', 2.6); modulo('culturas', 551, 316, 2.3, 9, 'x', 2.6); modulo('logistica', 440, 380, 1.9, 6.6, 'x', 2.6);
  { const p = novo('observatorio', V(px(490), py(470), 2.6)); p.r = 4.6; const m = mat(p, { color: '#c8cbc7', roughness: .45, metalness: .4 }), vd = new T.MeshStandardMaterial({ color: '#101a22', emissive: '#ffd28a', emissiveIntensity: 1.5, roughness: .08, metalness: .3 }); p.jan.push(vd); malha(p.g, new T.CylinderGeometry(1.5, 2.1, 1.8, 6), m); malha(p.g, new T.CylinderGeometry(1.95, 1.3, .7, 6), vd, 0, -1.2, 0); malha(p.g, new T.CylinderGeometry(1.35, 1.35, .15, 6), m, 0, -1.6, 0); }
  { const p = partes.servico, m = mat(p, { map: celulas(), roughness: .3, metalness: .5 }); for (const d of [-1, 1]) malha(p.g, new T.BoxGeometry(7, 2.1, .08), m, d * 6, 0, 0); malha(p.g, new T.CylinderGeometry(.1, .1, 10, 8), p.mats[1]).rotation.z = Math.PI / 2; }
  // Braço robótico
  { const p = novo('braco', V(px(430), 1.4, 1.2)); p.r = 9; const m = mat(p, { color: '#e4e5e0', roughness: .4, metalness: .2 }), j = mat(p, { color: '#4a5052', roughness: .4, metalness: .7 }); const seg = (pai, l) => { malha(pai, new T.SphereGeometry(.62, 24, 16), j); malha(pai, new T.CylinderGeometry(.3, .3, l, 20), m, 0, l / 2, 0); const n = new T.Group(); n.position.y = l; pai.add(n); return n; }; const a = new T.Group(); p.g.add(a); const b = seg(a, 7.5), c = seg(b, 7), d = seg(c, 1.6); malha(d, new T.BoxGeometry(.9, .5, .9), j); for (const k of [-1, 1]) malha(d, new T.BoxGeometry(.14, 1.1, .4), j, k * .4, .7, 0); anim.braco = [a, b, c]; p.c.set(px(385), 6, 2); }
  // Antena
  { const p = novo('antena', V(px(648), 1.2, 0)); p.r = 8; const m = mat(p, { color: '#e2e4e0', roughness: .45, metalness: .15, side: T.DoubleSide }), j = mat(p, { color: '#6a7071', roughness: .4, metalness: .7 }); malha(p.g, new T.CylinderGeometry(.35, .5, 4.6, 20), j, 0, 2.3, 0); const c = new T.Group(); c.position.y = 4.8; p.g.add(c); const pr = []; for (let i = 0; i <= 16; i++) { const r = i / 16 * 4.2; pr.push(new T.Vector2(r, r * r * .085)); } malha(c, new T.LatheGeometry(pr, 48), m, 0, .3, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094, o = malha(c, new T.CylinderGeometry(.05, .05, 4.4, 6), j, Math.cos(a) * 1.7, 2.2, Math.sin(a) * 1.7); o.rotation.set(-Math.sin(a) * .87, 0, Math.cos(a) * .87); } malha(c, new T.CylinderGeometry(.35, .2, .8, 16), j, 0, 3.5, 0); anim.prato = c; p.c.set(px(648), 6.5, 0); }
  // Luzes de navegação, cápsula e drone de inspeção
  const nav = [['#ff3322', X0 - .6, 0, 0], ['#33ff77', X1 + .6, 0, 0], ['#ffffff', 0, 19, 2.6], ['#ffffff', 0, -28, 2.6]].map(([c, x, y, z]) => { const b = brilho(c, 5); b.position.set(x, y, z); est.add(b); return b; });
  const nave = capsula(); nave.userData.asas.visible = true; nave.userData.asas.scale.x = 1; nave.rotation.x = Math.PI; nave.position.set(0, 21, 2.6); est.add(nave);
  const drone = new T.Group(); { const m = mat(null, { color: '#d9dbd6', roughness: .4, metalness: .3 }), k = mat(null, { color: '#22272a', roughness: .3, metalness: .5 }); malha(drone, new T.SphereGeometry(.55, 28, 20), m); malha(drone, new T.TorusGeometry(.57, .07, 8, 32), k); const o = malha(drone, new T.CylinderGeometry(.2, .24, .22, 20), k, 0, 0, .55); o.rotation.x = Math.PI / 2; const b = brilho('#cfe6ff', 1.7); b.position.z = .85; drone.add(b); const l = new T.SpotLight('#d9ebff', 0, 34, .42, .7, 0); l.position.z = .7; l.target.position.z = 8; drone.add(l, l.target); drone.userData.l = l; } est.add(drone);
  // Faíscas da avaria
  const nf = 90, fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(new Float32Array(nf * 3), 3)); fg.setAttribute('color', new T.BufferAttribute(new Float32Array(nf * 3), 3));
  const fai = new T.Points(fg, new T.PointsMaterial({ size: .32, map: TB, vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); fai.frustumCulled = false; fai.renderOrder = 7; est.add(fai);
  const clarao = brilho('#ffb27a', 1, 0), lfa = new T.PointLight('#ff9a50', 0, 16, 1); est.add(clarao, lfa);
  const f = foguetao(); f.g.visible = false; s.add(f.g); const halo = brilho('#ffd0a0', 1, 0); s.add(halo);
  const gas = new Fumo(220, s); gas.u.amb.value.setRGB(.25, .3, .38); gas.u.luz.value.setRGB(1.2, 1.1, 1); gas.u.dir.value.set(.6, .5, .6).normalize(); gas.u.perto.value = 1;
  const mats = new Set(); s.traverse(o => { if (o.material && o.material.isMeshStandardMaterial) mats.add(o.material); });
  return { s, est, terra, sol, hem, lua, ench, mats, partes, anim, nav, nave, drone, fai, fp: Array.from({ length: nf }, () => ({ v: V(), p: V(), i: 9, vida: 1 })), clarao, lfa, f, halo, gas, desl: V() };
}

/* ---------- Animação da estação ---------- */
let feitas = {}, foco = 'comando', focoFeito = false, impulso = 0, forcar = null;
const olhar = { p: null, a: null };
function animarEstacao(t, dt) {
  const { partes, anim } = O, k = 1 - Math.exp(-dt * 1.5);
  for (const id in partes) {
    const p = partes[id]; p.alvo = forcar && id in forcar ? forcar[id] : feitas[id] ? 1 : 0; const antes = p.e; p.e += (p.alvo - p.e) * k; if (Math.abs(p.alvo - p.e) < .002) p.e = p.alvo;
    const pisca = p.alvo > p.e + .03 && p.e > .05 ? (Math.sin(t * 47) > -.2 ? 1 : .15) : 1, falha = id === foco && !focoFeito && !forcar ? (Math.sin(t * 13) * Math.sin(t * 31.7) > .72 ? .8 : .06) : 0;
    if (p.e !== p.ult || falha || antes !== p.e) { p.mats.forEach(m => m.color.copy(m.userData.c).multiplyScalar(.8 + .2 * p.e)); p.ult = p.e; }
    p.jan.forEach(m => m.emissiveIntensity = 2.6 * Math.max(p.e * pisca, falha));
    if (p.asa) { const e = p.e < .5 ? 2 * p.e * p.e : 1 - Math.pow(-2 * p.e + 2, 2) / 2; p.asa.forEach(a => a.scale.y = mix(id[0] === 'a' ? .24 : .3, 1, e)); if (id[0] === 'a') p.g.rotation.y = .42 + Math.sin(t * .07) * .22 * p.e; }
  }
  const b = partes.braco.e; anim.braco[0].rotation.z = mix(-.15, .75 + Math.sin(t * .31) * .22, b); anim.braco[1].rotation.z = mix(1.9, .95 + Math.sin(t * .23 + 1) * .3, b); anim.braco[2].rotation.z = mix(1.2, .5 + Math.sin(t * .4) * .5, b); anim.braco[0].rotation.y = Math.sin(t * .17) * .35 * b;
  const a = partes.antena.e; anim.prato.rotation.set(mix(1.5, .5 + Math.sin(t * .19) * .12, a), mix(-1, t * .06, 1) * 0 + Math.sin(t * .13) * .5 * a, mix(1.1, -.45, a));
  O.nav.forEach((n, i) => { const f = (t * (i < 2 ? .8 : .55) + i * .23) % 1; n.material.opacity = f < .1 ? 1 : .1; });
  // Drone à volta do sistema avariado
  const c = O.partes[foco].c, r = Math.min(8, O.partes[foco].r * .62) + 1.6, d = O.drone, al = V(c.x + Math.cos(t * .33) * r, c.y + 1.4 + Math.sin(t * .5) * 1.6, c.z + 3.2 + Math.abs(Math.sin(t * .33)) * r * .6);
  if (d.position.lengthSq() === 0) d.position.copy(al); d.position.lerp(al, 1 - Math.exp(-dt * 1.1)); d.lookAt(est2mundo(c)); d.userData.l.intensity = focoFeito ? 1.5 : 7;
  // Faíscas
  const ativa = !focoFeito && !forcar, P = O.fai.geometry.attributes.position.array, C = O.fai.geometry.attributes.color.array, rx = O.partes[foco];
  if (ativa && Math.random() < dt * 1.5) impulso = 1; impulso *= Math.exp(-dt * 9);
  const org = V(c.x + Math.min(2, rx.r * .2), c.y + .6, c.z + (rx.jan.length ? 2.6 : .5)); let n = impulso > .5 ? 10 : 0;
  O.fp.forEach((f, i) => { f.i += dt; if (f.i > f.vida && n > 0) { n--; f.i = 0; f.vida = ac(1.3, .35); f.p.copy(org); f.v.set(ac(1, -1), ac(1, -1), ac(1, -.2)).normalize().multiplyScalar(ac(8, 2)); } const q = lim(1 - f.i / f.vida); f.p.addScaledVector(f.v, dt); f.p.toArray(P, i * 3); C[i * 3] = 3 * q; C[i * 3 + 1] = 1.7 * q * q; C[i * 3 + 2] = .7 * q * q * q; });
  O.fai.geometry.attributes.position.needsUpdate = O.fai.geometry.attributes.color.needsUpdate = true;
  O.clarao.position.copy(org); O.clarao.scale.setScalar(3 + 7 * impulso); O.clarao.material.opacity = impulso; O.lfa.position.copy(org); O.lfa.position.z += 1.4; O.lfa.intensity = impulso * 26;
}
const est2mundo = v => O.est.localToWorld(v.clone());
function camaraPara(p, a, dt, vel = 1.4) { if (!olhar.p) { olhar.p = p.clone(); olhar.a = a.clone(); } const k = dt ? 1 - Math.exp(-dt * vel) : 1; olhar.p.lerp(p, k); olhar.a.lerp(a, k); cam.position.copy(olhar.p); cam.lookAt(olhar.a); }
// Afasta a câmara em ecrãs estreitos, para o alvo caber.
const folga = () => Math.max(1, 1.25 / cam.aspect);

/* ---------- Desenho ---------- */
let fase = 150;
// Desenha a Terra e a cena. A luz da estação sai da posição real do Sol nesse ponto da órbita.
function desenharOrbita(t, dt, alt = 408) {
  const e = O.terra; fase += dt * e.porSegundo; const x = e.por(fase, alt), dia = lim(x.mu * 1.3 + .12), noite = 1 - suave(-.36, -.2, x.mu);
  O.sol.position.copy(x.sol).multiplyScalar(110); const m = Math.max(x.direto.x, x.direto.y, x.direto.z); O.sol.color.setRGB(x.direto.x, x.direto.y * .97, x.direto.z * .92); O.sol.intensity = 6.6; O.sol.castShadow = m > .01;
  O.hem.groundColor.setRGB(.62 * dia + .03, .72 * dia + .036, .86 * dia + .046); O.hem.color.setRGB(.13 * dia + .02, .135 * dia + .022, .145 * dia + .028); O.hem.intensity = 3.3; O.lua.intensity = 1.5 * noite;
  // Luz devolvida pelas nuvens e pelos painéis para o lado de quem vê: levanta as sombras sem as apagar
  O.ench.position.copy(cam.position).add(V(0, -30, 0)); O.ench.intensity = .2 + .55 * dia; const env = .1 + .9 * dia; if (Math.abs(env - (O.env || 0)) > .01) { O.env = env; O.mats.forEach(y => y.envMapIntensity = env * 1.25); }
  cam.updateMatrixWorld(); R.clear(); e.desenhar(cam, pr, qual < .7 ? 10 : 16); R.clearDepth(); R.render(O.s, cam);
}
const abanao = (t, f) => { cam.position.x += (Math.sin(t * 43) + Math.sin(t * 71.3)) * f; cam.position.y += (Math.sin(t * 57.1) + Math.sin(t * 37.7)) * f; cam.rotation.z += Math.sin(t * 49) * f * .004; };

const FASES = [
  [-10, 'controlo', 'Contagem final', 'Todos os sistemas prontos. Os depósitos libertam vapor frio.'], [-2.6, 'ignicao', 'Ignição', 'Os nove motores atingem a potência máxima antes de o foguetão ser solto.'], [.3, 'descolagem', 'Descolagem', 'Quinhentas toneladas deixam a plataforma.'],
  [9.6, 'maxq', 'Pressão dinâmica máxima', 'O ponto em que o ar mais castiga a estrutura.'], [20, 'meco', 'Corte dos motores principais', 'O combustível do primeiro andar acabou.'], [22.4, 'separacao', 'Separação do primeiro andar', 'Metade do foguetão fica para trás.'], [25.4, 'segundo', 'Ignição do segundo andar', 'Um só motor leva a nave até à velocidade orbital.'], [29, 'coifa', 'Separação da coifa', 'Já não há ar. A proteção da nave deixou de fazer falta.'],
  [35.6, 'orbita', 'Em órbita', 'A 408 km de altitude, dás uma volta à Terra a cada 92 minutos.'], [42, 'chegada', 'Aproximação à estação', 'Metade dos sistemas está às escuras. É aqui que entras.']];
let passoVoo = -1, contagem = 11, resolver = null, seg = 0, emi = 0;
const num = (n, c = 0) => n.toLocaleString('pt-PT', { minimumFractionDigits: c, maximumFractionDigits: c });

function reporLancamento() {
  const { f, fumo, nuv, uc, ug } = L; fumo.p = []; f.g.position.set(0, 4.6, 0); f.g.rotation.set(0, 0, 0); f.fogo.userData.f.value = 0; f.fogo2.userData.f.value = 0; uc.alt.value = 0; ug.fI.value = 0; L.vel = 0; L.pos = 0; L.chao.visible = true;
}
function quadroPlataforma(T0, dt, livre) {
  const { f, fumo, nuv, uc, ug, lf, halo, halo2, luzes, focos } = L, t = relogio, pot = livre ? 0 : suave(-2.7, -1, T0);
  const y = f.g.position;
  if (!livre && T0 > 0) { L.vel += dt * (3.6 + Math.min(T0, 14) * .42); const inc = suave(9, 19, T0) * .34; f.g.rotation.z = -inc; y.x += Math.sin(inc) * L.vel * dt; y.y += Math.cos(inc) * L.vel * dt; }
  const boca = f.g.localToWorld(V(0, -1.6, 0)), alt = y.y - 4.6;
  uc.alt.value = suave(120, 900, alt) * .8; f.fogo.userData.t.value = t; f.fogo.userData.f.value = pot * (.92 + .08 * Math.sin(t * 60)); const la = mix(.35, 1, suave(4, 60, alt)); f.fogo.scale.set(17 * (1 + uc.alt.value * .7), 62 * la * (1 + uc.alt.value * .4), 1); virar(f.fogo, cam);
  lf.position.copy(boca).add(V(0, -5, 6)); lf.intensity = pot * (100 + 14 * Math.sin(t * 51)); ug.fI.value = pot * .8 / (1 + alt / 60);
  halo.position.copy(boca).add(V(0, -8, 0)); halo.scale.setScalar(120 * pot + .01); halo.material.opacity = .6 * pot; halo2.position.copy(boca).add(V(0, -4, 0)); halo2.scale.setScalar(34 * pot + .01); halo2.material.opacity = .85 * pot;
  luzes.forEach((b, i) => { if (i < 4) b.material.opacity = Math.sin(t * 2.6 + i) > 0 ? 1 : .15; }); focos[0].intensity = mix(1.5, .8, suave(30, 160, alt)); focos[1].intensity = .6 * (1 - suave(30, 160, alt));
  // Vapor, nuvem de ignição e rasto
  emi += dt * mix(.6, 1, qual);
  while (emi > 0) {
    if (pot < .1) { emi -= .06; const h = Math.random() < .6 ? 42 + ac(1.5) : 5, l = Math.random() < .5 ? 1 : -1; fumo.nova(V(l * 2.8, h, ac(2, -1)), V(l * ac(3.2, 1) + 1.4, -ac(1.2, .2), ac(1.2, -.4)), .7, ac(6, 3), ac(5, 2.6), .3, 0, .06, .5); }
    else if (alt < 90) { emi -= .0115; const l = Math.random() < .5 ? 1 : -1, fr = Math.random() < .35; const p = V(l * ac(8, 3), ac(5, 1), ac(6, -6)); fumo.nova(p, fr ? V(ac(26, -26), ac(5, 1), ac(40, 10)) : V(l * ac(62, 24), ac(9, 1), ac(17, -17)), ac(6, 3.5), ac(44, 22), ac(13, 6.5), .82, .7 * pot, .9, .62); fumo.p[fumo.p.length - 1].chao = 2; if (alt > 12 && Math.random() < .5) fumo.nova(boca.clone().add(V(ac(2, -2), -34, ac(2, -2))), V(ac(5, -5), -22, ac(5, -5)), 5, ac(20, 11), ac(7, 4), .6, .5, .5, .9); }
    else { emi -= .02; fumo.nova(boca.clone().add(V(ac(2, -2) - 9 * Math.sin(-f.g.rotation.z), -44 * (1 + uc.alt.value * .3) - ac(L.vel * .03), ac(2, -2))), V(ac(5, -5), -ac(16, 4), ac(5, -5)), 6, ac(26, 15), ac(6, 3.5), .6, .42, 0, .7); }
  }
  fumo.u.fogo.value.copy(boca).y -= 7; fumo.u.fI.value = pot * 3.6; fumo.u.fR.value = 36;
  // Planos de câmara
  cam.fov = 38; const F = folga(), P = f.g.position; let p, a, ab = 0;
  if (livre) { const k = t * .05; p = V((96 + Math.sin(k) * 26) * Math.sqrt(F), 9 + Math.sin(k * .7) * 3, 128 * Math.sqrt(F)); a = cam.aspect > 1.2 ? V(-34, 38, 0) : V(0, 14, 0); }
  else if (T0 < -6.2) { const k = (T0 + 10) / 4; p = V(26 - k * 7, 44 + k * 8, 40 * F); a = V(0, 47 + k * 5, 0); }
  else if (T0 < -2.8) { const k = (T0 + 6.2) / 3.4; p = V((74 - k * 8) * F, 5 + k * 2, (120 - k * 12) * F); a = V(0, 36, 0); }
  else if (T0 < 2.2) { const k = (T0 + 2.8) / 5; p = V(56 + k * 9, 10 + k * 3, (76 + k * 12) * F); a = V(0, 13 + k * 10 + Math.max(0, alt) * .7, 0); ab = .2 * pot; }
  else if (T0 < 8.4) { p = V(120, 5, 190 * Math.sqrt(F)); a = V(P.x, P.y + 26, 0); cam.fov = 44; ab = .3; }
  else { const k = suave(8.4, 17, T0); p = V(P.x + mix(64, 96, k), P.y + mix(-34, 26, k), mix(112, 136, k) * F); a = V(P.x - 2, P.y + mix(20, 30, k), 0); ab = .16; }
  cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(a); if (ab && !calmo) abanao(t, ab); cam.updateProjectionMatrix();
  fumo.passo(dt, cam); nuv.u.fogo.value.copy(boca); nuv.u.fI.value = pot; cam.updateMatrixWorld();
  nuv.desenhar(cam.position.distanceTo(P) + 8); R.clear(); R.render(L.s, cam);
}
function reporAlto() { fase = 188; const { f, gas } = O; f.g.visible = true; O.est.visible = false; gas.p = []; f.s1.position.set(0, 0, 0); f.s1.rotation.set(0, 0, 0); f.s1.visible = true; f.coifa.forEach(c => { c.position.set(0, 52, 0); c.rotation.set(0, 0, 0); c.visible = true; }); f.g.rotation.set(0, 0, -72 * GR); f.nave.userData.asas.visible = false; O.sol.shadow.camera.left = -62; }
function quadroAlto(T0, dt) {
  const { f, gas, halo } = O, t = relogio, m1 = 1 - suave(20, 20.5, T0), m2 = suave(25.2, 25.7, T0) * (1 - suave(34.4, 34.7, T0)), g = f.g;
  g.position.set(0, 0, 0); const eixo = (x, y, z = 0) => g.localToWorld(V(x, y, z));
  f.fogo.userData.t.value = f.fogo2.userData.t.value = t; f.fogo.userData.e.value = .85; f.fogo.userData.f.value = m1 * .34; f.fogo.scale.set(74, 130, 1); f.fogo2.userData.f.value = m2 * 1.3; f.fogo2.scale.set(74, 100, 1); virar(f.fogo, cam); virar(f.fogo2, cam);
  const s = Math.max(0, T0 - 22.4); f.s1.position.y = -(s * 2.4 + s * s * 1.5 * (T0 > 25.3 ? 1.5 : 1)); f.s1.rotation.z = s * s * .006; f.s1.rotation.x = s * s * .004; f.s1.visible = s < 11;
  const c = Math.max(0, T0 - 29); f.coifa.forEach((o, i) => { const d = i ? -1 : 1; o.position.set(d * (c * 3 + c * c * .7), 52 - c * c * 1.4, 0); o.rotation.z = -d * c * .35; o.visible = c < 9; });
  if (T0 > 22.3 && T0 < 23.1) for (let i = 0; i < 4; i++) { const a = ac(6.3); gas.nova(eixo(2.6 * Math.cos(a), 43, 2.6 * Math.sin(a)), V(ac(9, -9), ac(9, -9), ac(9, -9)), .6, ac(6, 3), ac(1.8, .8), .5, 0, 0, .3); }
  if (T0 > 29 && T0 < 29.5) for (let i = 0; i < 4; i++) gas.nova(eixo(ac(3, -3), ac(64, 53), ac(3, -3)), V(ac(7, -7), ac(7, -7), ac(7, -7)), .5, ac(4, 2), ac(1.4, .7), .4, 0, 0, .3);
  if (T0 > 23.5 && T0 < 27 && Math.random() < dt * 8) gas.nova(f.s1.localToWorld(V(2.7, 40, 0)), V(3, 7, ac(3, -3)), .3, 4, .8, .5, 0, 0, .1);
  const b = m1 > .02 ? eixo(0, -3) : eixo(0, 39); halo.position.copy(b); halo.scale.setScalar(20 * Math.max(m1, m2 * .8) + .01); halo.material.opacity = .8 * Math.max(m1, m2);
  cam.fov = 40; cam.up.set(0, 1, 0); const F = folga(); let p, a;
  if (T0 < 22) { const k = suave(17, 22, T0); p = V(mix(70, 48, k), mix(34, 26, k), mix(80, 62, k) * F); a = eixo(0, mix(16, 36, k)); }
  else if (T0 < 28.4) { const k = suave(22, 28, T0); p = V(mix(20, 66, k), mix(20, 23, k), mix(52, 40, k) * F); a = eixo(0, mix(38, 26, k)); }
  else { const k = suave(28.4, 35, T0); p = V(mix(82, 90, k), mix(27, 36, k), mix(36, 48, k) * F); a = eixo(0, mix(54, 46, k)); }
  cam.position.copy(p); cam.lookAt(a); if (!calmo) abanao(t, .035 * Math.max(m1, m2)); cam.updateProjectionMatrix(); gas.passo(dt, cam); O.halo.visible = true; desenharOrbita(t, dt, mix(48, 408, Math.pow(suave(16, 35, T0), .9)));
}
function reporChegada() { fase = 194; O.f.g.visible = false; O.halo.visible = false; O.est.visible = true; O.gas.p = []; olhar.p = null; forcar = null; O.nave.userData.asas.scale.x = 1; }
function quadroChegada(T0, dt) {
  const k = suave(35, 52, T0), n = O.nave, t = relogio; animarEstacao(t, dt);
  n.position.set(mix(34, 0, k), mix(66, 21.6, k), mix(74, 2.6, Math.pow(k, .9))); n.rotation.set(Math.PI + (1 - k) * .75, 0, (1 - k) * -.4);
  if (Math.random() < dt * 5 && k < .97) { const d = Math.random() < .5 ? 1 : -1; O.gas.nova(n.localToWorld(V(d * 2, -.6, 0)), V(d * 5, ac(1, -1), ac(1, -1)), .15, 1, .55, .3, 0, 0, .1); }
  cam.fov = 40; cam.up.set(0, 1, 0); const F = folga(), q = suave(35, 50, T0), p = T0 < 42 ? V(n.position.x + mix(10, 14, q), n.position.y + 9, n.position.z + 23 * F) : V(mix(-10, -58, suave(42, 52, T0)), mix(38, 24, suave(42, 52, T0)), mix(84, 78, suave(42, 52, T0)) * F), a = T0 < 42 ? n.position.clone().lerp(V(), .16).add(V(0, 1, 0)) : V(0, 1, 0);
  cam.position.copy(p); cam.lookAt(a); cam.updateProjectionMatrix(); O.gas.passo(dt, cam); desenharOrbita(t, dt);
}
function quadroLancamento(dt) {
  const T0 = seg += dt, S = opc;
  while (passoVoo + 1 < FASES.length && T0 >= FASES[passoVoo + 1][0]) { const x = FASES[++passoVoo]; S.fase && S.fase(x[2], x[3], x[1]); }
  const n = Math.ceil(-T0); if (n < contagem && n >= 0 && T0 < .2) { contagem = n; S.contagem && S.contagem(n); }
  const nova = T0 < 17 ? 0 : T0 < 35.2 ? 1 : 2; if (nova !== S.acto) { S.acto = nova; [reporLancamento, reporAlto, reporChegada][nova](); if (!nova) L.f.nave.visible = false; }
  [quadroPlataforma, quadroAlto, quadroChegada][nova](T0, dt);
  let al, ve; if (T0 < 0) al = ve = 0; else if (T0 < 17) { al = .0088 * Math.pow(T0, 2.6); ve = 62 * Math.pow(T0, 1.45); } else if (T0 < 35.2) { const k = (T0 - 17) / 18.2; al = mix(13.9, 408, Math.pow(k, .8)); ve = mix(3770, 27600, Math.pow(k, 1.5)); } else { al = 408; ve = 27600; }
  const m = Math.abs(T0), tx = (T0 < 0 ? 'T−' : 'T+') + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  S.telemetria && S.telemetria(tx, num(al, al < 100 ? 1 : 0) + ' km', num(Math.round(ve / 10) * 10) + ' km/h');
  const motor = T0 < -2.7 ? 0 : T0 < 17 ? suave(-2.7, -1, T0) * mix(1, .55, suave(8, 17, T0)) : T0 < 20.3 ? .4 : T0 > 25.3 && T0 < 34.5 ? .22 : 0; S.motor && S.motor(motor);
  S.preto && S.preto(Math.max(suave(-9.2, -10, T0), 1 - suave(0, .35, Math.abs(T0 - 17)), 1 - suave(0, .5, Math.abs(T0 - 35.2)), suave(51.4, 52.6, T0)));
  if (T0 > 53 && resolver) { const r = resolver; resolver = null; modo = ''; r(); }
}
function quadroMissao(dt) {
  const t = relogio, p = O.partes[foco], F = folga(); O.est.visible = true; O.f.g.visible = O.halo.visible = false; O.nave.position.set(0, 21.6, 2.6); O.nave.rotation.set(Math.PI, 0, 0);
  animarEstacao(t, dt); const c = est2mundo(p.c), lado = p.c.x > 8 ? -1 : 1, ls = O.terra.estado.sol, an = (O.terra.estado.mu > -.3 ? lim(Math.atan2(ls.x, ls.z) + 1.1, 0, 2.2) - 1.1 : lado * .5) * .8 + Math.sin(t * .09) * .2, d = (p.r * 2.1 + 12) * F * (focoFeito ? 1.35 : 1);
  cam.fov = 40; cam.up.set(0, 1, 0); const a = c.clone().add(V(0, -p.r * .12, 0)); camaraPara(V(c.x + Math.sin(an) * d, c.y + d * (.3 + .05 * Math.sin(t * .13)), c.z + Math.cos(an) * d), a, dt); cam.updateProjectionMatrix(); O.gas.passo(dt, cam); desenharOrbita(t, dt);
  if (opc.marca) { const v = c.project(cam), w = tela.clientWidth, h = tela.clientHeight, f = Math.tan(20 * GR), r = lim(p.r * .62 / (d * f) * h / 2, 34, h * .36); opc.marca(lim((v.x + 1) / 2 * w, 20, w - 20), lim((1 - v.y) / 2 * h, 20, h - 20), r); }
}
function quadroBriefing(dt) {
  const t = relogio, s = t - t0, l = opc.lang, P = O.partes, F = folga(); O.est.visible = true; O.f.g.visible = O.halo.visible = false; O.nave.position.set(0, 21.6, 2.6); O.nave.rotation.set(Math.PI, 0, 0);
  let a, p; const larg = cam.aspect > 1.1;
  if (l === 'html') { const k = suave(1, 10, s), c = P.culturas; c.g.position.x = c.c.x + (1 - k) * 30; c.g.position.y = c.c.y - (1 - k) * 5; c.g.rotation.x = (1 - k) * 1.4; forcar = { comando: 1, no: 1, habitacao: suave(9, 10, s), laboratorio: suave(10, 11, s), camaradear: suave(11, 12, s), doca: 1, culturas: s > 11 ? 1 : .25 }; if (k < .98 && k > 0 && Math.random() < dt * 7) O.gas.nova(est2mundo(c.g.position.clone().add(V(5, ac(1, -1), 0))), V(ac(4, 2), ac(2, -2), ac(2, -2)), .3, 2.6, .9, .35, 0, 0, .1); a = V(larg ? -7 : 6, -6, 0); p = V(18 + Math.sin(s * .08) * 9, 7, 44 * F); }
  else if (l === 'css') { forcar = {}; [2, 3, 1, 4].forEach((n, i) => { forcar['asa' + n] = s > 1 + i * 1.7 ? 1 : 0; forcar['rad' + n] = s > 8 + i ? 1 : 0; }); ['comando', 'no', 'habitacao', 'laboratorio', 'culturas', 'camaradear', 'doca'].forEach(x => forcar[x] = 1); a = V(larg ? -16 : 0, 0, 0); p = V(34 + Math.sin(s * .07) * 14, 24, 86 * F); }
  else { forcar = {}; for (const x in P) forcar[x] = 1; forcar.antena = s > 1.5 ? 1 : 0; forcar.braco = s > 4 ? 1 : 0; a = V(larg ? 3 : 14, 4, 0); p = V(34 + Math.sin(s * .09) * 8, 19, 40 * F); }
  animarEstacao(t, dt); if (l === 'html') P.culturas.g.updateMatrixWorld(); O.clarao.material.opacity = 0; O.drone.visible = false;
  cam.fov = 40; cam.up.set(0, 1, 0); cam.position.copy(p); cam.lookAt(a); cam.updateProjectionMatrix(); O.gas.passo(dt, cam); desenharOrbita(t, dt);
}

function passo(dt) {
  relogio += dt;
  if (modo === 'abertura') quadroPlataforma(-99, dt, true); else if (modo === 'lancar') quadroLancamento(dt); else if (modo === 'missao') quadroMissao(dt); else if (modo === 'briefing') quadroBriefing(dt);
}
function ciclo(a) {
  raf = requestAnimationFrame(ciclo); if (!modo || !visivel || document.hidden || Cinema.manual) { ultimo = a; return; }
  const dt = (a - ultimo) / 1000; if (modo === 'missao' && dt < .03) return; ultimo = a;
  // Se o dispositivo não acompanhar, corta primeiro nas nuvens e no fumo. A nitidez nunca desce abaixo de prMin.
  mudou += dt; if (mudou > 2.5 && dt > .05 && dt < .3) { if (++lento > 24) { lento = 0; mudou = 0; if (qual > .55) qual -= .2; else if (pr > prMin) { pr = Math.max(prMin, pr - .25); medir(); } } } else lento = Math.max(0, lento - .5);
  if (calmo && modo !== 'lancar') { if (opc.feito) return; opc.feito = true; for (let i = 0; i < 40; i++) relogio += 0, animarSeguro(.2); passo(.001); return; }
  passo(Math.min(dt, .1));
}
const animarSeguro = d => { if (modo === 'missao') animarEstacao(relogio, d); };
function medir() { if (!tela) return; const w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (opc) opc.feito = false; }
let obs, ver;
function em(e) { if (tela === e) return; tela = e; e.append(R.domElement); obs.disconnect(); obs.observe(e); ver.disconnect(); ver.observe(e); visivel = true; medir(); }
const entrarModo = (m, o = {}) => { modo = m; mudou = 0; lento = 0; opc = o; t0 = relogio; O.drone.visible = true; O.partes.culturas.g.position.copy(O.partes.culturas.c); O.partes.culturas.g.rotation.x = 0; O.gas.p = []; O.f.g.visible = false; };

return {
  manual: false,
  async preparar(e) {
    if (!window.THREE) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = ok; s.onerror = () => ko(new Error('three.min.js')); document.head.append(s); });
    T = window.THREE; calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); R.autoClear = false; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; const dpr = devicePixelRatio || 1; pr = Math.min(dpr, 2); prMin = Math.min(dpr, 1.5); qual = innerWidth < 700 ? .8 : 1;
    R.domElement.setAttribute('aria-hidden', 'true'); cam = new T.PerspectiveCamera(40, 1, .5, 20000);
    obs = new ResizeObserver(medir); ver = new IntersectionObserver(x => { visivel = x[x.length - 1].isIntersecting; });
    TF = texFumo(); brilho('#fff', 1); em(e); L = fazerLancamento(); await new Promise(r => setTimeout(r)); O = fazerOrbita(); reporLancamento(); raf = requestAnimationFrame(ciclo);
  },
  em, passo: (dt, n = 1) => { while (n--) passo(dt); }, texturas: () => O.terra.pronto, ir: f => { fase = f; }, get tempo() { return seg; },
  abertura() { reporLancamento(); entrarModo('abertura'); },
  lancar(o) { return new Promise(r => { resolver = r; seg = -10; passoVoo = -1; contagem = 11; entrarModo('lancar', { ...o, acto: -1 }); }); },
  briefing(l) { fase = { html: 137, css: 151, js: 219 }[l]; olhar.p = null; entrarModo('briefing', { lang: l }); for (const k in O.partes) O.partes[k].e = 0; },
  get onde() { return O.terra.estado; },
  missao(parte, prontas, marca, f = 150) { if (parte !== foco || modo !== 'missao') fase = f; const veio = modo !== 'missao'; if (veio) { olhar.p = null; entrarModo('missao', { marca }); for (const k in O.partes) O.partes[k].e = prontas[k] && k !== parte ? 1 : 0; } forcar = null; feitas = prontas; foco = parte; focoFeito = !!prontas[parte]; opc.feito = false; },
  irPara(t) { seg = t; },
  parar() { modo = ''; resolver = null; }
};
})();
