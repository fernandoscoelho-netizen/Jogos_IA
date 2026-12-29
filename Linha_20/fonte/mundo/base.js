/* Base do mundo: leitura dos recursos, relevo, mapa de candeeiros e iluminação partilhada por todos os materiais.
   Coordenadas: ETRS89 / PT-TM06 com origem em M=-40900, P=163800. Uma unidade = um metro. x = este, z = sul, y = altura. */
import * as T from 'three';
import { acertaRelevo } from './relevo.js';
export const B64 = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer) };
export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, suave = x => { x = lim(x); return x * x * (3 - 2 * x) };
export const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

export class Base {
  constructor(D, rec, q) {
    this.D = D; this.rec = rec; this.q = q; this.tempo = { value: 0 }; this.acende = { value: 1 }; this.festa = { value: 0 }; this.seg = { value: new T.Vector4(1e6, 1e6, 1e6, 1e6) }; this.paus = []; this.sois = [];
    const r = D.rel; this.H = Float32Array.from(B64(r.h, Int16Array), x => x / 20); acertaRelevo(D, this.H);
    this.tex = {}; this.luzes = D.luz.map(([x, z]) => [x, z, 1]);
  }
  /* Altura do terreno, com a mesma divisão em triângulos da malha desenhada */
  alt(x, z) {
    const r = this.D.rel, u = lim((x - r.x0) / r.s, 0, r.nx - 1.001), v = lim((z - r.z0) / r.s, 0, r.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, H = this.H, k = j * r.nx + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + r.nx], h11 = H[k + r.nx + 1];
    return a + b <= 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
  }
  /* Leitura das distâncias guardadas nas texturas do chão: [estrada, relva, água] e [asfalto, -, edifício], em metros */
  preparaChao() {
    const le = im => { const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * im.height / im.width); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height) };
    this.c1 = le(this.rec.img('chao1')); this.c2 = le(this.rec.img('chao2'));
  }
  le(x, z) {
    const c = this.D.chao, a = this.c1, i = lim((x - c.x0) / c.w * a.width | 0, 0, a.width - 1), j = lim((z - c.z0) / c.d * a.height | 0, 0, a.height - 1), k = (j * a.width + i) * 4;
    return { via: (a.data[k] - 128) / 127 * 4, relva: a.data[k + 1] / 255, agua: (a.data[k + 2] - 128) / 127 * 8, casa: (this.c2.data[k + 2] - 128) / 127 * 4 };
  }
  livre(x, z, m = .5) { const l = this.le(x, z); return l.casa < -m && l.agua < -m }
  distLinha(x, z) { const L = this.D.linha; let d = 1e9; for (let i = 0; i < L.length; i += 3) { const a = L[i] - x, b = L[i + 2] - z, e = a * a + b * b; if (e < d) d = e } return Math.sqrt(d) }
  t(nome, o = {}) {
    const k = nome + (o.cor ? 'c' : '') + (o.r || ''); if (this.tex[k]) return this.tex[k];
    const t = new T.Texture(this.rec.img(nome)); t.wrapS = t.wrapT = o.fixa ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (o.cor) t.colorSpace = T.SRGBColorSpace; t.anisotropy = o.fixa ? 1 : this.q.aniso; if (o.r) t.repeat.set(o.r, o.r); if (o.flip === false) t.flipY = false; if (o.semmip) { t.generateMipmaps = false; t.minFilter = T.LinearFilter } t.needsUpdate = true; return this.tex[k] = t;
  }
  /* Mapa visto de cima com a luz de todos os candeeiros: intensidade, direção e altura do chão.
     Permite mais de mil pontos de luz com o custo de uma só leitura de textura. */
  mapaLuz() {
    const c = this.D.chao, W = 1536, H = Math.round(W * c.d / c.w), e = c.w / W, I = new Float32Array(W * H), X = new Float32Array(W * H), Z = new Float32Array(W * H);
    for (const [lx, lz, f, raio = 26] of this.luzes) {
      const ci = (lx - c.x0) / e, cj = (lz - c.z0) / e, R = raio / e;
      for (let j = Math.max(0, cj - R | 0); j < Math.min(H, cj + R); j++) for (let i = Math.max(0, ci - R | 0); i < Math.min(W, ci + R); i++) {
        const dx = (i + .5 - ci) * e, dz = (j + .5 - cj) * e, d2 = dx * dx + dz * dz, d = Math.sqrt(d2); if (d > raio) continue;
        const v = f * 20 / (18 + d2) * (1 - d / raio), k = j * W + i; I[k] += v; X[k] -= v * dx / (d + 1.5); Z[k] -= v * dz / (d + 1.5);
      }
    }
    const o = new Uint8Array(W * H * 4); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const s = I[k] || 1; o[k * 4] = lim(Math.sqrt(I[k] / 2.4)) * 255; o[k * 4 + 1] = 127.5 + X[k] / s * 127; o[k * 4 + 2] = 127.5 + Z[k] / s * 127; o[k * 4 + 3] = lim(this.alt(c.x0 + (i + .5) * e, c.z0 + (j + .5) * e) / 110) * 255 }
    const t = new T.DataTexture(o, W, H, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; this.uLuz = { value: t }; this.uO = { value: new T.Vector4(c.x0, c.z0, 1 / c.w, 1 / c.d) };
  }
  /* Junta a luz dos candeeiros a qualquer material padrão. extra pode acrescentar código ao sombreador. */
  mat(m, extra = {}) {
    const S = this, ant = m.onBeforeCompile, chave = extra.chave || 'luz';
    m.onBeforeCompile = (s, r) => {
      ant?.call(m, s, r); Object.assign(s.uniforms, { uLuz: S.uLuz, uO: S.uO, uAc: S.acende, uT: S.tempo, uFesta: S.festa }, extra.uniforms || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + (extra.vp || '')).replace('#include <project_vertex>', `#include <project_vertex>
        {vec4 w_=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;
        #endif
        vWP=(modelMatrix*w_).xyz;}\n` + (extra.vm || ''));
      let f = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP;uniform sampler2D uLuz;uniform vec4 uO;uniform float uAc,uT,uFesta;
        float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
        ` + (extra.fp || ''));
      for (const [a, b] of Object.entries(extra.f || {})) { if (!f.includes(a)) console.warn('sombreador sem', a); f = f.replace(a, b) }
      f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {vec4 L_=texture2D(uLuz,(vWP.xz-uO.xy)*uO.zw);float hh=vWP.y-L_.a*110.,I_=L_.r*L_.r*2.4*uAc;I_*=1./(1.+pow(max(hh-3.6,0.)*.24,2.));
        vec2 d_=(L_.gb-.5)*2.;vec3 l_=normalize(vec3(d_.x*1.3,clamp((4.4-hh)*.4,-.9,1.5),d_.y*1.3));vec3 n_=inverseTransformDirection(normal,viewMatrix);
        float nl_=max(dot(n_,l_),0.)*.78+.22;vec3 c_=vec3(1.,.66,.36)*I_*nl_*${extra.forca || '1.55'};
        reflectedLight.directDiffuse+=c_*diffuseColor.rgb*RECIPROCAL_PI*3.;
        vec3 v_=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float s_=pow(max(dot(n_,normalize(l_+v_)),0.),mix(90.,8.,roughnessFactor));reflectedLight.directSpecular+=c_*s_*(1.-roughnessFactor)*(1.-roughnessFactor)*.9;}`);
      s.fragmentShader = f; m.userData.s = s;
    };
    m.customProgramCacheKey = () => chave + (m.defines ? JSON.stringify(m.defines) : ''); return m;
  }
  /* material de peças repetidas (guarda-sóis, copas, troncos) que se desvanecem quando ficam entre a câmara e o jogador */
  some(o, perto, longe) {
    return this.std(o, { chave: 'some' + perto + '_' + longe, uniforms: { uSeg: this.seg }, vp: 'uniform vec4 uSeg;varying float vSo;', vm: `{vec2 c_=(modelMatrix*instanceMatrix[3]).xz,a_=uSeg.xy,b_=uSeg.zw-a_;float t_=clamp(dot(c_-a_,b_)/max(dot(b_,b_),1e-4),0.,1.);vSo=smoothstep(${perto.toFixed(2)},${longe.toFixed(2)},distance(c_,a_+b_*t_));}`,
      fp: 'varying float vSo;', f: { '#include <alphatest_fragment>': '#include <alphatest_fragment>\nif(vSo<.999){vec2 g_=floor(mod(gl_FragCoord.xy,4.));float o_=fract(dot(g_,vec2(.5,.25))+dot(floor(g_/2.),vec2(.125,.3125))+.03);if(vSo<=o_)discard;}' } });
  }
  std(o, extra) { return this.mat(new T.MeshStandardMaterial(o), extra) }
}

