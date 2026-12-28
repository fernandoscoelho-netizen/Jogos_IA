/* Monumentos: Ponte Luís I e volumes que as plantas não dão (torres, cúpulas, frontões). */
import * as T from 'three';
import { Obra, torno, lim, mix } from './base.js';
import { mGran } from './cidade.js';

/* Ponte Luís I. Vão do arco: 172,5 m. Tabuleiro superior: 395 m. Posição dos dois tabuleiros segundo o OpenStreetMap.
   A treliça é aproximada: menos montantes do que na obra real. */
export function ponte(S) {
  const o = new Obra(), A = new T.Vector3(857, 0, 50.8), B = new T.Vector3(950.2, 0, 448), dir = B.clone().sub(A).normalize(), LT = A.distanceTo(B), a1 = new T.Vector3(887.7, 0, 181), meio = a1.clone().sub(A).dot(dir) + 86.25, ry = Math.atan2(dir.x, dir.z);
  const YS = 61, YI = 11.2, C = A.clone().addScaledVector(dir, meio); o.M.makeRotationY(ry).setPosition(C.x, 0, C.z);
  /* eixo local: z ao longo da ponte (-meio .. LT-meio), x para os lados */
  const z0 = -meio, z1 = LT - meio, F = 'ferro', V = 86.25, V2 = [.9, .9, .9];
  const pto = (x, y, z) => [x, y, z], ele = (z, inf) => { const u = z / V; return inf ? 9.5 + 41.2 * (1 - u * u) : 9.5 + 7.5 * Math.abs(u) ** 2.2 + 49.2 * (1 - Math.abs(u) ** 2.25) }, lar = z => mix(3.0, 8, Math.abs(z / V) ** 1.6);
  const N = 28; for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const a = -V + 2 * V * i / N, b = -V + 2 * V * (i + 1) / N, xa = s * lar(a), xb = s * lar(b), la = ele(a, 1), lb = ele(b, 1), ua = Math.min(YS - 3.6, ele(a)), ub = Math.min(YS - 3.6, ele(b));
    o.viga(F, pto(xa, la, a), pto(xb, lb, b), .7, .9).viga(F, pto(xa, ua, a), pto(xb, ub, b), .7, .9).viga(F, pto(xa, la, a), pto(xa, ua, a), .34, .34);
    o.viga(F, pto(xa, la, a), pto(xb, ub, b), .2, .32).viga(F, pto(xa, ua, a), pto(xb, lb, b), .2, .32);
    if (s === 1) { o.viga(F, pto(-xa, la, a), pto(xa, la, a), .3, .3).viga(F, pto(-xa, ua, a), pto(xa, ua, a), .3, .3).viga(F, pto(-xa, ua, a), pto(xb, ub, b), .16, .16).viga(F, pto(xa, ua, a), pto(-xb, ub, b), .16, .16).viga(F, pto(-xa, la, a), pto(xb, lb, b), .16, .16) }
  }
  /* tabuleiros em treliça */
  const tab = (y, alt, za, zb, w, m) => { const n = Math.round((zb - za) / m), h = (zb - za) / n; o.cx('piso', w, .3, zb - za, 0, y - .15, (za + zb) / 2); for (const s of [-1, 1]) { const x = s * (w / 2 - .6); o.cx(F, .45, .4, zb - za, x, y - .5, (za + zb) / 2).cx(F, .45, .4, zb - za, x, y - alt, (za + zb) / 2); for (let i = 0; i < n; i++) { const a = za + i * h; o.viga(F, [x, y - .5, a], [x, y - alt, a], .22, .22).viga(F, i % 2 ? [x, y - .5, a] : [x, y - alt, a], i % 2 ? [x, y - alt, a + h] : [x, y - .5, a + h], .16, .26); if (s > 0) o.cx(F, w - 1, .25, .2, 0, y - alt, a) } } };
  tab(YS, 3.6, z0, z1, 8, 4.2); tab(YI, 1.9, -V, V, 8, 4);
  for (const z of [-44, -22, 22, 44]) for (const s of [-1, 1]) o.viga(F, [s * 3.7, YI - .5, z], [s * lar(z), ele(z, 1), z], .22, .3);
  /* pilares metálicos do tabuleiro superior sobre o arco e nas encostas */
  const pil = (z, y0, w0) => { const h = YS - 3.6 - y0, n = Math.max(1, Math.round(h / 6)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, wa = mix(w0, 3.1, a), wb = mix(w0, 3.1, b), da = mix(w0 * .5, 1.3, a), db = mix(w0 * .5, 1.3, b), ya = y0 + h * a, yb = y0 + h * b; for (const s of [-1, 1]) for (const e of [-1, 1]) { o.viga(F, [s * wa, ya, z + e * da], [s * wb, yb, z + e * db], .42, .42); } for (const s of [-1, 1]) { o.viga(F, [s * wa, ya, z - da], [s * wb, yb, z + db], .18, .18).viga(F, [s * wa, ya, z + da], [s * wb, yb, z - db], .18, .18).cx(F, .2, .3, da * 2, s * wa, ya, z); o.viga(F, [-wa, ya, z + s * da], [wb, yb, z + s * db], .18, .18).viga(F, [wa, ya, z + s * da], [-wb, yb, z + s * db], .18, .18).cx(F, wa * 2, .3, .2, 0, ya, z + s * da) } } };
  for (const z of [-58, 58]) pil(z, Math.min(YS - 6, ele(z)) - .4, 4.4);
  /* encontros de granito */
  const enc = z => { o.cx('pedra', 21, 21, 11, 0, 4, z).cx('pedra', 22.5, 1.1, 12.5, 0, 15, z).cx('pedra', 6, 1.6, 11, -7.4, 16.2, z).cx('pedra', 6, 1.6, 11, 7.4, 16.2, z); pil(z, 16.5, 5.4) }; enc(-V - 6.5); enc(V + 6.5);
  const chao = z => S.alt(C.x + dir.x * z, C.z + dir.z * z);
  for (let z = -V - 40; z > z0 + 6; z -= 32) { const g = chao(z); if (YS - 4 - g > 5) { o.cx('pedra', 9, 5, 5, 0, g + .5, z); pil(z, g + 3, 4) } } for (let z = V + 40; z < z1 - 6; z += 32) { const g = chao(z); if (YS - 4 - g > 5) { o.cx('pedra', 9, 5, 5, 0, g + .5, z); pil(z, g + 3, 4) } }
  o.cx('pedra', 11, 16, 9, 0, YS - 8.2, z0 - 3.5).cx('pedra', 11, 16, 9, 0, YS - 8.2, z1 + 3.5);
  /* guardas */
  const gd = (y, za, zb, w) => { const n = Math.round((zb - za) / 6); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = za + (zb - za) * i / n, h = (zb - za) / n, g = new T.PlaneGeometry(h, 1.15); g.attributes.uv.array.forEach((v, k, r) => { if (k % 2 === 0) r[k] = v * h / 1.9 }); o.poe('guarda', g, o.mt(s * w, y + .57, a + h / 2, 1, 1, 1, 0, Math.PI / 2)) } }; gd(YS, z0, z1, 4); gd(YI, -V, V, 4);
  const m = { ferro: S.std({ color: 0x4b545b, roughness: .55, metalness: .35 }, { chave: 'ponte', forca: '1.2', f: { '#include <emissivemap_fragment>': 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*(.55*exp(-max(vWP.y-9.,0.)*.030)+.10)*uAc+diffuseColor.rgb*uFesta*vec3(.9,.5,.25)*(.5+.5*sin(vWP.x*.08+vWP.y*.12-uT*1.6));' } }), piso: S.std({ color: 0x4a4a4c, roughness: .9 }), pedra: mGran(S), guarda: S.std({ color: 0x3a4246, alphaMap: S.ferroT, alphaTest: .3, side: T.DoubleSide, roughness: .6 }) };
  const g = o.faz(m); g.name = 'ponte'; g.userData = { C, dir, meio, YS, YI, V }; return g;
}

export function monumentos(S) {
  const o = new Obra(), P = 'pedra', K = 'cal', Tl = 'telha', alt = (x, z) => S.alt(x, z), poly = (mat, pts, h, m) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); return o.poe(mat, new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), m) };
  /* frontão triangular virado para (nx,nz) */
  const frontao = (x, y, z, w, h, ry, f = 1.2, mat = P) => { poly(mat, [[-w / 2, 0], [w / 2, 0], [0, h]], f, o.mt(x, y, z, 1, 1, 1, 0, ry)); o.cx(P, w + .8, .5, f + .5, x + Math.sin(ry) * f / 2, y - .2, z + Math.cos(ry) * f / 2, ry) };
  const corda = (x, y, z, w, d, h, mat) => { o.cx(mat, w, h, d, x, y + h / 2, z).cx(P, w + .9, .55, d + .9, x, y + h, z); for (const a of [-1, 1]) for (const b of [-1, 1]) o.cx(P, .9, h, .9, x + a * w / 2, y + h / 2, z + b * d / 2) };
  /* Torre dos Clérigos, cerca de 75 m */
  { const x = 474, z = -384, y = alt(x, z); let h = y; for (const [r, d] of [[4.7, 16], [4.5, 13], [4.2, 13], [3.7, 12], [2.8, 8]]) { o.cil(P, r * .97, r, d, x, h + d / 2, z, 12).cil(P, r + .55, r + .35, .8, x, h + d, z, 12); for (let i = 0; i < 4; i++) o.cx('vao', 1.5, d * .42, .5, x + Math.sin(i * Math.PI / 2) * (r - .1), h + d * .55, z + Math.cos(i * Math.PI / 2) * (r - .1), i * Math.PI / 2); h += d } o.poe(P, torno([[2.7, 0], [2.4, 2.2], [1.2, 4], [.9, 6], [1.1, 6.4], [.5, 8], [.08, 12]], 12), o.mt(x, h, z)) }
  /* Sé: duas torres com cúpula e rosácea a poente */
  { const y = alt(745, -47); for (const z of [-59, -36]) { corda(742, y, z, 8.4, 8.4, 33, P); o.poe(P, torno([[4.2, 0], [4, 1.6], [2.9, 3.6], [1.2, 4.8], [.9, 6.2], [.1, 8]], 14), o.mt(742, y + 33, z)); for (const s of [0, 1, 2, 3]) o.cx('vao', 1.7, 3.6, .4, 742 + Math.sin(s * 1.5708) * 4.2, y + 27, z + Math.cos(s * 1.5708) * 4.2, s * 1.5708) } o.cx(P, 5, 24, 15, 742.5, y + 12, -47.5); o.cil('luzv', 2.6, 2.6, .4, 739.9, y + 17, -47.5, 24, 0, 0, Math.PI / 2).cil(P, 3.1, 3.1, .3, 740, y + 17, -47.5, 24, 0, 0, Math.PI / 2) }
  /* Torres da igreja de São Lourenço (Grilos) */
  { const y = alt(615, 32); for (const z of [20, 44]) { corda(617, y, z, 6, 6, 27, K); o.poe(P, torno([[3, 0], [2.6, 1.6], [1, 3.2], [.1, 5.4]], 10), o.mt(617, y + 27, z)) } }
  /* Serra do Pilar: igreja circular com cúpula */
  { const x = 1018, z = 467, y = alt(x, z); o.cil(K, 17.4, 17.4, 15, x, y + 7.5, z, 40).cil(P, 18, 18, .8, x, y + 15, z, 40).cil(K, 12.6, 12.6, 5, x, y + 17.4, z, 36).cil(P, 13, 13, .5, x, y + 20, z, 36); o.poe('chumbo', torno([[12.4, 0], [11.4, 3.6], [8.6, 7], [4.6, 9.2], [2, 9.9]], 36), o.mt(x, y + 20, z)); o.cil(K, 1.9, 1.9, 3.6, x, y + 31.4, z, 12).poe('chumbo', torno([[2.1, 0], [1.4, 1.3], [.1, 2.6]], 12), o.mt(x, y + 33.2, z)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; o.cx('vao', 1.5, 3, .5, x + Math.sin(a) * 17.3, y + 8.5, z + Math.cos(a) * 17.3, a).cx(P, .8, 15, .5, x + Math.sin(a + .196) * 17.4, y + 7.5, z + Math.cos(a + .196) * 17.4, a + .196) } }
  /* Pavilhão Rosa Mota */
  { const x = -468, z = -500, y = alt(x, z) + 9; o.poe('cobre', torno([[43, 0], [40, 9], [32, 18], [20, 25], [6, 28.5], [1, 29]], 40), o.mt(x, y + 8, z)); }
  /* Alfândega: corpo central mais alto, com frontão para a rua e para o rio */
  { const ry = Math.atan2(.64, -.77), nx = Math.sin(ry), nz = Math.cos(ry), cx = -113, cz = -78, y = 25.2; for (const [e, r] of [[1, ry], [-1, ry + Math.PI]]) { frontao(cx + nx * e * 29, y - 2.6, cz + nz * e * 29, 27, 5.6, r, 1.4, K) } }
  /* Palácio da Bolsa: frontão e pórtico a nascente */
  { const y = alt(410, 105); frontao(407.4, 39.6, 103, 25, 5.2, Math.PI / 2, 2.6, P); for (let i = 0; i < 6; i++) o.cil(P, .62, .75, 39.4 - y - 5, 409.4, (39.4 + y + 5) / 2, 103 - 10 + i * 4, 12); o.cx(P, 3, 15, 24, 408.6, y - 2.5, 103); o.cx(K, 9, 8, 9, 372, y + 23, 104).cx(P, 10, .6, 10, 372, y + 27, 104) }
  /* São Francisco: rosácea e portal */
  { const y = alt(382, 170); o.cil(P, 3.4, 3.4, .5, 386, y + 11.5, 166.3, 28, Math.PI / 2, -.12).cil('luzr', 2.9, 2.9, .56, 386, y + 11.5, 166.3, 28, Math.PI / 2, -.12).cil(P, .8, .8, .72, 386, y + 11.5, 166.3, 16, Math.PI / 2, -.12); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), n = Math.sin(a), u = Math.cos(.12), w = Math.sin(.12); o.viga(P, [386 + c * .7 * u - .33 * w, y + 11.5 + n * .7, 166.3 + .33 * u + c * .7 * w], [386 + c * 3 * u - .33 * w, y + 11.5 + n * 3, 166.3 + .33 * u + c * 3 * w], .16, .12) } }
  /* Mercado Ferreira Borges: lanternim da cobertura */
  { o.cx('ferrov', 12, 2.6, 48, 451, 45, 40).cx('chumbo', 14, .4, 50, 451, 46.4, 40) }
  /* Estátua do Infante no jardim */
  { const x = 446, z = 107, y = alt(x, z); o.cx(P, 9, .6, 9, x, y + .3, z).cx(P, 6.4, .6, 6.4, x, y + .9, z).cx(P, 3.4, 5.4, 3.4, x, y + 3.9, z).cx(P, 4, .5, 4, x, y + 6.8, z); const B = 'bronze'; o.cil(B, .42, .62, 1.7, x, y + 7.9, z, 10).cil(B, .5, .42, .9, x, y + 9.1, z, 10).cx(B, 1.2, .35, .5, x, y + 9.45, z).poe(B, new T.SphereGeometry(.27, 12, 10), o.mt(x, y + 9.95, z)).cil(B, .52, .5, .12, x, y + 10.1, z, 12).viga(B, [x + .55, y + 9.4, z], [x + 1.35, y + 9.6, z + .7], .2, .2).cx(B, 1, .6, .8, x - .9, y + 7.4, z) }
  /* Fonte e cubo da Praça da Ribeira */
  { const x = 607, z = 177, y = alt(x, z); o.cil(P, 3.2, 3.3, .5, x, y + .25, z, 20).cil('agua', 2.9, 2.9, .06, x, y + .5, z, 20); const q = new T.BoxGeometry(1.7, 1.7, 1.7); o.poe('bronze', q, o.mt(x, y + 1.95, z, 1, 1, 1, .615, .785, 0)) }
  const m = { pedra: mGran(S), cal: S.std({ color: 0xe6e0d2, map: S.t('reboco_c', { cor: 1 }), roughness: .9 }), telha: S.std({ color: 0x9a5136, roughness: .95 }), vao: S.std({ color: 0x0b0e12, roughness: .15 }), chumbo: S.std({ color: 0x57616a, roughness: .6, metalness: .3 }), cobre: S.std({ color: 0x6f9a8c, roughness: .6, flatShading: true }), bronze: S.std({ color: 0x33453d, roughness: .5, metalness: .55 }), agua: S.std({ color: 0x0c2430, roughness: .08 }), ferrov: S.std({ color: 0x6d1812, roughness: .6 }), luzr: new T.MeshBasicMaterial({ color: new T.Color(.62, .36, .15) }), luzv: new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.05, .5) }) };
  const g = o.faz(m); g.name = 'monumentos'; return g;
}

