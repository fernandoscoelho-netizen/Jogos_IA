/* Pessoas: modelos e movimentos captados da biblioteca Microsoft Rocketbox (licença MIT). */
import * as T from 'three';
import { B64, sorte, lim } from './base.js';
import { sombra } from './veiculos.js';
const guarda = {}, uma = (k, f) => guarda[k] ??= f();
export const QUEM = { graca: 'f', vizinha: 'f', ana: 'f', rita: 'f', ines: 'f', tecnica: 'f', pescador: 'm', rapaz: 'm', tiago: 'm', rui: 'm', edson: 'm', tecnico: 'm' };
/* Movimentos em inteiros de 16 bits; as posições ajustam-se ao comprimento das pernas para os pés assentarem */
function clipes(M, perna, nomes) {
  const r = {}; for (const [k, c] of Object.entries(M)) {
    const tr = [], n = c.n, te = Float32Array.from({ length: n + 1 }, (_, i) => i / n * c.dur), e = perna / c.perna;
    for (const [o, s] of Object.entries(c.o)) { if (!nomes.has(o)) continue; const a = B64(s, Int16Array), m = a.length / 4, v = new Float32Array((m > 1 ? n + 1 : 1) * 4); for (let i = 0; i < v.length; i++) v[i] = a[i % a.length] / 32767; if (m > 1) { let d = 0; for (let j = 0; j < 4; j++) d += v[(n - 1) * 4 + j] * v[n * 4 + j]; if (d < 0) for (let j = 0; j < 4; j++) v[n * 4 + j] *= -1 } tr.push(new T.QuaternionKeyframeTrack(o + '.quaternion', m > 1 ? te : [0], v)) }
    const p = B64(c.p, Int16Array), v = new Float32Array((n + 1) * 3); for (let i = 0; i < v.length; i++) v[i] = p[i % p.length] / 100 * e; tr.push(new T.VectorKeyframeTrack('Raiz.position', te, v)); r[k] = { c: new T.AnimationClip(k, c.dur, tr), dur: c.dur, passo: c.vel * c.dur * e }
  } return r;
}
function modelo(S, nome) {
  return uma(nome, () => {
    const d = S.rec.json('pessoas/' + nome), g = new T.BufferGeometry(), i16 = B64(d.p, Int16Array);
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(i16, x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(B64(d.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(B64(d.u, Float32Array), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(B64(d.si, Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(B64(d.sw, Uint8Array), 4, true)); g.setIndex(new T.BufferAttribute(B64(d.i, Uint16Array), 1));
    let i0 = 0; d.mats.forEach(([, n], i) => { g.addGroup(i0, n, i); i0 += n });
    const t = (n, c) => S.t('pessoas/' + nome + '_' + n, { cor: c }), mats = d.mats.map(([m]) => m === 'opacity' ? S.std({ map: t('opacity', 1), roughness: .72, alphaTest: .38, side: T.DoubleSide, envMapIntensity: .6 }) : S.std({ map: t(m + '_c', 1), normalMap: t(m + '_n'), roughness: 1, envMapIntensity: .9 }, { chave: 'gente' + (m === 'head'), uniforms: { tS: { value: t(m + '_s') } }, fp: 'uniform sampler2D tS;', forca: '1.35', f: { '#include <roughnessmap_fragment>': `float roughnessFactor=clamp(${m === 'head' ? '.68' : '.94'}-texture2D(tS,vMapUv).r*${m === 'head' ? '.55' : '.75'},.28,1.);` } }));
    return { d, g, mats };
  });
}
export function pessoa(S, nome, alt = 1) {
  const { d, g, mats } = modelo(S, nome), M = uma('mov' + QUEM[nome], () => S.rec.json('pessoas/mov_' + QUEM[nome]));
  const os = d.ossos.map(([n, , x, y, z, a, b, c, w]) => { const o = new T.Bone(); o.name = n; o.position.set(x, y, z); o.quaternion.set(a, b, c, w); return o }), R = new T.Group(); let raiz; d.ossos.forEach(([, p], i) => { if (p < 0) raiz = os[i]; else os[p].add(os[i]) });
  const c = new T.Group(); c.scale.setScalar(.01 * alt); c.add(raiz); const m = new T.SkinnedMesh(g, mats); c.add(m); raiz.updateMatrixWorld(true);
  const inv = os.map(o => { const a = new T.Matrix4(); for (let x = o; x && x !== c; x = x.parent) { x.updateMatrix(); a.premultiply(x.matrix) } return a.invert() }); m.bind(new T.Skeleton(os, inv), new T.Matrix4()); m.frustumCulled = false; m.layers.set(1); R.add(c);
  const o = Object.fromEntries(os.map(x => [x.name, x])), perna = o.L_Calf.position.length() + o.L_Foot.position.length(), K = uma('k' + nome, () => clipes(M, perna, new Set(os.map(x => x.name)))), mx = new T.AnimationMixer(c), A = {};
  for (const k in K) { A[k] = mx.clipAction(K[k].c); A[k].enabled = false }
  const p = { g: R, m, o, mx, A, passo: K.andar.passo * alt, corre: K.correr.passo * alt, durA: K.andar.dur, durC: K.correr.dur, estado: '' }; sombra(R, .62, .5, .55).layers.set(1);
  /* muda de movimento com uma transição de um terço de segundo */
  p.faz = (k, dt = .33) => { if (p.estado === k) return; for (const j in A) if (j !== k && A[j].enabled) A[j].fadeOut(dt); const a = A[k]; a.reset(); a.enabled = true; a.setEffectiveWeight(1); if (p.estado) a.fadeIn(dt); a.play(); p.estado = k }; p.faz('parado'); return p;
}
/* Multidão: grupos parados a conversar e pessoas a passear por trajetos livres de obstáculos */
export class Multidao {
  constructor(S, cena, grupos, passeios) {
    this.S = S; this.L = []; const R = sorte(12), nomes = ['vizinha', 'ana', 'rita', 'ines', 'pescador', 'rapaz', 'tiago', 'rui', 'edson']; let q = 0; const pega = () => nomes[(q++ * 5) % nomes.length], junta = x => { cena.add(x.p.g); this.L.push(x) };
    for (const [x, z, n, r0 = 0] of grupos.slice(0, S.q.grupos)) for (let i = 0; i < n; i++) { const a = r0 + i / n * 6.283, d = n === 1 ? 0 : .72 + n * .06, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (!S.livre(px, pz, .35)) continue; const p = pessoa(S, pega(), .96 + R() * .08); p.g.position.set(px, S.alt(px, pz) + .03, pz); p.g.rotation.y = n === 1 ? r0 : a + Math.PI + (R() - .5) * .4; const k = ['falar', 'parado', 'falar', 'olhar', 'parado', 'comando'][i % 6]; p.faz(k === 'comando' ? 'falar' : k); p.mx.update(R() * 12); junta({ p, x: px, z: pz }) }
    for (const t of passeios.slice(0, S.q.passeios)) { const pts = t.map(([x, z]) => new T.Vector3(x, 0, z)); const p = pessoa(S, pega(), .96 + R() * .08); p.faz('andar'); let tot = 0; const s = [0]; for (let i = 1; i < pts.length; i++) s.push(tot += pts[i].distanceTo(pts[i - 1])); junta({ p, pts, s, tot, u: R() * tot * 2, v: p.passo / p.durA, x: pts[0].x, z: pts[0].z }) }
  }
  anda(dt, cam, alvo) {
    this.k = (this.k || 0) + 1; for (let i = 0; i < this.L.length; i++) { const e = this.L[i], g = e.p.g, d = Math.hypot(g.position.x - cam.x, g.position.z - cam.z); g.visible = d < this.S.q.verGente; e.ac = (e.ac || 0) + dt;
      if (e.pts) { let par = alvo && Math.hypot(alvo.x - g.position.x, alvo.z - g.position.z) < 1.1; if (!par) e.u = (e.u + e.v * dt) % (e.tot * 2); const r = e.u > e.tot, u = r ? e.tot * 2 - e.u : e.u; let j = 1; while (j < e.s.length - 1 && e.s[j] < u) j++; const a = e.pts[j - 1], b = e.pts[j], k = (u - e.s[j - 1]) / (e.s[j] - e.s[j - 1]); const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; g.position.set(x, this.S.alt(x, z) + .03, z); let y = Math.atan2(b.x - a.x, b.z - a.z) + (r ? Math.PI : 0), dy = ((y - g.rotation.y) % 6.283 + 9.425) % 6.283 - Math.PI; g.rotation.y += dy * Math.min(1, dt * 5); e.p.faz(par ? 'parado' : 'andar') }
      if (!g.visible) continue; const cad = d < 18 ? 1 : d < 45 ? 2 : 4; if ((this.k + i) % cad === 0) { e.p.mx.update(Math.min(e.ac, .2)); e.ac = 0 } }
  }
  ocupa(x, z, r = .6) { return this.L.some(e => e.p.g.visible && Math.hypot(e.p.g.position.x - x, e.p.g.position.z - z) < r) }
}
