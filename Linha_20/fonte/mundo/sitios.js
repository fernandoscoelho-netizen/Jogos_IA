/* Sítios: posições escolhidas sobre a planta real (x para este, z para sul, em metros). */
const V = (x, z) => Math.atan2(x, z);
export const PEDONAL = [[425, 185], [470, 200], [520, 205], [560, 205], [600, 200], [640, 205], [680, 205], [720, 200], [760, 195], [800, 190], [840, 190], [880, 195], [450, 120], [470, 90], [605, 170], [-1020, -580], [-1075, -520]];
export const LUZES = [[-1050, -585, .8], [-1075, -598, .6], [-1030, -575, .6], [-150, -128, .7], [-105, -108, .9], [-45, -55, .7], [404, 103, 1], [446, 107, .8], [386, 172, .9], [451, 72, .7]];
export const PARAGENS = [[-1052, -572], [-105, -140], [398, 175]];
export const AUTOCARROS = [[-1034, -512, V(.83, .55), '500  MATOSINHOS'], [500, 137, V(.91, -.42), '900  STO. OVÍDIO']];
export const RABELOS = [[600, 455, 1.35], [640, 446, 1.35], [690, 432, 1.3], [745, 414, 1.25], [560, 462, 1.4], [672, 227, 1.45], [830, 214, 1.62]];
/* Painéis: x, z, direção para onde está virado */
const SO = V(-.55, .83), NE = V(.64, -.77);
export let PAINEIS = [[-1092, -537, SO], [-1077, -526, SO], [-1063, -515, SO], [-1036, -551, SO], [-1019, -563, SO], [-169, -164, NE], [-143, -143, NE], [-97, -114, NE], [-33, -58, NE], [-13, -41, NE],
  [431, 146, V(.93, .36)], [430, 120, V(1, 0)], [413, 176, V(.35, .94)], [452, 133, V(-.1, 1)], [464, 96, V(.1, 1)], [606, 203, V(.05, 1)], [648, 208, V(-.95, .3)], [700, 203, V(-.93, .36)], [747, 199, V(-.95, .3)], [792, 187, V(-.95, .3)]];
export const MOB = {
  barracas: [[437, 88, 0], [444, 88, 0], [451, 88, 0], [458, 88, 0], [585, 196, 1.2], [617, 165, -1.4], [617, 172, -1.4], [-60, -84, NE], [-53, -78, NE], [-1008, -556, SO], [-1026, -541, SO]],
  mesas: [[624, 204], [628, 206.5], [632, 204], [636, 206.5], [660, 201], [664, 203.5], [668, 201], [672, 203.5], [676, 201], [712, 199], [716, 201.5], [720, 199], [724, 201.5], [764, 191], [768, 193], [772, 190.5], [598, 186], [602, 189], [598, 192], [440, 94], [446, 96], [454, 94], [-1001, -549], [-1005, -545], [-46, -74], [-50, -70]]
};
export const GRUPOS = [[653, 209.5, 3], [682, 210, 4], [598, 211, 3], [440, 99, 3], [622, 210, 2], [735, 204, 3], [458, 140, 3], [447, 93, 2], [-1023, -547, 3], [-52, -84, 3], [612, 190, 4], [780, 195, 3], [420, 163, 3], [-1085, -542, 2], [-120, -140, 2], [-155, -158, 2], [712, 206, 2], [592, 200, 3], [470, 108, 2], [810, 186, 2], [-24, -54, 2]];
export const PASSEIOS = [[[610, 214], [660, 210], [720, 207], [770, 201]], [[765, 197], [705, 209], [655, 213]], [[604, 160], [606, 200], [596, 214]], [[432, 160], [434, 100], [470, 84]], [[470, 140], [440, 110], [430, 90]], [[-1095, -541], [-1062, -513]], [[-1030, -545], [-1012, -560]], [[-165, -168], [-128, -139]], [[-40, -66], [-10, -42]], [[800, 184], [850, 184]], [[424, 90], [424, 150]], [[640, 208], [690, 203]]];
export const VISTAS = {
  inicio: { p: [588, 13, 268], l: [735, 21, 178] }, z0: { p: [-1061, 13.5, -522], l: [-1048, 11, -590] }, z1: { p: [-211, 24, -191.5], l: [-104, 11, -112] }, z2: { p: [478, 27, 152], l: [408, 21, 98] }, z3: { p: [588, 13, 268], l: [735, 21, 178] },
  panorama: { p: [520, 62, 395], l: [760, 26, 150] }, ponte: { solo: 1, p: [742, 2, 206], l: [900, 24, 260] }, oficina: { p: [-1052, 9, -546], l: [-1044, 10, -590] }, final: { p: [600, 9, 372], l: [772, 62, 205] }
};
/* Abertura: seis planos. p e l são [início, fim] em metros do mundo. Com carro, p conta-se a partir do elétrico
   [à frente, ao lado, acima do carril] e s é o troço da linha que ele percorre. lente multiplica o ângulo da câmara. */