/* Fecho do horizonte: encostas a montante e a jusante e silhueta da Ponte da Arrábida. São elementos inventados, fora da planta. */
export function horizonte(S) {
  const g = new T.Group(), P = [], I = [], C = [], pts = [], faixa = (L, prof, h, sent, rampa) => { L.forEach(([x, z], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * sent, nz = (b[0] - a[0]) / d * sent, k = P.length / 3, r = (Math.sin(i * 1.9) * .18 + Math.sin(i * .7) * .16 + 1) * (rampa ? .03 + .97 * Math.min(1, i / 9) ** 1.4 : 1); for (const [e, y] of [[0, -1], [2, 5], [prof * .25, h * .42 * r], [prof * .6, h * .85 * r], [prof, h * r]]) { P.push(x + nx * e, y, z + nz * e); C.push(.5, .5, .5) } if (i) for (let j = 0; j < 4; j++) { const p = k - 5 + j, q = k + j; I.push(p, q, p + 1, p + 1, q, q + 1) } for (let j = 0; j < 9; j++) { const u = (i * 7.31 + j * 3.77) % 1, v = (i * 3.17 + j * 5.13) % 1; pts.push(x + nx * prof * v * .8 + u * 30, h * r * Math.min(1, v * 1.25) * .8 + 3, z + nz * prof * v * .8) } }) }, reta = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1) + Math.sin(i / n * 6) * 14]);
  faixa(reta([1120, 78], [2300, -190], 26), 260, 62, -1, 1); faixa(reta([1120, 262], [2300, 110], 26), 300, 70, 1, 1); faixa(reta([1900, -260], [1900, 360], 14), 260, 66, -1);
  faixa(reta([-1130, -598], [-2350, -820], 26), 300, 70, 1, 1); faixa(reta([-1130, -372], [-2350, -560], 26), 300, 64, -1, 1);
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); g.add(new T.Mesh(G, new T.MeshStandardMaterial({ color: 0x2c3a30, roughness: 1, side: T.DoubleSide })));
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.add(new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uE: S.escalaPt }, vertexShader: 'uniform float uE;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z-=.004*gl_Position.w;gl_PointSize=clamp(uE*2./-p.z,1.4,5.);}', fragmentShader: 'void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.68,.38)*max(0.,1.-r)*.7,1.);}' })));
  const o = new Obra(), x = -1800, z0 = -715, z1 = -445, n = 24, y = u => 8 + 52 * (1 - u * u); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n, za = (z0 + z1) / 2 + a * 135, zb = (z0 + z1) / 2 + b * 135; for (const s of [-8, 8]) o.viga('b', [x + s, y(a), za], [x + s, y(b), zb], 7, 3.4); if (i % 2 === 0) for (const s of [-8, 8]) o.cx('b', 2, Math.max(.5, 68 - y(a)), 1.6, x + s, (68 + y(a)) / 2, za) } o.cx('b', 26, 2.6, 560, x, 69, -580); g.add(o.faz({ b: new T.MeshStandardMaterial({ color: 0x8a8f94, roughness: .9 }) })); g.name = 'horizonte'; return g;
}
