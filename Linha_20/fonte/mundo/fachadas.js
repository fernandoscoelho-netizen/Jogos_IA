/* Fachadas modeladas peça a peça a partir de fotografias dos locais: paredes com vãos abertos, cantarias, caixilhos,
   varandas, cornijas e beirais. Os dados de cada casa estão em casas.js; as fotografias usadas, em CREDITOS.md. */
import * as T from 'three';
import { Obra, sorte, tela } from './base.js';

export const hex = h => { const c = new T.Color(h); return [c.r, c.g, c.b] };
/* Tipos de vão: largura, altura, peitoril, arco (0 reto, 1 volta inteira, .2 abatido), caixilho, recuo */
export const VAOS = {
  g: { w: 1.12, h: 1.9, p: .85, a: 0, c: 'gui' }, G: { w: 1.12, h: 1.9, p: .85, a: .16, c: 'gui' }, s: { w: 1.16, h: 2.6, p: .04, a: 0, c: 'sac' }, S: { w: 1.16, h: 2.65, p: .04, a: .18, c: 'sac' }, A: { w: 1.2, h: 2.7, p: .04, a: 1, c: 'sac' },
  q: { w: .8, h: .85, p: .55, a: 0, c: 'peq' }, w: { w: 1.1, h: 1.35, p: .9, a: 0, c: 'gui' }, p: { w: 1.15, h: 2.55, p: 0, a: 0, c: 'por' }, P: { w: 1.4, h: 2.9, p: 0, a: 1, c: 'por' }, l: { w: 2, h: 2.6, p: .05, a: 0, c: 'loj' }, L: { w: 1.7, h: 2.9, p: .05, a: 1, c: 'loj' },
  x: { w: 2.1, h: 3.3, p: 0, a: 1, c: 'arc', r: .55 }, '-': null
};

