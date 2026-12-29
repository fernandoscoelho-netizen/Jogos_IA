/* Mundo 3D: junta tudo, trata da câmara, da qualidade e do ritmo de desenho. */
import * as T from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Base, lim, mix, suave } from './base.js';
import { terreno, margens, carris, edificios, candeeiros, arvores } from './cidade.js';
import { ponte, monumentos, horizonte } from './ponte.js';
import { eletrico, autocarro, rabelos, catenaria, Linha } from './veiculos.js';
import { Multidao, pessoa } from './gente.js';
import { Paineis, Enfeites, mobiliario, Baloes, Fogo } from './festa.js';
import * as X from './sitios.js';

const PERFIS = {
  alta: { lod: 1.4, dpr: 2, msaa: 4, brilho: 1, reflexo: 1024, aniso: 8, relevo: 60, arv: 420, folhas: 95, grupos: 99, passeios: 99, verGente: 130, baloes: 60, cada: 1 },
  media: { lod: 1, dpr: 1.5, msaa: 2, brilho: 1, reflexo: 640, aniso: 4, relevo: 34, arv: 300, folhas: 60, grupos: 12, passeios: 9, verGente: 80, baloes: 40, cada: 1 },
  baixa: { lod: .55, dpr: 1, msaa: 0, brilho: 0, reflexo: 320, aniso: 2, relevo: 18, arv: 200, folhas: 38, grupos: 6, passeios: 4, verGente: 50, baloes: 20, cada: 2 }
};
const CEU = `vec3 ceu(vec3 d,float t){float h=max(d.y,0.),o=pow(max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(-.93,0.,-.36))),0.),2.2);
  vec3 z=vec3(.018,.042,.115),m=vec3(.075,.135,.27),b=mix(vec3(.15,.20,.31),vec3(.95,.46,.20),o*.85);vec3 c=mix(m,z,smoothstep(.08,.75,h));c=mix(b,c,smoothstep(0.,mix(.16,.34,o),h));
  c+=vec3(.55,.18,.10)*o*exp(-pow((h-.10)*9.,2.))*.35;return c;}`;