export const PLANOS = [
  { p: [[400, 74, 430], [505, 50, 372]], l: [[770, 34, 140], [775, 30, 165]] },
  { carro: 0, s: [14, 40], fixo: 1, p: [[37, -4.8, 1.2], [37, -4.3, 1.7]], lente: .8 },
  { painel: 0, p: [[.9, 1.75, 4.6], [.25, 1.72, 2.7]] },
  { carro: 1, s: [-40, -8], p: [[11, -5.2, 1.7], [15, -4.4, 2.4]], lente: .85 },
  { p: [[457, 20, 141], [472, 29, 153]], l: [[408, 17, 98], [408, 22, 98]] },
  { p: [[500, 7, 372], [462, 22, 396]], l: [[765, 52, 232], [770, 72, 246]], festa: 1 }
];
export const camaraPainel = (i, S, asp = 1.6) => { const [x, z, r] = PAINEIS[i], d = asp < .8 ? 5.6 : 4.7, s = Math.sin(r), c = Math.cos(r), l = .75; return { p: [x + s * d + c * l, S.alt(x, z) + 1.75, z + c * d - s * l], l: [x + c * .1, S.alt(x, z) + 1.72, z - s * .1] } };
/* Encosta cada peça ao sítio livre mais próximo: fora de casas, faixa de rodagem, água e carris */
export function assentaSitios(S) {
  const usados = [], livre = (x, z, m, via) => { const l = S.le(x, z); return l.casa < -m && l.agua < -m && (!via || l.via < -.3) && S.distLinha(x, z) > 2.9 }, acha = (x, z, m, via, sep) => { for (let r = 0; r < 26; r += .7) for (let a = 0; a < 16; a++) { const X = x + Math.sin(a * .393) * r, Z = z + Math.cos(a * .393) * r; if (livre(X, Z, m, via) && !usados.some(u => Math.hypot(u[0] - X, u[1] - Z) < sep + u[2])) { usados.push([X, Z, sep]); return [X, Z] } } return [x, z] };
  for (const p of PAINEIS) { const q = acha(p[0], p[1], 1.3, 1, 1.6); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 4) console.warn('painel deslocado', p.map(v => +v.toFixed(1)).join(), q.map(v => +v.toFixed(1)).join()); p[0] = q[0]; p[1] = q[1]; usados.push([p[0] + Math.sin(p[2]) * 3, p[1] + Math.cos(p[2]) * 3, 1.3]) }
  for (const b of MOB.barracas) { const q = acha(b[0], b[1], 1.7, 1, 1.9); b[0] = q[0]; b[1] = q[1] } for (const b of MOB.mesas) { const q = acha(b[0], b[1], 1, 1, 1.05); b[0] = q[0]; b[1] = q[1] } S.usados = usados;
}
/* Enfeites de cada missão */
export function enfeita(E, S) {
  const pst = {}; PAINEIS.forEach(([x, z, r], i) => { const c = Math.cos(r), s = Math.sin(r), a = E.poste(x + c * 4.6 - s * 1.6, z - s * 4.6 - c * 1.6), b = E.poste(x - c * 4.6 - s * 1.6, z + s * 4.6 - c * 1.6); pst[i] = [a, b]; E.cordao(i, a, b, .55); if (i % 5) { const q = pst[i - 1]; let m = null, d = 1e9; for (const u of q) for (const v of [a, b]) { const e = Math.hypot(u[0] - v[0], u[2] - v[2]); if (e < d) { d = e; m = [u, v] } } if (d < 32 && d > 3) E.cordao(i, m[0], m[1], .3 + d * .05) } });
  const alto = (x, z, h) => [x, S.alt(x, z) + h, z];
  /* Ribeira: cordões do cimo do muro para o cais */
  for (let i = 0; i < 12; i++) { const x = 648 + i * 12.4, zm = 193.5 - (x - 648) * .118, p = E.poste(x + 4, zm + 13.5, 5.6); E.cordao(15 + i % 5, [x, S.alt(x, zm + 2) + 7.4, zm], p, .9); if (i % 2) E.bandeiras(15 + i % 5, [x + 6, S.alt(x, zm + 2) + 7.2, zm - .6], p, 1) }
  /* Praça da Ribeira e Infante: estrela de cordões a partir de um mastro */
  const estrela = (x, z, r, n, ms) => { const c = E.poste(x, z, 9); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!S.livre(X, Z, .4)) continue; const p = E.poste(X, Z, 4.4); i % 2 ? E.bandeiras(ms[i % ms.length], c, p, .8) : E.cordao(ms[i % ms.length], c, p, .9) } }; estrela(602, 184, 12, 9, [15, 17]); estrela(456, 121, 15, 12, [13, 10, 14]); estrela(-1016, -551, 10, 8, [3, 4]);
  /* Alfândega: bandeiras ao longo da fachada */
  for (const [a, b, m] of [[[-186, -172], [-160, -150], 5], [[-160, -150], [-134, -130], 6], [[-54, -72], [-32, -52], 8], [[-32, -52], [-8, -31], 9]]) { E.bandeiras(m, E.poste(a[0], a[1], 6), E.poste(b[0], b[1], 6), 1.2); E.cordao(m, alto(a[0], a[1], 5.6), alto(b[0], b[1], 5.6), 1.3) }
  /* Missão 20: luzes no tabuleiro inferior da ponte */
  const A = [889.5, 11.9, 184], B = [930.5, 11.9, 364], n = 9; for (let i = 0; i < n; i++) for (const s of [-4.2]) { const f = k => [A[0] + (B[0] - A[0]) * k + s, A[1] + .7, A[2] + (B[2] - A[2]) * k - s * .22]; E.cordao(19, f(i / n), f((i + 1) / n), 1.1, .9) }
}