export class Fachadas {
  constructor(S) { this.S = S; this.z = {}; this.cx = []; this.vd = []; this.gd = []; this.letr = []; this.toldos = []; this.tub = [] }
  /* acumulador de paredes: um por troço de 120 m */
  bloco(x, z) { return this.z[Math.floor((x + 6000) / 120) + '_' + Math.floor((z + 6000) / 120)] ??= { p: [], n: [], u: [], c: [], k: [], i: [], d: { p: [], n: [], u: [], c: [], k: [], i: [] } } }
  /* referencial da fachada: u para a direita de quem olha, v para cima, w para fora */
  ref(a, b, y) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; const f = { L, y, dx, dz, nx: -dz, nz: dx, x: a[0], z: a[1], b: this.bloco((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ang: Math.atan2(-dz, dx) }; f.pt = (u, v, w) => [f.x + dx * u + f.nx * w, f.y + v, f.z + dz * u + f.nz * w]; return f }
  /* quadrilátero em coordenadas da fachada; m = [material, padrão], cor linear */
  quad(f, q, n, cor, m, uv) { const o = this.dt ? f.b.d : f.b, k = o.p.length / 3; q.forEach((v, i) => { o.p.push(...f.pt(...v)); o.n.push(f.dx * n[0] + f.nx * n[2], n[1], f.dz * n[0] + f.nz * n[2]); uv ? o.u.push(...uv[i]) : Math.abs(n[2]) > .5 ? o.u.push(v[0], v[1]) : Math.abs(n[0]) > .5 ? o.u.push(v[2], v[1]) : o.u.push(v[0], v[2]); o.c.push(...cor); o.k.push(m[0], m[1] || 0) }); o.i.push(k, k + 1, k + 2, k, k + 2, k + 3) }
  frente(f, x0, x1, y0, y1, w, cor, m) { if (x1 - x0 > .001 && y1 - y0 > .001) this.quad(f, [[x0, y0, w], [x1, y0, w], [x1, y1, w], [x0, y1, w]], [0, 0, 1], cor, m) }
  /* caixa saliente: frente e quatro lados */
  caixa(f, x0, x1, y0, y1, w0, w1, cor, m) { this.frente(f, x0, x1, y0, y1, w1, cor, m); this.quad(f, [[x0, y1, w1], [x1, y1, w1], [x1, y1, w0], [x0, y1, w0]], [0, 1, 0], cor, m); this.quad(f, [[x0, y0, w0], [x1, y0, w0], [x1, y0, w1], [x0, y0, w1]], [0, -1, 0], cor, m); this.quad(f, [[x0, y0, w0], [x0, y0, w1], [x0, y1, w1], [x0, y1, w0]], [-1, 0, 0], cor, m); this.quad(f, [[x1, y0, w1], [x1, y0, w0], [x1, y1, w0], [x1, y1, w1]], [1, 0, 0], cor, m) }
  /* perfil [w, v] corrido ao longo da fachada (cornijas, sacadas e beirais) */
  perfil(f, x0, x1, y, pts, cor, m) {
    for (let i = 0; i < pts.length - 1; i++) { const [wa, va] = pts[i], [wb, vb] = pts[i + 1], l = Math.hypot(wb - wa, vb - va) || 1; this.quad(f, [[x0, y + va, wa], [x1, y + va, wa], [x1, y + vb, wb], [x0, y + vb, wb]], [0, -(wb - wa) / l, (vb - va) / l], cor, m) }
    for (const [x, s] of [[x0, -1], [x1, 1]]) for (let i = 1; i < pts.length - 1; i++) { const q = [[x, y + pts[0][1], pts[0][0]], [x, y + pts[i][1], pts[i][0]], [x, y + pts[i + 1][1], pts[i + 1][0]], [x, y + pts[i + 1][1], pts[i + 1][0]]]; this.quad(f, s > 0 ? q.reverse() : q, [s, 0, 0], cor, m) }
  }
  /* parede de um vão: enche à volta da abertura, faz o recuo e a cantaria */
  vao(f, x0, x1, y0, y1, V, par, mp, o) {
    const G = o.gran, mg = o.mg || [2], cx = (x0 + x1) / 2; if (!V) { this.frente(f, x0, x1, y0, y1, 0, par, mp); return }
    const w = Math.min(V.w, x1 - x0 - .16), a = cx - w / 2, b = cx + w / 2, p = y0 + V.p, h = Math.min(V.h, y1 - y0 - V.p - .12), t = p + h, fl = V.a * w / 2, R = fl ? (w * w / 4 + fl * fl) / (2 * fl) : 0, arc = x => fl ? t - R + Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) : t, n = V.a > .5 ? 8 : V.a ? 4 : 1, d = V.r || .2, g = o.g ?? .17, e = o.ge ?? .035;
    this.frente(f, x0, a, y0, y1, 0, par, mp); this.frente(f, b, x1, y0, y1, 0, par, mp); this.frente(f, a, b, y0, p, 0, par, mp);
    const cr = o.reveal || G, X = i => a + w * i / n;
    for (let i = 0; i < n; i++) { const u = X(i), v = X(i + 1), yu = arc(u), yv = arc(v); this.quad(f, [[u, yu, 0], [v, yv, 0], [v, y1, 0], [u, y1, 0]], [0, 0, 1], par, mp); const l = Math.hypot(v - u, yv - yu); this.quad(f, [[u, yu, -d], [v, yv, -d], [v, yv, 0], [u, yu, 0]], [(yv - yu) / l, -(v - u) / l, 0], cr, mg);
      if (g) { this.dt = 1; const N = q => { const k = R ? [(q - cx) / R, (arc(q) - (t - R)) / R] : [0, 1]; return k }, [nu, mu] = N(u), [nv, mv] = N(v), U = [u + nu * g * (fl ? 1 : 0), yu + mu * g], W = [v + nv * g * (fl ? 1 : 0), yv + mv * g]; this.quad(f, [[u, yu, e], [v, yv, e], [W[0], W[1], e], [U[0], U[1], e]], [0, 0, 1], G, mg); this.quad(f, [[U[0], U[1], e], [W[0], W[1], e], [W[0], W[1], 0], [U[0], U[1], 0]], [0, 1, 0], G, mg); this.dt = 0 } }
    const ta = arc(a); this.quad(f, [[a, p, 0], [a, p, -d], [a, ta, -d], [a, ta, 0]], [1, 0, 0], cr, mg); this.quad(f, [[b, p, -d], [b, p, 0], [b, ta, 0], [b, ta, -d]], [-1, 0, 0], cr, mg); this.quad(f, [[a, p, 0], [b, p, 0], [b, p, -d], [a, p, -d]], [0, 1, 0], cr, mg);
    if (g) { this.dt = 1; const yb = V.p > .3 ? p - g * .85 : y0; for (const [q, r] of [[a - g, a], [b, b + g]]) this.caixa(f, q, r, yb, ta + (fl ? 0 : g), 0, e, G, mg); if (V.p > .3) { this.frente(f, a, b, yb, p, e, G, mg); this.caixa(f, a - g - .03, b + g + .03, p - .09, p, 0, e + .06, G, mg) } if (o.front && V.p < 1.6) { const yy = t + g + .16; this.caixa(f, a - g - .12, b + g + .12, yy, yy + .1, 0, .2, G, mg); if (o.front > 1) { const q = [[a - g - .12, yy + .1, .1], [b + g + .12, yy + .1, .1], [cx, yy + .1 + w * .22, .1]]; this.quad(f, [...q, q[2]], [0, 0, 1], G, mg); for (const [s, x] of [[-1, a - g - .16], [1, b + g + .16]]) { const A = [x, yy + .1, 0], B = [x, yy + .1, .24], C = [cx, yy + .16 + w * .24, .24], D = [cx, yy + .16 + w * .24, 0]; this.quad(f, s < 0 ? [B, C, D, A] : [C, B, A, D], [s * .4, .9, 0], G, mg); this.quad(f, s < 0 ? [[x, yy + .02, .24], [cx, yy + .08 + w * .24, .24], C, B] : [[cx, yy + .08 + w * .24, .24], [x, yy + .02, .24], B, C], [0, 0, 1], G, mg) } } } }
    this.dt = 0;
    /* peça do caixilho: instância */
    this.cx.push([...f.pt(cx, p, -d + .045), f.ang, w, t - p, fl, V.c, o.cx || 0xe9e7df, o.luz ?? .42, V.d || 0]); return { a, b, p, t, cx, w };
  }
  /* varanda de laje de granito com guarda de ferro */
  varanda(f, x0, x1, y, pr, tipo, G, cor, alt = 1.02) {
    this.dt = 1; this.perfil(f, x0, x1, y, [[0, -.26], [.08, -.24], [pr, -.12], [pr, 0], [0, 0]], G, [2]); const n = Math.max(2, Math.round((x1 - x0) / 1.7)); for (let i = 0; i < n; i++) { const c = x0 + (x1 - x0) * (i + .5) / n; this.perfil(f, c - .09, c + .09, y - .15, [[0, -.42], [.13, -.28], [pr * .8, 0]], G, [2]) } this.dt = 0;
    const w = pr - .06, P = (u, q) => f.pt(u, y, q); this.gd.push([P(x0 + .04, w), P(x1 - .04, w), alt, tipo, cor], [P(x0 + .04, 0), P(x0 + .04, w), alt, tipo, cor], [P(x1 - .04, w), P(x1 - .04, 0), alt, tipo, cor]);
  }
  cornija(f, x0, x1, y, s, G, m = [2]) { this.dt = 1; this.perfil(f, x0, x1, y, [[.02, -.34 * s - .08], [.05 * s, -.3 * s], [.16 * s, -.2 * s], [.36 * s, -.1 * s], [.36 * s, 0], [0, .03]], G, m); this.dt = 0 }
  /* beiral de telha com caleira */
  beiral(f, x0, x1, y, pr, cor) { const c = cor || [.42, .34, .28]; this.quad(f, [[x0, y - .03, 0], [x1, y - .03, 0], [x1, y - .12, pr], [x0, y - .12, pr]].reverse(), [0, -1, 0], c, [3]); this.quad(f, [[x0, y - .12, pr], [x1, y - .12, pr], [x1, y - .03, pr], [x0, y - .03, pr]], [0, 0, 1], c, [3]); this.quad(f, [[x0, y - .03, pr + .05], [x1, y - .03, pr + .05], [x1, y + .22 + pr * .32, -.1], [x0, y + .22 + pr * .32, -.1]], [0, .92, .38], [1, 1, 1], [5]); this.quad(f, [[x0, y - .1, pr + .05], [x1, y - .1, pr + .05], [x1, y - .02, pr + .05], [x0, y - .02, pr + .05]], [0, 0, 1], [.8, .8, .8], [5]); for (const [x, s] of [[x0, -1], [x1, 1]]) this.quad(f, [[x, y - .12, pr + .05], [x, y - .03, 0], [x, y + .22 + pr * .32, -.1], [x, y - .03, pr + .05]], [s, 0, 0], c, [3]) }