export function criaMundo(canvas, rec, op = {}) {
  const perfil = PERFIS[op.qualidade] ? op.qualidade : 'media', q = { ...PERFIS[perfil] }, R = new T.WebGLRenderer({ canvas, antialias: !q.brilho, powerPreference: 'high-performance' }), S = new Base(rec.json('mundo'), rec, q);
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; q.aniso = Math.min(q.aniso, R.capabilities.getMaxAnisotropy());
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .12, 2600); cam.layers.enable(1); S.escalaPt = { value: 700 }; cena.fog = new T.FogExp2(0x24344f, .00062);
  const passos = op.passos || (() => { });
  /* distância ao percurso: decide o pormenor e a densidade de cada sítio */
  const L = S.D.linha, cor = []; for (let i = 0; i < L.length; i += 12) cor.push(L[i], L[i + 2]); X.PEDONAL.forEach(p => cor.push(...p));
  S.corredor = (x, z) => { let d = 1e9; for (let i = 0; i < cor.length; i += 2) { const a = cor[i] - x, b = cor[i + 1] - z, e = a * a + b * b; if (e < d) d = e } return Math.sqrt(d) };
  const gx = [-1250, -700, -100, 300, 600, 910, 1250], gz = [-380, -200, 20, 320, 340, 280, 240]; S.gaia = (x, z) => { let i = 0; while (i < 5 && x > gx[i + 1]) i++; return z > mix(gz[i], gz[i + 1], lim((x - gx[i]) / (gx[i + 1] - gx[i]))) };
  S.arcada = (x, z, nx, nz) => x > 560 && x < 905 && z > 130 && z < 235 && nz > .55 && S.le(x + nx * 3, z + nz * 3).casa < -1;
  const linha = new Linha(L), eventos = {}; const M = { cena, cam, R, S, linha, q, perfil };

  const etapas = [
    ['Relevo e margens do Douro', () => { S.preparaChao(); X.assentaSitios(S); X.LUZES.forEach(l => S.luzes.push(l)); cena.add(terreno(S), margens(S)) }],
    ['Fachadas, varandas e telhados', () => cena.add(edificios(S))],
    ['Ponte Luís I e monumentos', () => { M.ponte = ponte(S); cena.add(M.ponte, monumentos(S), horizonte(S)) }],
    ['Carris, elétrico e autocarros', () => { cena.add(carris(S), catenaria(S, linha)); M.eletrico = eletrico(S); cena.add(M.eletrico); /* carro estacionado no pátio do museu */ { const e = M.eletrico.clone(); e.position.set(-1036.4, S.alt(-1036.4, -578.8) + .05, -578.8); e.rotation.y = Math.atan2(-4.2, 5.8); cena.add(e) } X.AUTOCARROS.forEach(([x, z, r, d]) => { const a = autocarro(S, d); a.position.set(x, S.alt(x, z) + .04, z); a.rotation.y = r; cena.add(a) }) }],
    ['Barcos rabelos', () => { M.rab = rabelos(S, X.RABELOS); cena.add(M.rab) }],
    ['Árvores e festa', () => { cena.add(arvores(S)); mobiliario(S, cena, X.MOB); M.enf = new Enfeites(S, cena); X.enfeita(M.enf, S); M.enf.fecha(); M.paineis = new Paineis(S, cena, X.PAINEIS); M.baloes = new Baloes(S, cena, q.baloes); M.fogo = new Fogo(S, cena, perfil === 'baixa' ? 7 : 14) }],
    ['Luzes da cidade', () => { X.PAINEIS.forEach(p => S.luzes.push([p[0] + Math.sin(p[2]) * 1.5, p[1] + Math.cos(p[2]) * 1.5, .22, 6])); S.mapaLuz(); cena.add(candeeiros(S)) }],
    ['Pessoas na rua', () => { M.gente = new Multidao(S, cena, X.GRUPOS, X.PASSEIOS); M.escolhe = q => { const v = M.heroi, n = (M.herois ??= {})[q] ??= (() => { const p = pessoa(S, q); p.g.visible = false; cena.add(p.g); return p })(); if (v && v !== n) { n.g.visible = v.g.visible; n.g.position.copy(v.g.position); n.g.rotation.copy(v.g.rotation); v.g.visible = false } M.heroi = n }; M.escolhe(op.quem || 'tecnica'); for (const [n, x, z, r, k] of [['edson', 0, 3.95, 0, 'parado'], ['ines', -.12, -1.3, 1.9, 'olhar'], ['rui', .1, 1.2, -1.2, 'parado']]) { const p = pessoa(S, n, .98); p.g.position.set(x, .775, z); p.g.rotation.y = r; p.faz(k); p.mx.update(2.3); M.eletrico.add(p.g) } }],
    ['Céu e rio', () => { ceuERio() }],
    ['Programas gráficos', async () => { poeCam(X.VISTAS.inicio, 1); M.tamanho(innerWidth, innerHeight); cena.traverse(o => { o.userData.fc = o.frustumCulled; }); if (R.compileAsync) await R.compileAsync(cena, cam); desenha(0) }]
  ];
  function ceuERio() {
    const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: S.tempo }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 d;uniform float uT;${CEU}
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=0.,b=.5;for(int i=0;i<5;i++){a+=b*n(p);p=p*2.03+7.1;b*=.5;}return a;}
      void main(){vec3 v=normalize(d);vec3 c=ceu(v,uT);if(v.y>.0){vec2 p=v.xz/(v.y+.12);float o=pow(max(dot(normalize(v.xz+1e-5),normalize(vec2(-.93,-.36))),0.),2.);float w=smoothstep(.50,.80,fb(p*vec2(.75,1.5)+uT*.002+3.))*smoothstep(.02,.16,v.y);c=mix(c,mix(vec3(.085,.105,.17),vec3(.62,.27,.19),o*exp(-v.y*3.2)),w*.62);vec2 g=floor(v.xz/(v.y+.35)*430.);float s=step(.9991,h(g))*smoothstep(.25,.6,v.y)*(1.-w);c+=s*.5*(.6+.4*sin(uT*2.+h(g+3.)*60.));}gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }), dome = new T.Mesh(new T.SphereGeometry(1, 40, 24), mat); dome.frustumCulled = false; dome.renderOrder = -10; dome.name = 'ceu';
    const pm = new T.PMREMGenerator(R), e = new T.Scene(), ed = new T.Mesh(new T.SphereGeometry(50, 32, 20), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;${CEU}void main(){vec3 v=normalize(d);vec3 c=v.y>0.?ceu(v,0.):mix(vec3(.10,.085,.075),ceu(vec3(v.x,0.,v.z),0.)*.5,smoothstep(-.25,0.,v.y));gl_FragColor=vec4(c,1.);}` })); e.add(ed); cena.environment = pm.fromScene(e, 0, .1, 100).texture; cena.environmentIntensity = 1.65; cena.add(dome); pm.dispose();
    const sol = new T.DirectionalLight(0xffa870, .8); sol.position.set(-90, 14, -35); const frio = new T.HemisphereLight(0x9ba6be, 0x6a5a4c, 1.15); cena.add(sol, frio);
    const an = S.t('agua_n'), geo = new T.PlaneGeometry(2700, 2000), ag = new Water(geo, { textureWidth: q.reflexo, textureHeight: Math.round(q.reflexo * .62), waterNormals: an, sunDirection: new T.Vector3(-.93, .14, -.36).normalize(), sunColor: 0xffa060, waterColor: 0x04121b, distortionScale: 2, fog: true, clipBias: .001 });
    ag.rotation.x = -Math.PI / 2; ag.position.set(50, 0, 60); ag.name = 'rio';
    ag.material.fragmentShader = `uniform sampler2D mirrorSampler,normalSampler;uniform float time;uniform vec3 eye,waterColor;varying vec4 mirrorCoord,worldPosition;\n#include <common>\n#include <fog_pars_fragment>\n${CEU}
      vec3 N(vec2 p){vec2 w=vec2(.9,.38);vec3 a=texture2D(normalSampler,p*.021+w*time*.010).xyz+texture2D(normalSampler,p.yx*.057-w.yx*time*.021).xyz+texture2D(normalSampler,p*.19+w*time*.05).xyz*.8+texture2D(normalSampler,p*.0061-w*time*.004).xyz*1.2;return a/4.*2.-1.;}
      void main(){vec3 vv=eye-worldPosition.xyz;float D=length(vv);vec3 v=vv/D;vec3 n=N(worldPosition.xz);float am=mix(1.,.42,smoothstep(20.,420.,D));vec3 s=normalize(vec3(n.x*.34*am,1.,n.y*.34*am));
      vec2 uv=mirrorCoord.xy/mirrorCoord.w;vec2 di=vec2(n.x*.022,n.y*.115)*am;vec3 r=texture2D(mirrorSampler,uv+di).rgb*.5+texture2D(mirrorSampler,uv+di*1.9+vec2(0.,.012)*n.x).rgb*.3+texture2D(mirrorSampler,uv+di*3.1-vec2(0.,.02)*n.y).rgb*.2;
      float th=max(dot(v,s),0.);float F=.03+.97*pow(1.-th,4.2);vec3 cs=ceu(reflect(-v,s)*vec3(1.,1.,1.),0.);vec3 c=mix(waterColor+vec3(.004,.010,.014)*(.5+n.y),mix(cs*.75,r,.86),clamp(F*1.12,0.,1.));
      float so=pow(max(dot(reflect(-v,s),normalize(vec3(-.93,.10,-.36))),0.),90.);c+=vec3(1.,.5,.22)*so*.35;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`;
    const ob = ag.onBeforeRender; let nr = 0; ag.onBeforeRender = (r, s, c) => { if (!M.reflete || nr++ % q.cada) return; const f = cena.fog.density; const l = S.escalaPt.value; S.escalaPt.value = l * .5; const tm = R.toneMapping; R.toneMapping = T.NoToneMapping; ob(r, s, c); R.toneMapping = tm; S.escalaPt.value = l; cena.fog.density = f }; M.reflete = true; cena.add(ag); M.rio = ag;
  }

  /* ---------- Câmara ---------- */
  const olha = new T.Vector3(), alvo = { p: new T.Vector3(), l: new T.Vector3() }, tmp = new T.Vector3(), de = { p: new T.Vector3(), l: new T.Vector3() }; let modo = 'vista', tr = 1, trD = 1, altV = 0, calmo = !!op.calmo;
  let corteN = 0; const poeCam = (v, ja) => { alvo.p.fromArray(v.p); alvo.l.fromArray(v.l); if (v.solo) { alvo.p.y = Math.max(S.alt(v.p[0], v.p[2]) + v.p[1], .8); alvo.l.y = S.alt(v.l[0], v.l[2]) + v.l[1] } if (ja || calmo) { tr = 1; cam.position.copy(alvo.p); olha.copy(alvo.l); cam.lookAt(olha) } else { de.p.copy(cam.position); de.l.copy(olha); const d = de.p.distanceTo(alvo.p); if (d > 330) { /* sítio distante: corte com escurecimento em vez de atravessar casas */ const n = ++corteN; canvas.animate?.([{ opacity: 1 }, { opacity: 0, offset: .45 }, { opacity: 0, offset: .55 }, { opacity: 1 }], 620); setTimeout(() => { if (n !== corteN || modo !== 'vista') return; tr = 1; cam.position.copy(alvo.p); olha.copy(alvo.l); cam.lookAt(olha) }, 300); tr = 1; return } corteN++; trD = lim(.9 + d / 160, .9, 3.6); altV = d > 60 ? Math.min(75, d * .16) : 0; tr = 0 } };
  M.vista = (v, ja) => { if (typeof v === 'string') { chegaEl(+v.slice(1), v[0] === 'z'); v = X.VISTAS[v] } modo = 'vista'; M.heroi.g.visible = false; S.seg.value.setScalar(1e6); fixa(0); lente(1); poeCam(v, ja) };
  /* diante de um painel, a imagem usa sempre a resolução completa */
  const fixa = v => { if (M.fixo === v) return; M.fixo = v; if (M.esc < 1) M.refaz = 1 }; M.fixo = 0;
  M.verPainel = (i, ja) => { modo = 'vista'; M.heroi.g.visible = false; S.seg.value.setScalar(1e6); fixa(1); lente(1); poeCam(X.camaraPainel(i, S, cam.aspect), ja) };
  M.rua = z => { const [x, y, r] = X.PAINEIS[z * 5 + 2], p = livrePerto(x + Math.sin(r + .5) * 9, y + Math.cos(r + .5) * 9); M.vista({ solo: 1, p: [p[0], 1.7, p[1]], l: [x, 2.4, y] }) };
  const lente = f => { const v = M.fovB * f; if (Math.abs(cam.fov - v) > .01) { cam.fov = v; cam.updateProjectionMatrix() } };
  /* plano n da abertura no instante k (0 a 1) */
  M.intro = (n, k) => {
    const P = X.PLANOS[n], v = i => mix(P.p[0][i], P.p[1][i], k); modo = 'intro'; M.heroi.g.visible = false; S.seg.value.setScalar(1e6); fixa(0); lente(P.lente || 1); el.parado = 6; el.v = 0; el.sent = 1; if (P.carro === undefined) el.s = PAR[0];
    if (P.carro !== undefined) { el.s = PAR[P.carro] + mix(P.s[0], P.s[1], k); const c = linha.em(el.s), a = P.fixo ? linha.em(PAR[P.carro] + P.s[0] + v(0)) : c, d = a.dir, f = P.fixo ? 0 : v(0); cam.position.set(a.p.x + d.x * f - d.z * v(1), a.p.y + v(2), a.p.z + d.z * f + d.x * v(1)); olha.set(c.p.x + c.dir.x * 2, c.p.y + 1.9, c.p.z + c.dir.z * 2) }
    else if (P.painel !== undefined) { const [x, z, r] = X.PAINEIS[P.painel], y = S.alt(x, z), s = Math.sin(r), c = Math.cos(r); cam.position.set(x + s * v(2) + c * v(0), y + v(1), z + c * v(2) - s * v(0)); olha.set(x, y + 1.74, z) }
    else { cam.position.set(v(0), v(1), v(2)); olha.set(...[0, 1, 2].map(i => mix(P.l[0][i], P.l[1][i], k))) }
    if (!P.festa !== !M.promessa) { M.promessa = !!P.festa; M.festa(P.festa); M.fogo.forte = P.festa ? 30 : 0; if (P.festa) M.fogo.e.forEach((e, i, L) => { e.t = 3.6 - i * 3.4 / L.length }); M.enf.G.forEach(g => { g.a = P.festa ? 1 : 0 }) }
    const h = S.alt(cam.position.x, cam.position.z) + 1; if (cam.position.y < h) cam.position.y = h; cam.lookAt(olha)
  };
  /* A pé: terceira pessoa, com teclado, arrasto e comando tátil */
  const pe = { x: 0, z: 0, r: 0, inc: .16, vel: 0, dist: 3.3, mv: [0, 0], corre: false }; M.pe = pe;
  M.andar = (x, z, r) => { modo = 'andar'; fixa(0); const p = livrePerto(x, z); pe.x = p[0]; pe.z = p[1]; if (r !== undefined) pe.r = r; M.heroi.g.visible = true; M.heroi.g.position.set(pe.x, S.alt(pe.x, pe.z) + .03, pe.z); M.heroi.g.rotation.y = pe.r; tr = 1; andaCam(1) };
  const passa = (x, z) => S.livre(x, z, .3) && !S.obst?.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.35) && !S.paus.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2]) && !X.PAINEIS.some(p => Math.hypot(p[0] - x, p[1] - z) < .95), livrePerto = (x, z) => { for (let r = 0; r < 30; r += .8) for (let a = 0; a < 12; a++) { const X_ = x + Math.sin(a * .524) * r, Z = z + Math.cos(a * .524) * r; if (passa(X_, Z)) return [X_, Z] } return [x, z] }; M.livrePerto = livrePerto; M.passa = passa;
  function andaCam(k) { const y = S.alt(pe.x, pe.z), c = Math.cos(pe.inc), sx = -Math.sin(pe.r) * c, sz = -Math.cos(pe.r) * c; let d = .8; while (d < pe.dist && S.le(pe.x + sx * d, pe.z + sz * d).casa < -.35) d += .2; tmp.set(pe.x + sx * d, y + 1.55 + Math.sin(pe.inc) * d + .12, pe.z + sz * d); tmp.y = Math.max(tmp.y, S.alt(tmp.x, tmp.z) + .35); cam.position.lerp(tmp, k); S.seg.value.set(cam.position.x, cam.position.z, pe.x + Math.sin(pe.r) * 1.5, pe.z + Math.cos(pe.r) * 1.5); olha.set(pe.x + Math.sin(pe.r) * 1.2, y + 1.52, pe.z + Math.cos(pe.r) * 1.2); cam.lookAt(olha) }
  function andaPe(dt) { const [mx, mz] = pe.mv, f = Math.hypot(mx, mz), h = M.heroi, v = pe.corre ? h.corre / h.durC : h.passo / h.durA; if (f > .12) { const a = pe.r + Math.atan2(-mx, mz), dx = Math.sin(a), dz = Math.cos(a), p = v * dt * Math.min(1, f + .15); let nx = pe.x + dx * p, nz = pe.z + dz * p; if (passa(nx, nz)) { pe.x = nx; pe.z = nz } else if (passa(nx, pe.z)) pe.x = nx; else if (passa(pe.x, nz)) pe.z = nz; let d = ((a - h.g.rotation.y) % 6.283 + 9.425) % 6.283 - Math.PI; h.g.rotation.y += d * Math.min(1, dt * 9); h.faz(pe.corre ? 'correr' : 'andar', .22); if (!op.manual) pe.r += -mx * dt * .9 * (mz >= 0 ? 1 : 0) } else h.faz('parado', .3); h.g.position.set(pe.x, S.alt(pe.x, pe.z) + .03, pe.z); h.mx.update(dt); andaCam(1 - Math.exp(-dt * 9)) }
  M.P = X.PAINEIS; M.gira = (dx, dy) => { if (modo === 'vista') { if (tr < 1) return; tmp.copy(olha).sub(cam.position); const r = tmp.length(), a = Math.atan2(tmp.x, tmp.z) + dx * .0035, b = lim(Math.asin(tmp.y / r) + dy * .0028, -.7, .8); olha.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(r).add(cam.position); cam.lookAt(olha); return } pe.r -= dx * .0045; pe.inc = lim(pe.inc + dy * .003, -.25, .9) };
  /* Viagem de elétrico: aceleração e travagem suaves */
  const el = { s: 0, v: 0, para: 0, alvo: null, sent: 1 }; M.el = el; const PAR = X.PARAGENS.map(([x, z]) => lim(linha.perto(x, z), 16, linha.total - 16)); el.s = PAR[0]; M.paragens = PAR;
  M.viagem = (de_, para, curta) => { fixa(0); S.seg.value.setScalar(1e6); el.corta = curta ? 8 : 0; modo = 'viagem'; M.heroi.g.visible = false; el.s = PAR[de_]; el.v = 0; el.alvo = PAR[para]; el.sent = Math.sign(el.alvo - el.s) || 1; tr = 1; M.velV = 1 };
  /* ao abrir uma zona da linha, o elétrico está na paragem ou vem a chegar */
  const chegaEl = (z, zona) => { if (modo === 'viagem') { el.s = el.alvo; el.v = 0; el.parado = 9 } else if (zona && z < 3 && !calmo && Math.abs(el.s - PAR[z]) > 110) { el.auto = 1; el.sent = z ? 1 : -1; el.s = PAR[z] - el.sent * 75; el.v = 6; el.parado = 0 } };
  M.emViagem = () => modo === 'viagem' && Math.abs(el.alvo - el.s) > .5; M.modo = () => modo;
  function andaEl(dt) {
    if (modo === 'viagem') { if (el.corta > 0 && (el.corta -= dt) <= 0 && Math.abs(el.alvo - el.s) > 220) { /* viagem curta: partida, corte com escurecimento e chegada */ canvas.animate?.([{ opacity: 1 }, { opacity: 0, offset: .45 }, { opacity: 0, offset: .55 }, { opacity: 1 }], 620); setTimeout(() => { if (modo !== 'viagem') return; el.s = el.alvo - el.sent * 130; M.velV = 1 }, 300) } const falta = Math.abs(el.alvo - el.s), vm = Math.min(13, Math.sqrt(2 * .95 * Math.max(0, falta - .1))); el.v += lim(vm - el.v, -1.6 * dt, 1.05 * dt); el.v = Math.max(el.v, falta > .3 ? .15 : 0); el.s += el.sent * Math.min(falta, el.v * dt); if (falta < .35) { el.v = 0 } }
    else if (calmo) el.v = 0; else if (el.parado > 0) { el.parado -= dt; el.v = 0 } else { if (el.auto === undefined) { el.auto = 1; el.sent = 1 } const fim = el.sent > 0 ? PAR[2] : PAR[0], meio_ = PAR[1], prox = (meio_ - el.s) * el.sent > 1 ? meio_ : fim, f = Math.abs(prox - el.s), vm = Math.min(7.5, Math.sqrt(1.4 * Math.max(0, f - .1))); el.v += lim(vm - el.v, -1.4 * dt, .7 * dt); el.v = Math.max(.12, el.v); el.s += el.sent * Math.min(f, el.v * dt); if (f < .4) { el.parado = 14; if (prox === fim) el.sent *= -1; else el.s += el.sent * 1.2 } }
    linha.assenta(M.eletrico, el.s, el.sentG = el.sent);
    if (modo === 'viagem') { const g = M.eletrico; g.updateMatrixWorld(); tmp.set(-3.4 * 1, 3.5, -8.2).applyMatrix4(g.matrixWorld); if (S.le(tmp.x, tmp.z).casa > -.4) tmp.set(0, 4.3, -8.6).applyMatrix4(g.matrixWorld); cam.position.lerp(tmp, M.velV ? 1 : 1 - Math.exp(-dt * 3.2)); const ja = M.velV; M.velV = 0; tmp.set(.6, 1.9, 5).applyMatrix4(g.matrixWorld); olha.lerp(tmp, ja ? 1 : 1 - Math.exp(-dt * 6)); cam.lookAt(olha) }
  }

  /* ---------- Estado da festa ---------- */
  const vis = new Set(); M.painel = (i, on, ja) => { M.paineis.poe(i, on); M.enf.G[i].a = on ? 1 : 0; if (ja) M.enf.G[i].v = on ? 1 : 0; on ? vis.add(i) : vis.delete(i); M.baloes.nivel = vis.size / 20 };
  M.festa = v => { S.festaA = v ? 1 : 0; M.fogo.on = v ? 1 : 0 }; M.aoRebentar = null;
  let comp, bloom; M.tamanho = (w, h) => { M.w = w; M.h = h; const d = Math.min(devicePixelRatio || 1, q.dpr) * (M.fixo ? 1 : M.esc); R.setPixelRatio(d); R.setSize(w, h, false); cam.aspect = w / h; M.fovB = cam.fov = w / h < .8 ? 66 : w / h < 1.2 ? 58 : 50; cam.updateProjectionMatrix(); S.escalaPt.value = h * d / (2 * Math.tan(cam.fov * Math.PI / 360)) * .5; if (q.brilho) { if (!comp) { comp = new EffectComposer(R, new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: q.msaa })); comp.addPass(new RenderPass(cena, cam)); bloom = new UnrealBloomPass(new T.Vector2(w, h), .34, .55, 1.0); comp.addPass(bloom); comp.addPass(new OutputPass()) } comp.setPixelRatio(d); comp.setSize(w, h) } }; M.esc = 1;
  /* desloca o centro da imagem quando um painel da interface tapa parte do ecrã */
  M.margem = (dir = 0, baixo = 0) => { M.mg = [dir, baixo]; dir || baixo ? cam.setViewOffset(M.w, M.h, dir / 2, baixo / 2, M.w, M.h) : cam.clearViewOffset() };
  const desenha = dt => { q.brilho && comp ? comp.render(dt) : R.render(cena, cam) }; M.desenha = desenha;
  /* ---------- Ciclo ---------- */
  let ult = 0, corre = false, soma = 0, nq = 0; const tempos = []; M.tempos = tempos; M.aoCiclo = null;
  /* pormenor das fachadas: completo ao pé, simplificado ao longe (as vistas aéreas não o distinguem) */
  M.pormenor = () => { const c = cam.position, k = q.lod; for (const [m, s, a, b] of S.longe || []) { const d = Math.max(0, s.center.distanceTo(c) - s.radius); m.visible = d >= a * k * (a ? 1 : 0) && d < b * k } };
  M.passo = dt => {
    S.tempo.value += calmo ? dt * .25 : dt; S.festa.value += ((S.festaA || 0) - S.festa.value) * Math.min(1, dt * .8); if (M.rio) M.rio.material.uniforms.time.value = S.tempo.value * (calmo ? .5 : 1); andaEl(dt);
    if (modo === 'vista' && tr < 1) { tr = Math.min(1, tr + dt / trD); const k = tr * tr * tr * (tr * (tr * 6 - 15) + 10); cam.position.lerpVectors(de.p, alvo.p, k); cam.position.y += Math.sin(Math.PI * k) * altV; olha.lerpVectors(de.l, alvo.l, k); const h = S.alt(cam.position.x, cam.position.z) + 1; if (cam.position.y < h) cam.position.y = h; cam.lookAt(olha) } else if (modo === 'andar') andaPe(dt);
    M.gente?.anda(calmo ? 0 : dt, cam.position, modo === 'andar' ? M.heroi.g.position : null); M.enf.anda(dt); if (!calmo) { M.baloes.anda(S.tempo.value); M.rab.userData.anda(S.tempo.value) } M.fogo.anda(calmo ? dt * .5 : dt, M.aoRebentar); M.reflete = M.cam.position.y > .2 && S.corredor(cam.position.x, cam.position.z) < 900; M.pormenor();
  };
  /* mudar o tamanho limpa a tela: faz-se sempre logo antes de desenhar, senão a imagem pisca a preto */
  const ciclo = t => { if (!corre) return; requestAnimationFrame(ciclo); let dt = (t - ult) / 1000; ult = t; if (dt > 1.5) dt = .016; else if (dt > .1) dt = .1; if (dt <= 0) return; tempos.push(dt); if (tempos.length > 600) tempos.shift(); M.aoCiclo?.(dt); M.passo(dt); if (M.refaz) { M.refaz = 0; M.tamanho(M.w, M.h) } desenha(dt); soma += dt; if (++nq === 60) { const m = soma / 60; soma = nq = 0; if (op.auto !== false && !M.fixo && document.visibilityState === 'visible' && m > .0265) { /* primeiro poupa no reflexo e nas pessoas ao longe; só depois na nitidez */ const chao = m > .06 ? .6 : .78; if (q.cada < 2 || q.verGente > 40) { q.cada = 2; q.verGente = Math.min(q.verGente, 40) } else if (M.esc > chao) { M.esc = Math.max(chao, M.esc * .88); M.refaz = 1 } } } };
  M.projeta = (i, r) => { const p = X.PAINEIS[i]; tmp.set(p[0], S.alt(p[0], p[1]) + 3.25, p[1]); r.d = tmp.distanceTo(cam.position); tmp.project(cam); r.x = (tmp.x + 1) / 2 * M.w; r.y = (1 - tmp.y) / 2 * M.h; r.v = tmp.z < 1 && tmp.z > -1; return r };
  M.pertoDe = () => { let k = -1, d = 3.4; X.PAINEIS.forEach((p, i) => { const e = Math.hypot(p[0] - pe.x, p[1] - pe.z); if (e < d) { d = e; k = i } }); return k };
  M.comeca = () => { if (corre) return; corre = true; ult = performance.now(); requestAnimationFrame(ciclo) }; M.para = () => { corre = false };
  M.calmo = v => { calmo = v }; M.medidas = () => { const a = [...tempos].sort((x, y) => x - y); return a.length ? { mediana: a[a.length >> 1] * 1000, p95: a[a.length * .95 | 0] * 1000, chamadas: R.info.render.calls, triangulos: R.info.render.triangles } : null };
  M.monta = async () => { for (let i = 0; i < etapas.length; i++) { passos(i / etapas.length, etapas[i][0]); await new Promise(r => setTimeout(r, 0)); const t0 = performance.now(); await etapas[i][1](); (M.custos ??= {})[etapas[i][0]] = Math.round(performance.now() - t0) } passos(1, 'Pronto'); return M };
  return M;
}