/* Construtor de malhas: acumula caixas, cilindros e formas e junta tudo numa geometria por material */
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _n = new T.Matrix3(), _v = new T.Vector3();
const cxG = new T.BoxGeometry(1, 1, 1), guard = {};
export class Obra {
  constructor() { this.b = {}; this.M = new T.Matrix4() }
  poe(mat, g, m, cor) {
    const o = this.b[mat] ??= { p: [], n: [], u: [], c: [], i: [] }, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, k = o.p.length / 3, M = _m.copy(this.M).multiply(m); _n.getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(M); o.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); o.n.push(_v.x, _v.y, _v.z); o.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); const c = cor || [1, 1, 1]; o.c.push(c[0], c[1], c[2]) }
    if (g.index) for (let i = 0; i < g.index.count; i++) o.i.push(k + g.index.getX(i)); else for (let i = 0; i < P.count; i++) o.i.push(k + i); return this;
  }
  mt(x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) { return new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)) }
  /* caixa: largura, altura, fundo; posição do centro */
  cx(mat, w, h, d, x, y, z, ry = 0, cor, rx = 0, rz = 0) { return this.poe(mat, cxG, this.mt(x, y, z, w, h, d, rx, ry, rz), cor) }
  cil(mat, r1, r2, h, x, y, z, seg = 10, rx = 0, ry = 0, rz = 0, cor, aberto = false) { const k = [r1 / r2 | 0, (r1 / r2).toFixed(3), seg, aberto].join(); const g = guard[k] ??= new T.CylinderGeometry(r1 / r2, 1, 1, seg, 1, aberto); return this.poe(mat, g, this.mt(x, y, z, r2, h, r2, rx, ry, rz), cor) }
  /* viga entre dois pontos */
  viga(mat, a, b, w, h, cor) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), q = new T.Quaternion(); const z = d.clone().normalize(), up = Math.abs(z.y) > .98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), x = up.cross(z).normalize(), y = z.clone().cross(x); q.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); return this.poe(mat, cxG, new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(w, h, l)), cor) }
  geo(mat) { const o = this.b[mat], g = new T.BufferGeometry(), F = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', F(o.p, 3)); g.setAttribute('normal', F(o.n, 3)); g.setAttribute('uv', F(o.u, 2)); g.setAttribute('color', F(o.c, 3)); g.setIndex(o.p.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(o.i), 1) : new T.BufferAttribute(new Uint16Array(o.i), 1)); g.computeBoundingSphere(); return g }
  /* devolve um grupo com uma malha por material */
  faz(mats, camada) { const g = new T.Group(); for (const k in this.b) { const m = new T.Mesh(this.geo(k), mats[k]); if (!mats[k]) throw Error('material ' + k); m.name = k; if (camada) m.layers.set(camada); g.add(m) } return g }
}
export const torno = (pts, seg = 24) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg);
export const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c };