  /* Fachada completa. d: descrição da casa (ver casas.js). Devolve a altura total. */
  casa(a, b, y, d) {
    if (d.av) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * d.av, z = (b[0] - a[0]) / l * d.av; a = [a[0] + x, a[1] + z]; b = [b[0] + x, b[1] + z] }
    const f = this.ref(a, b, y), G = hex(d.gran || '#a79f90'), n = d.n, R = sorte(Math.round(a[0] * 31 + a[1] * 17)), cu = d.cun ?? .32, L = f.L; let v = 0; const V0 = typeof d.pisos === 'function' ? d.pisos(n) : d.pisos;
    this.frente(f, 0, L, -(d.fd ?? 2.5), 0, 0, G, [2]);
    if (d.muro) { const m = d.muro, F = d.fd ?? 2.5; this.quad(f, [[-.4, 0, 0], [L + .4, 0, 0], [L + .4, 0, m], [-.4, 0, m]].reverse(), [0, 1, 0], G, [2]); this.frente(f, -.4, L + .4, -F, .95, m, G, [2]); this.quad(f, [[-.4, .95, m + .05], [L + .4, .95, m + .05], [L + .4, .95, m - .5], [-.4, .95, m - .5]], [0, 1, 0], G, [2]); this.quad(f, [[-.4, 0, m - .45], [L + .4, 0, m - .45], [L + .4, .95, m - .45], [-.4, .95, m - .45]], [0, 0, -1], G, [2]); for (const [x, s] of [[-.4, -1], [L + .4, 1]]) this.quad(f, [[x, -F, 0], [x, -F, m], [x, .95, m], [x, 0, 0]], [s, 0, 0], G, [2]) }
    V0.forEach((p, i) => {
      const y1 = v + p.h, par = p.cor ? hex(p.cor) : d.cor ? hex(d.cor) : G, mp = p.m ? [p.m, p.t || 0] : p.cor || !d.cor || p.gr ? (p.gr || !p.cor ? [2] : [0]) : [d.m ?? 0, d.t || 0], cp = p.gr ? G : par, seq = p.v || 'g', N = seq.length > 1 ? seq.length : p.n || n, bw = (L - 2 * (p.mar ?? d.mar ?? 0)) / N, m0 = p.mar ?? d.mar ?? 0, o = { gran: G, g: p.g ?? d.g, ge: d.ge, front: p.front, cx: p.cx || d.cx, luz: p.luz ?? d.luz, reveal: d.reveal, mg: d.mg };
      if (m0) { this.frente(f, 0, m0, v, y1, 0, cp, mp); this.frente(f, L - m0, L, v, y1, 0, cp, mp) }
      const cent = []; for (let k = 0; k < N; k++) { const ch = seq.length > 1 ? seq[k] : seq, B = VAOS[ch], Vv = B && { ...B, ...(p.c ? { c: p.c } : 0), ...(p.w && ch !== 'p' ? { w: p.w } : 0), ...(p.wh && ch !== 'p' ? { h: p.wh } : 0), ...(ch === 'p' || ch === 'P' ? { d: p.d ?? [0x17382a, 0x4c1a1c, 0x3b2a20, 0x23303a, 0x5a2a1c][Math.abs(Math.round(a[0] * 7 + a[1])) % 5] } : 0), ...(p.ps !== undefined ? { p: p.ps } : 0), ...(p.a !== undefined ? { a: p.a } : 0), ...(p.r ? { r: p.r } : 0) }; const mei = d.meia && i && i <= d.meia[2] && k / N < d.meia[1], q = this.vao(f, m0 + k * bw, m0 + (k + 1) * bw, v, y1, Vv, mei ? hex(d.meia[0]) : cp, mei ? [2] : mp, o); if (q) cent.push(q) }
      if (p.b) { const pr = p.bp || .62, cg = p.bc ?? d.ferro ?? 0x1c2422, tp = p.bt ?? d.bt ?? 0; if (p.b === 'c') this.varanda(f, p.bx?.[0] ?? .12, L - (p.bx?.[1] ?? .12), v, pr, tp, G, cg); else cent.forEach(q => this.varanda(f, q.a - .3, q.b + .3, v, pr, tp, G, cg)) }
      if (p.gc) cent.forEach(q => this.gd.push([f.pt(q.a - .02, v + .05, .05), f.pt(q.b + .02, v + .05, .05), 1, p.bt ?? d.bt ?? 0, p.bc ?? d.ferro ?? 0x1c2422]));
      if (p.fx) this.caixa(f, 0, L, y1 - .2, y1 + .02, 0, .09, G, [2]); if (p.corn) this.cornija(f, -.08, L + .08, y1 + .02, p.corn, G); v = y1;
    });
    if (d.pil > 1) for (let k = 1; k < n; k++) { const x = L * k / n; this.caixa(f, x - .2, x + .2, V0[0].h, v - .3, 0, .06, G, [2]) }
    if (cu && !d.semcun) { const ct = d.cunAte ?? v; for (const x of [0, L - cu]) this.caixa(f, x, x + cu, 0, ct - .02, 0, .045, G, [2]) }
    if (d.beiral !== 0) this.beiral(f, -.1, L + .1, v, d.beiral ?? .55, d.bcor && hex(d.bcor));
    if (d.tubo !== 0 && L > 2.5) this.tub.push(f.pt(L - .06, 0, .1).concat(v)); if (d.capela || d.igreja) this.frontao(f, L, v, d, G); for (const t of d.trap || []) this.agua(a, b, y + v, t * L, d.trapCor || d.cor, G); (d.letras || []).forEach(l => this.letr.push([f, l])); (d.toldos || []).forEach(l => this.toldos.push([f, l]));
    return v;
  }

  /* Frontão de capela ou igreja: empena com cornijas, cruz, pináculos e sineira */
  frontao(f, L, v, d, G) {
    const h = L * (d.igreja ? .34 : .3), c = L / 2, par = d.cor ? hex(d.cor) : G, mp = [d.m ?? 0, d.t || 0]; for (const [w, s] of [[0, 1], [-.45, -1]]) this.quad(f, [[0, v, w], [L, v, w], [c, v + h, w], [c, v + h, w]], [0, 0, s], par, mp);
    for (const s of [-1, 1]) { const x = c + s * (c + .2), q = (w0, w1, a, b, n) => this.quad(f, [[x, v + a, w0], [c, v + h + a, w0], [c, v + h + b, w1], [x, v + b, w1]], n, G, [2]), k = h / c; q(.32, .32, -.05, .3, [0, 0, 1]); q(.32, -.6, .3, .3, [s * k, 1, 0]); q(0, .32, -.05, -.05, [-s * k, -1, 0]); q(-.6, -.6, -.05, .3, [0, 0, -1]) }
    const pin = (x, y, r, H) => { this.caixa(f, x - r, x + r, y, y + H * .35, -.4, .1, G, [2]); for (const [a, b] of [[1, .55], [.6, .1]]) { const y0 = y + H * (a > .9 ? .35 : .6), y1 = y + H * (a > .9 ? .6 : 1), m = -.15; for (const [n, p] of [[[0, .2, 1], [[-1, 1], [1, 1]]], [[0, .2, -1], [[1, -1], [-1, -1]]], [[1, .2, 0], [[1, 1], [1, -1]]], [[-1, .2, 0], [[-1, -1], [-1, 1]]]]) this.quad(f, [[x + p[0][0] * r * a, y0, m + p[0][1] * r * a], [x + p[1][0] * r * a, y0, m + p[1][1] * r * a], [x + p[1][0] * r * b, y1, m + p[1][1] * r * b], [x + p[0][0] * r * b, y1, m + p[0][1] * r * b]], n, G, [2]) } };
    this.caixa(f, c - .3, c + .3, v + h + .2, v + h + .75, -.45, .15, G, [2]); this.caixa(f, c - .07, c + .07, v + h + .75, v + h + 2.3, -.2, -.06, G, [2]); this.caixa(f, c - .45, c + .45, v + h + 1.65, v + h + 1.79, -.2, -.06, G, [2]); if (d.igreja) for (const x of [.55, 1.7, 2.85, L - 2.85, L - 1.7, L - .55]) pin(x, v + Math.min(x, L - x) * h / c * .9, .4, 3.4); else { const x = L - .75; for (const e of [-.6, .42]) this.caixa(f, x + e, x + e + .18, v, v + 1.9, -.5, .05, G, [2]); this.caixa(f, x - .75, x + .75, v + 1.9, v + 2.15, -.55, .1, G, [2]); this.caixa(f, x - .22, x + .22, v + 1.05, v + 1.6, -.42, -.05, [.2, .15, .07], [3]) }
  }
  /* água-furtada com janela, recuada sobre o telhado */
  agua(a, b, y, u, cor, G) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, r = .75, w = 1, A = [a[0] + dx * (u - w) - nx * r, a[1] + dz * (u - w) - nz * r], f = this.ref(A, [A[0] + dx * 2 * w, A[1] + dz * 2 * w], y), c = hex(cor || '#8a8478'), m = [cor ? 0 : 4]; this.vao(f, 0, 2 * w, -.2, 2.05, { ...VAOS.w, w: 1, h: 1.35, p: .55 }, c, m, { gran: G, g: .08 });
    for (const [x, s] of [[0, -1], [2 * w, 1]]) this.quad(f, [[x, -.2, 0], [x, -.2, -2.8], [x, 2.05, -2.8], [x, 2.05, 0]], [s, 0, 0], c, m); for (const s of [0, 1]) this.quad(f, [[s ? 2 * w + .2 : -.2, 1.95, .25], [w, 2.75, .25], [w, 2.75, -3.2], [s ? 2 * w + .2 : -.2, 1.95, -3.2]], [s ? .6 : -.6, .8, 0], [1, 1, 1], [5]); this.quad(f, [[0, 2.05, 0], [2 * w, 2.05, 0], [w, 2.7, 0], [w, 2.7, 0]], [0, 0, 1], c, m)
  }

  /* Malhas finais */
  fecha() {
    const S = this.S, g = new T.Group(); g.name = 'fachadas'; const F = (a, n) => new T.Float32BufferAttribute(a, n), m = materialParede(S);
    S.longe = []; for (const k in this.z) for (const o of [this.z[k], this.z[k].d]) { if (!o.i.length) continue; const G = new T.BufferGeometry(); G.setAttribute('position', F(o.p, 3)); G.setAttribute('normal', F(o.n, 3)); G.setAttribute('uv', F(o.u, 2)); G.setAttribute('color', F(o.c, 3)); G.setAttribute('aK', F(o.k, 2)); G.setIndex(o.i); G.computeBoundingSphere(); const M = new T.Mesh(G, m); g.add(M); if (!o.d) { M.layers.set(1); S.longe.push([M, G.boundingSphere, 0, 260]) } }
    caixilhos(S, g, this.cx); guardas(S, g, this.gd); const tb = {}; for (const t of this.tub) (tb[Math.floor(t[0] / 120) + '_' + Math.floor(t[2] / 120)] ??= new Obra()).cil('t', .045, .045, t[3], t[0], t[1] + t[3] / 2, t[2], 5); for (const k in tb) { const m = new T.Mesh(tb[k].geo('t'), S.mTubo ??= S.std({ color: 0x6d6a63, roughness: .6, metalness: .3 })); m.layers.set(1); g.add(m) } letras(S, g, this.letr); toldos(S, g, this.toldos); return g;
  }
}

/* Material único das paredes: 0 reboco pintado, 1 azulejo, 2 granito aparelhado, 3 ferro ou madeira pintada, 4 zinco ou ripado, 5 telha */
export function materialParede(S) {
  if (S.mPar) return S.mPar; const pad = padroes();
  return S.mPar = S.std({ color: 0xffffff, vertexColors: true, side: T.DoubleSide }, {
    chave: 'parede', vp: 'attribute vec2 aK;varying vec2 vU;flat varying vec2 vK;', vm: 'vU=uv;vK=aK;', uniforms: { tRb: { value: S.t('reboco_c', { cor: 1 }) }, tGr: { value: S.t('silhar_c', { cor: 1 }) }, tGn: { value: S.t('silhar_n') }, tTe: { value: S.t('telha_c', { cor: 1 }) }, tPd: { value: pad } },
    fp: 'varying vec2 vU;flat varying vec2 vK;uniform sampler2D tRb,tGr,tGn,tTe;uniform mediump sampler2DArray tPd;float gR;vec2 gQ;',
    f: {
      '#include <map_fragment>': `{float k=vK.x;vec2 q=vU;gQ=vec2(0.);float s=vn(q*.45+vWP.xz*.21)*.6+vn(q*1.9+7.)*.4,es=vn(vec2(q.x*1.4,q.y*.13)+vWP.x*.1);vec3 c=diffuseColor.rgb;gR=.9;
        if(k<.5){c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.86);c*=texture2D(tRb,q/2.6).rgb*1.3*(.80+.26*s)*(1.-.13*smoothstep(.5,.95,es));}
        else if(k<1.5){c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.82);vec2 t=q/.145;vec4 a=texture(tPd,vec3(t,vK.y));float d=smoothstep(.35,.05,max(fwidth(t.x),fwidth(t.y)));vec3 b=mix(vec3(.80,.79,.74),c,a.r);vec2 e=abs(fract(t)-.5);float j=smoothstep(.485,.497,max(e.x,e.y))*d;c=mix(b,vec3(.55,.53,.49),j*.55)*(.86+.2*s)*(1.+.07*(h1(floor(t))-.5)*d);gR=mix(.36,.6,s);gQ=(vec2(h1(floor(t)+3.),h1(floor(t)+9.))-.5)*.05*d;}
        else if(k<2.5){vec3 g=mix(texture2D(tGr,q/2.9).rgb,texture2D(tGr,q/2.9,6.).rgb,.35);g/=vec3(.265,.226,.171);c*=mix(vec3(1.),g,.62)*(.84+.3*s)*(1.-.2*smoothstep(.45,.9,es));gQ=(texture2D(tGn,q/2.9).xy*2.-1.)*.55;gR=.86;}
        else if(k<3.5){c*=.92+.16*s;gR=.5;}
        else if(k<4.5){float r=mix(abs(fract(q.x/.16)-.5)*2.,.5,smoothstep(.2,.6,fwidth(q.x/.16)));c*=(.66+.4*r)*(.85+.25*s);gR=.55;gQ=vec2((step(.5,fract(q.x/.16))-.5)*.8*smoothstep(.6,.2,fwidth(q.x/.16)),0.);}
        else {vec2 z=vec2(q.x,-vU.y)/2.2;vec3 t=mix(texture2D(tTe,z).rgb,texture2D(tTe,z,5.).rgb,.85*smoothstep(.04,.2,max(fwidth(z.x),fwidth(z.y))));c*=t*vec3(1.6,1.75,1.3)*(.85+.5*s);gR=.92;}
        float yb=vWP.y-texture2D(uLuz,(vWP.xz-uO.xy)*uO.zw).a*110.;c*=mix(.62,1.,smoothstep(.0,1.1,yb));diffuseColor.rgb=c;}`,
      '#include <roughnessmap_fragment>': 'float roughnessFactor=gR;',
      '#include <normal_fragment_maps>': '{vec3 tx=normalize(dFdx(-vViewPosition)*dFdy(vU.y)-dFdy(-vViewPosition)*dFdx(vU.y)+1e-6),ty=normalize(cross(normal,tx));normal=normalize(normal+tx*gQ.x*sign(dFdx(vU.x)*dFdy(vU.y)-dFdy(vU.x)*dFdx(vU.y)+1e-9)+ty*gQ.y);}'
    }
  });
}
/* Padrões de azulejo observados nas fachadas: máscara da cor sobre fundo branco-creme */
function padroes() {
  const N = 128, K = 8, D = new Uint8Array(N * N * K * 4), des = [
    x => { x.fillRect(0, 0, N, N); x.fillStyle = '#000'; x.globalAlpha = .22; x.beginPath(); x.moveTo(N / 2, 10); x.lineTo(N - 10, N / 2); x.lineTo(N / 2, N - 10); x.lineTo(10, N / 2); x.fill() }, /* 0 relevo monocromo em losango */
    x => { for (const [a, b] of [[0, 0], [N, 0], [0, N], [N, N]]) { x.beginPath(); x.arc(a, b, 46, 0, 7); x.fill() } x.fillStyle = '#000'; for (const [a, b] of [[0, 0], [N, 0], [0, N], [N, N]]) { x.beginPath(); x.arc(a, b, 30, 0, 7); x.fill() } x.fillStyle = '#fff'; x.beginPath(); x.arc(N / 2, N / 2, 17, 0, 7); x.fill(); for (let i = 0; i < 4; i++) { x.save(); x.translate(N / 2, N / 2); x.rotate(i * Math.PI / 2); x.beginPath(); x.ellipse(0, -32, 7, 15, 0, 0, 7); x.fill(); x.restore() } }, /* 1 flor e quartos de círculo */
    x => { x.lineWidth = 9; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 128, 128); x.moveTo(i * 64 + 128, 0); x.lineTo(i * 64, 128); x.stroke() } x.fillRect(N / 2 - 9, N / 2 - 9, 18, 18) }, /* 2 malha diagonal */
    x => { x.beginPath(); x.moveTo(N / 2, 0); x.lineTo(N, N / 2); x.lineTo(N / 2, N); x.lineTo(0, N / 2); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(N / 2, N / 2, 26, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(N / 2, N / 2, 11, 0, 7); x.fill() }, /* 3 estrela */
    x => { x.fillRect(0, 0, N, N) }, /* 4 liso */
    x => { x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 64, 0, 7); x.stroke(); x.beginPath(); x.arc(N, N, 64, 0, 7); x.stroke(); x.beginPath(); x.arc(N, 0, 30, 0, 7); x.fill(); x.beginPath(); x.arc(0, N, 30, 0, 7); x.fill() }, /* 5 arcos */
    x => { x.fillRect(0, 0, N, 14); x.fillRect(0, 0, 14, N); x.fillRect(36, 36, 56, 56); x.fillStyle = '#000'; x.fillRect(54, 54, 20, 20) }, /* 6 quadrados */
    x => { x.fillRect(0, 0, N, N); x.fillStyle = '#000'; for (let i = 0; i < 4; i++) { x.save(); x.translate(N / 2, N / 2); x.rotate(i * Math.PI / 2 + .785); x.beginPath(); x.ellipse(0, -40, 9, 24, 0, 0, 7); x.fill(); x.restore() } } /* 7 folhas claras */
  ];
  des.forEach((fn, k) => { const c = tela(N, N, x => { x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.fillStyle = x.strokeStyle = '#fff'; fn(x) }); D.set(c.getContext('2d').getImageData(0, 0, N, N).data, k * N * N * 4) });
  const t = new T.DataArrayTexture(D, N, N, K); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/* Caixilhos: cada tipo tem uma malha unitária (largura e altura 1) com travessas de espessura real acertada no sombreador */
function caixilhos(S, g, L) {
  const tipos = {}; for (const l of L) if (l[7] !== 'nada') (tipos[l[7]] ??= []).push(l);
  /* barras: [x0, y0, x1, y1, saliência] em frações, com espessura em metros somada (e0..e3) */
  const DES = {
    gui: () => { const b = []; bord(b, .07); b.push(h(.5, .055, .02)); for (const x of [1 / 3, 2 / 3]) b.push(v(x, .022, .008)); for (const y of [1 / 6, 1 / 3, 2 / 3, 5 / 6]) b.push(h(y, .022, .008)); return b },
    peq: () => { const b = []; bord(b, .06); b.push(v(.5, .035, .012), h(.5, .025, .008)); return b },
    sac: () => { const b = []; bord(b, .075); b.push(v(.5, .09, .02), h(.8, .07, .02)); for (const x of [.25, .75]) b.push(v(x, .02, .006)); for (const y of [.42, .61]) b.push(h(y, .022, .008)); b.push([0, 0, 1, .2, .07, .02, -.07, 0, .012]); return b },
    loj: () => { const b = []; bord(b, .08); b.push(h(.78, .07, .02), v(.5, .06, .02)); return b },
    por: () => { const b = []; bord(b, .06); b.push([0, 0, 1, .8, .05, .0, -.05, 0, .01], v(.5, .03, .03), h(.8, .06, .03)); for (const x of [.12, .62]) for (const y of [.06, .44]) b.push([x, y, x + .26, y + .3, 0, 0, 0, 0, .035]); return b },
    arc: () => { const b = []; bord(b, .09); b.push(v(.5, .07, .02), h(.66, .08, .02), v(.25, .035, .01), v(.75, .035, .01)); return b },
    ind: () => { const b = []; bord(b, .07); for (let i = 1; i < 6; i++) b.push(v(i / 6, .028, .01)); for (let i = 1; i < 8; i++) b.push(h(i / 8, .028, .01)); return b },
    mer: () => { const b = []; bord(b, .1); for (let i = 1; i < 5; i++) b.push(v(i / 5, .05, .02)); for (let i = 1; i < 14; i++) b.push(h(i / 14, .02, .004)); return b },
    cega: () => []
  }, v = (x, e, s) => [x, 0, x, 1, -e / 2, 0, e / 2, 0, s], h = (y, e, s) => [0, y, 1, y, 0, -e / 2, 0, e / 2, s], bord = (b, e) => b.push([0, 0, 0, 1, 0, 0, e, 0, .02], [1, 0, 1, 1, -e, 0, 0, 0, .02], [0, 0, 1, 0, 0, 0, 0, e, .02], [0, 1, 1, 1, 0, -e, 0, 0, .02]);
  const geoB = (bs, simples) => { if (simples) bs = bs.filter(b => Math.max(Math.abs(b[6] - b[4]), Math.abs(b[7] - b[5])) > .03 || b[2] - b[0] > .2 && b[3] - b[1] > .1);  const P = [], A = [], N = [], I = [], q = (a, n) => { const k = P.length / 3; a.forEach(([x, y, z, ex, ey]) => { P.push(x, y, z); A.push(ex, ey); N.push(...n) }); I.push(k, k + 1, k + 2, k, k + 2, k + 3) }; for (const [x0, y0, x1, y1, a, b, c, d, s] of bs) { const A0 = [x0, y0, s, a, b], B0 = [x1, y0, s, c, b], C0 = [x1, y1, s, c, d], D0 = [x0, y1, s, a, d], bk = r => [r[0], r[1], -.03, r[3], r[4]]; q([A0, B0, C0, D0], [0, 0, 1]); if (s > .009 && !simples) { q([bk(A0), A0, D0, bk(D0)], [-1, 0, 0]); q([B0, bk(B0), bk(C0), C0], [1, 0, 0]); q([D0, C0, bk(C0), bk(D0)], [0, 1, 0]); q([bk(A0), bk(B0), B0, A0], [0, -1, 0]) } } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('aE', new T.Float32BufferAttribute(A, 2)); G.setIndex(I); return G };
  /* a flecha do arco corta o caixilho e o vidro no sombreador */
  const arco = { vp: 'attribute vec2 aE;attribute vec3 aW;varying vec3 vL;varying vec3 vW;', vm: '', chave: 'caixilho', fp: 'varying vec3 vL;varying vec3 vW;', f: { '#include <map_fragment>': 'if(vW.z>.01){float R=(vW.x*vW.x*.25+vW.z*vW.z)/(2.*vW.z),y=vL.y-(vW.y-R);if(y>0.&&length(vec2(vL.x,y))>R+.005)discard;}' } };
  const mC = S.std({ color: 0xffffff, roughness: .5, side: T.DoubleSide }, arco), oc = mC.onBeforeCompile; mC.onBeforeCompile = (s, r) => { oc.call(mC, s, r); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3((position.x-.5)*aW.x+aE.x,position.y*aW.y+aE.y,position.z);vL=transformed;vW=aW;') };
  const vid = { ...arco, chave: 'vidro', vp: arco.vp + 'attribute vec3 aL;varying vec3 vR;', vm: 'vR=aL;', fp: arco.fp + 'varying vec3 vR;vec3 gE;', f: {
    '#include <map_fragment>': arco.f['#include <map_fragment>'] + `{float r=vR.x,ac=step(1.-vR.y,r),t=vR.z,x=vL.x/vW.x,y=vL.y/vW.y;vec3 q=mix(vec3(1.,.50,.18),vec3(1.,.74,.42),fract(r*13.));
      float cort=step(.45,fract(r*7.)),ab=.12+.3*fract(r*17.),pr=cort*smoothstep(ab-.02,ab+.03,abs(x)),dob=.8+.2*sin(vL.x*46.+sin(vL.y*2.+r*9.)*1.5)*(1.-smoothstep(.7,2.2,fwidth(vL.x*46.))),boca=step(8.,vW.x);pr*=1.-boca;
      vec3 vd=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float in_=.35+.9*smoothstep(.1,.95,y)*(.6+.4*vn(vec2(x*3.+r*40.+vd.x*2.,y*2.+vd.y*2.)));
      if(t>.5){float pr_=vn(vec2(vL.x*4.+vd.x*3.,floor(vL.y/.42)*7.+r*30.));in_=.55+.7*step(.55,fract(vL.y/.42))*pr_+.5*smoothstep(.7,1.,y);pr=0.;}
      gE=q*ac*mix(vec3(in_),vec3(.62*dob),pr)*(.35+.75*fract(r*29.));diffuseColor.rgb=mix(vec3(.02,.026,.034),vec3(.34,.32,.28)*dob,pr*(1.-ac)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.045,.04)*(1.4-y),boca);}`,
    '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(.06,1.,step(8.,vW.x));', '#include <normal_fragment_maps>': 'normal=normalize(normal+(vec3(h1(floor(vL.xy*vec2(3.,2.))+vR.x*50.),h1(floor(vL.xy*vec2(3.,2.))+vR.x*90.),.5)-.5)*.035*(1.-smoothstep(.25,.8,fwidth(vL.x*3.)+fwidth(vL.y*2.)))*step(vW.x,8.));', '#include <emissivemap_fragment>': 'totalEmissiveRadiance+=gE*1.15;' } };
  const mV = S.std({ color: 0xffffff, envMapIntensity: 1.3 }, vid), ov = mV.onBeforeCompile; mV.onBeforeCompile = (s, r) => { ov.call(mV, s, r); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3((position.x-.5)*aW.x,position.y*aW.y,position.z);vL=transformed;vW=aW;') };
  const pv = new T.PlaneGeometry(1, 1); pv.translate(.5, .5, -.028); pv.setAttribute('aE', new T.Float32BufferAttribute(new Float32Array(8), 2));
  const passo = 130; for (const t in tipos) { const gr = {}; tipos[t].forEach(l => (gr[Math.floor(l[0] / passo) + '_' + Math.floor(l[2] / passo)] ??= []).push(l)); const bs = (DES[t] || DES.gui)(), base = geoB(bs), simp = geoB(bs, 1); for (const k in gr) { const A = gr[k], o = new T.Object3D(), c = new T.Color(), aW = new T.InstancedBufferAttribute(new Float32Array(A.flatMap(l => [l[4], l[5], l[6]])), 3), aL = new T.InstancedBufferAttribute(new Float32Array(A.flatMap(l => { const r = Math.abs(Math.sin(l[0] * 12.9898 + l[1] * 78.233 + l[2] * 37.719) * 43758.5453) % 1; return [r, l[9], t === 'loj' || t === 'arc' ? 1 : 0] })), 3);
    for (const [G0, M, cam, d0, d1] of [[base, mC, 1, 0, 75], [simp, mC, 1, 75, 420], [pv, mV, 0]]) { const G = G0.clone(); if (!G.index?.count) continue; G.setAttribute('aW', aW); G.setAttribute('aL', aL); const m = new T.InstancedMesh(G, M, A.length); A.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.rotation.y = l[3]; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (cam) m.setColorAt(i, c.setHex(t === 'por' && l[10] ? l[10] : l[8])) }); const s = new T.Sphere(), bx = new T.Box3(); A.forEach(l => bx.expandByPoint(new T.Vector3(l[0], l[1], l[2]))); bx.expandByScalar(5); bx.getBoundingSphere(s); m.boundingSphere = s; m.layers.set(cam); g.add(m); if (cam) S.longe.push([m, s, d0, d1]) } } }
}

/* Guardas de ferro forjado: seis desenhos numa textura */
export function texturaGuardas(S) {
  if (S.gdT) return S.gdT; const W = 512, H = 1024, h = 170; const t = new T.CanvasTexture(tela(W, H, x => {
    x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round'; for (let k = 0; k < 6; k++) { x.save(); x.beginPath(); x.rect(0, k * h, W, h); x.clip(); x.translate(0, k * h); const ln = (a, b, c, d, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() }, bar = (n, y0, y1, w = 5) => { for (let i = 0; i < n; i++) ln((i + .5) * W / n, y0, (i + .5) * W / n, y1, w) }, ar = (a, b, r, w = 4, s = 0, e = 7) => { x.lineWidth = w; x.beginPath(); x.arc(a, b, r, s, e); x.stroke() };
      ln(0, 8, W, 8, 13); ln(0, h - 12, W, h - 12, 9);
      if (k === 0) { bar(18, 8, h - 12); ln(0, 34, W, 34, 5); for (let i = 0; i < 18; i++) ar((i + .5) * W / 18 + W / 36, 21, 9, 3) }
      if (k === 1) { ln(0, 40, W, 40, 5); ln(0, h - 42, W, h - 42, 5); bar(16, 8, h - 12, 4); for (let i = 0; i < 8; i++) { const c = (i + .5) * W / 8; ar(c, 82, 20, 4); ar(c, 82, 9, 4); ar(c, 24, 11, 3); ar(c, h - 27, 10, 3) } }
      if (k === 2) { for (let i = 0; i < 8; i++) { const c = (i + .5) * W / 8; ln(c - 32, 8, c - 32, h - 12, 5); x.lineWidth = 5; x.beginPath(); x.moveTo(c - 28, h - 14); x.bezierCurveTo(c + 26, h - 60, c + 26, 100, c, 82); x.bezierCurveTo(c - 26, 64, c - 26, 34, c + 26, 12); x.stroke(); ar(c - 13, 52, 9, 4); ar(c + 12, 112, 9, 4) } }
      if (k === 3) { bar(26, 8, h - 12, 4) }
      if (k === 4) { for (let i = 0; i < 6; i++) { const a = i * W / 6, b = a + W / 6; ln(a, 8, a, h - 12, 7); ln(a, 8, b, h - 12, 5); ln(b, 8, a, h - 12, 5); ar((a + b) / 2, 82, 17, 5) } }
      if (k === 5) { bar(20, 40, h - 12, 5); ln(0, 40, W, 40, 6); for (let i = 0; i < 10; i++) { const c = (i + .5) * W / 10; ar(c, 40, 24, 4, Math.PI, 0); x.beginPath(); x.arc(c, 26, 5, 0, 7); x.fill() } } x.restore() }
  })); t.anisotropy = Math.max(4, S.q.aniso); return S.gdT = t;
}
export function guardas(S, g, L) {
  const tx = texturaGuardas(S), por = {}; for (const [a, b, h, k, cor] of L) { const c = `${Math.floor(a[0] / 90)}_${Math.floor(a[2] / 90)}`, o = por[c] ??= { p: [], n: [], u: [], c: [], i: [], ob: [] }, l = Math.hypot(b[0] - a[0], b[2] - a[2]), i = o.p.length / 3, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, r = l / 2.1, v1 = 1 - k * 170 / 1024 - .002, v0 = 1 - (k + 1) * 170 / 1024 + .004, C = new T.Color(cor); o.p.push(a[0], a[1], a[2], b[0], b[1], b[2], b[0], b[1] + h, b[2], a[0], a[1] + h, a[2]); for (let q = 0; q < 4; q++) { o.n.push(nx, 0, nz); o.c.push(C.r, C.g, C.b) } o.u.push(0, v0, r, v0, r, v1, 0, v1); o.i.push(i, i + 1, i + 2, i, i + 2, i + 3); o.ob.push([a, b, h, [C.r, C.g, C.b]]) }
  const m = S.std({ vertexColors: true, alphaMap: tx, alphaTest: .3, side: T.DoubleSide, roughness: .5, metalness: .35 }), mb = S.std({ vertexColors: true, roughness: .5, metalness: .35 }); tx.wrapS = T.RepeatWrapping;
  for (const k in por) { const o = por[k], G = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); G.setAttribute('position', F(o.p, 3)); G.setAttribute('normal', F(o.n, 3)); G.setAttribute('uv', F(o.u, 2)); G.setAttribute('color', F(o.c, 3)); G.setIndex(o.i); G.computeBoundingSphere(); const q = new T.Mesh(G, m); q.layers.set(1); g.add(q); S.longe?.push([q, G.boundingSphere, 0, 420]); const O = new Obra(); for (const [a, b, h, c] of o.ob) O.viga('b', [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], .05, .035, c); const e = new T.Mesh(O.geo('b'), mb); e.layers.set(1); g.add(e); S.longe?.push([e, G.boundingSphere, 0, 160]) }
}
/* Letreiros: letras recortadas em relevo aparente */
function letras(S, g, L) { for (const [f, l] of L) { const W = 1024, H = Math.max(64, Math.round(W * l.h / l.w)), t = new T.CanvasTexture(tela(W, H, x => { if (l.fundo) { x.fillStyle = l.fundo; x.fillRect(0, 0, W, H) } x.fillStyle = l.cor || '#111'; x.font = `${l.peso || 700} ${H * (l.tam || .8)}px ${l.tipo || '"Barlow Condensed",Arial'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l.txt, W / 2, H * .54, W * .97) })); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(l.w, l.h), S.std({ map: t, transparent: !l.fundo, roughness: .6, emissive: l.luz ? 0xffffff : 0, emissiveMap: l.luz ? t : null, emissiveIntensity: l.luz || 0, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(...f.pt(l.u, l.v, l.s || .06)); m.rotation.y = f.ang; m.layers.set(1); g.add(m) } }
function toldos(S, g, L) { if (!L.length) return; const o = new Obra(); for (const [f, l] of L) { const c = hex(l.cor || '#7a221c'), q = (a, n) => { const G = new T.BufferGeometry(), P = a.flatMap(v => f.pt(...v)); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [f.nx * n[1], n[0], f.nz * n[1]]), 3)); G.setIndex([0, 1, 2, 0, 2, 3]); o.poe('t', G, new T.Matrix4(), c) }; const a = l.u - l.w / 2, b = l.u + l.w / 2, p = l.p || 1.3; q([[a, l.v - .55, p], [b, l.v - .55, p], [b, l.v, .05], [a, l.v, .05]], [.9, .4]); q([[a, l.v - .8, p], [b, l.v - .8, p], [b, l.v - .55, p], [a, l.v - .55, p]], [0, 1]) } const m = new T.Mesh(o.geo('t'), S.std({ vertexColors: true, side: T.DoubleSide, roughness: .95 })); m.layers.set(1); g.add(m) }
